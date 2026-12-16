from datetime import datetime, timezone
from uuid import UUID

from sqlalchemy import and_, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.task import OfferStatus, Task, TaskCategory, TaskOffer, TaskStatus


class TaskRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def add(self, task: Task) -> Task:
        self.session.add(task)
        await self.session.flush()
        return task

    async def get(self, task_id: UUID) -> Task | None:
        result = await self.session.execute(
            select(Task)
            .options(selectinload(Task.poster), selectinload(Task.runner))
            .where(Task.id == task_id)
        )
        return result.scalar_one_or_none()

    async def get_for_update(self, task_id: UUID) -> Task | None:
        result = await self.session.execute(
            select(Task)
            .options(selectinload(Task.poster), selectinload(Task.runner))
            .where(Task.id == task_id)
            .with_for_update()
        )
        return result.scalar_one_or_none()

    async def get_offer(self, offer_id: UUID, *, task_id: UUID | None = None) -> TaskOffer | None:
        statement = select(TaskOffer).options(selectinload(TaskOffer.runner)).where(TaskOffer.id == offer_id)
        if task_id is not None:
            statement = statement.where(TaskOffer.task_id == task_id)
        result = await self.session.execute(statement)
        return result.scalar_one_or_none()

    async def get_runner_offer(self, task_id: UUID, runner_id: UUID) -> TaskOffer | None:
        result = await self.session.execute(
            select(TaskOffer).where(TaskOffer.task_id == task_id, TaskOffer.runner_id == runner_id)
        )
        return result.scalar_one_or_none()

    async def add_offer(self, offer: TaskOffer) -> TaskOffer:
        self.session.add(offer)
        await self.session.flush()
        saved_offer = await self.get_offer(offer.id)
        if saved_offer is None:
            raise RuntimeError("Offer could not be loaded after insert.")
        return saved_offer

    async def list_offers(
        self, task_id: UUID, *, limit: int, cursor: UUID | None
    ) -> tuple[list[TaskOffer], bool]:
        statement = (
            select(TaskOffer)
            .options(selectinload(TaskOffer.runner))
            .where(TaskOffer.task_id == task_id)
            .order_by(TaskOffer.created_at.desc(), TaskOffer.id.desc())
        )
        if cursor is not None:
            cursor_offer = await self.get_offer(cursor, task_id=task_id)
            if cursor_offer is None:
                return [], False
            statement = statement.where(
                or_(
                    TaskOffer.created_at < cursor_offer.created_at,
                    and_(TaskOffer.created_at == cursor_offer.created_at, TaskOffer.id < cursor_offer.id),
                )
            )
        result = await self.session.execute(statement.limit(limit + 1))
        rows = list(result.scalars().all())
        return rows[:limit], len(rows) > limit

    async def list_pending_offers(self, task_id: UUID) -> list[TaskOffer]:
        result = await self.session.execute(
            select(TaskOffer).where(TaskOffer.task_id == task_id, TaskOffer.status == OfferStatus.PENDING)
        )
        return list(result.scalars().all())

    async def list_open(
        self,
        *,
        category: TaskCategory | None,
        limit: int,
        cursor: UUID | None,
        exclude_poster_id: UUID | None = None,
    ) -> tuple[list[Task], bool]:
        statement = (
            select(Task)
            .options(selectinload(Task.poster))
            .where(Task.status == TaskStatus.OPEN, Task.deadline > datetime.now(timezone.utc))
            .order_by(Task.created_at.desc(), Task.id.desc())
        )
        if category is not None:
            statement = statement.where(Task.category == category)
        if exclude_poster_id is not None:
            statement = statement.where(Task.poster_id != exclude_poster_id)
        if cursor is not None:
            cursor_task = await self.get(cursor)
            if cursor_task is None:
                return [], False
            statement = statement.where(
                or_(
                    Task.created_at < cursor_task.created_at,
                    and_(Task.created_at == cursor_task.created_at, Task.id < cursor_task.id),
                )
            )
        result = await self.session.execute(statement.limit(limit + 1))
        rows = list(result.scalars().all())
        return rows[:limit], len(rows) > limit

    async def list_for_poster(self, poster_id: UUID, *, limit: int) -> list[Task]:
        result = await self.session.execute(
            select(Task)
            .options(selectinload(Task.poster), selectinload(Task.runner))
            .where(Task.poster_id == poster_id)
            .order_by(Task.created_at.desc(), Task.id.desc())
            .limit(limit)
        )
        return list(result.scalars().all())
