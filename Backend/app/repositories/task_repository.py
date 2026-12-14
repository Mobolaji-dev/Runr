from datetime import datetime, timezone
from uuid import UUID

from sqlalchemy import and_, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.task import Task, TaskCategory, TaskStatus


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
