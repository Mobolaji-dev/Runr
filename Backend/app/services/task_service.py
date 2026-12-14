from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.models.task import Task, TaskCategory, TaskStatus
from app.models.user import User
from app.repositories.task_repository import TaskRepository
from app.schemas.tasks import CreateTaskRequest, TaskRole, TaskResponse


class TaskService:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session
        self.tasks = TaskRepository(session)

    async def create(self, poster: User, payload: CreateTaskRequest) -> TaskResponse:
        settings = get_settings()
        if not settings.task_min_price_kobo <= payload.price_kobo <= settings.task_max_price_kobo:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail="Price is outside the allowed range.",
            )
        fee_kobo = (payload.price_kobo * settings.runr_fee_percent + 50) // 100
        task = Task(
            poster_id=poster.id,
            poster=poster,
            title=payload.title,
            description=payload.description,
            category=payload.category,
            price_kobo=payload.price_kobo,
            fee_kobo=fee_kobo,
            meeting_point=payload.meeting_point,
            deadline=payload.deadline,
            status=TaskStatus.PENDING_PAYMENT,
        )
        await self.tasks.add(task)
        await self.session.commit()
        return self.to_response(task, TaskRole.POSTER)

    async def get_visible(self, task_id: UUID, current_user: User) -> TaskResponse:
        task = await self.tasks.get(task_id)
        if task is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Errand not found.")
        if task.poster_id == current_user.id:
            return self.to_response(task, TaskRole.POSTER)
        if task.runner_id == current_user.id:
            return self.to_response(task, TaskRole.RUNNER)
        if task.status == TaskStatus.OPEN:
            return self.to_response(task, TaskRole.VIEWER)
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Errand not found.")

    async def list_open(
        self,
        *,
        category: TaskCategory | None,
        limit: int,
        cursor: UUID | None,
        exclude_poster_id: UUID | None = None,
    ) -> tuple[list[Task], str | None]:
        if cursor is not None and await self.tasks.get(cursor) is None:
            raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Cursor is invalid.")
        tasks, has_more = await self.tasks.list_open(
            category=category,
            limit=limit,
            cursor=cursor,
            exclude_poster_id=exclude_poster_id,
        )
        next_cursor = str(tasks[-1].id) if has_more and tasks else None
        return tasks, next_cursor

    @staticmethod
    def to_response(task: Task, role: TaskRole) -> TaskResponse:
        return TaskResponse(
            id=task.id,
            title=task.title,
            description=task.description,
            category=task.category,
            price_kobo=task.price_kobo,
            fee_kobo=task.fee_kobo,
            runner_receives_kobo=task.price_kobo - task.fee_kobo,
            meeting_point=task.meeting_point,
            deadline=task.deadline,
            status=task.status,
            created_at=task.created_at,
            poster=task.poster,
            runner=task.runner,
            your_role=role,
            allowed_actions=[],
            counterparty_phone=None,
            accepted_at=task.accepted_at,
            submitted_at=task.submitted_at,
            completed_at=task.completed_at,
            auto_release_at=None,
            payout_status=None,
            payment=None,
        )

    async def list_for_poster(self, poster_id: UUID, *, limit: int) -> list[Task]:
        return await self.tasks.list_for_poster(poster_id, limit=limit)
