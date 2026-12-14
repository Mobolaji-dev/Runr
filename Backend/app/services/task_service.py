from datetime import datetime, timedelta, timezone
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.models.task import OfferStatus, OfferType, Task, TaskCategory, TaskOffer, TaskPayment, TaskPayout, TaskStatus
from app.models.user import User
from app.repositories.task_repository import TaskRepository
from app.schemas.tasks import (
    CreateTaskRequest,
    OfferPageResponse,
    OfferResponse,
    TaskPaymentSummary,
    TaskPayoutSummary,
    TaskRole,
    TaskResponse,
)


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
            role = TaskRole.POSTER
        elif task.runner_id == current_user.id:
            role = TaskRole.RUNNER
        elif task.status == TaskStatus.OPEN:
            role = TaskRole.VIEWER
        else:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Errand not found.")
        response = self.to_response(task, role)
        await self._attach_financial_summaries(response, task_id, role)
        return response

    async def _attach_financial_summaries(self, response: TaskResponse, task_id: UUID, role: TaskRole) -> None:
        if role in {TaskRole.POSTER, TaskRole.RUNNER}:
            payment = await self.session.scalar(
                select(TaskPayment)
                .where(TaskPayment.task_id == task_id)
                .order_by(TaskPayment.created_at.desc())
                .limit(1)
            )
            if payment is not None:
                response.payment = TaskPaymentSummary(
                    transaction_reference=payment.transaction_reference,
                    amount_kobo=payment.amount_kobo,
                    status=payment.status,
                    checkout_url=payment.checkout_url if role == TaskRole.POSTER else None,
                )
        payout = await self.session.scalar(
            select(TaskPayout)
            .where(TaskPayout.task_id == task_id)
            .order_by(TaskPayout.created_at.desc())
            .limit(1)
        )
        if payout is not None and role in {TaskRole.POSTER, TaskRole.RUNNER}:
            response.payout_status = payout.status
            response.payout = TaskPayoutSummary(
                payout_reference=payout.reference,
                amount_kobo=payout.amount_kobo,
                status=payout.status,
            )

    async def accept(self, task_id: UUID, runner: User) -> OfferResponse:
        task = await self.tasks.get_for_update(task_id)
        self.ensure_open_task(task)
        assert task is not None
        if task.poster_id == runner.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You cannot accept your own errand.")
        existing = await self.tasks.get_runner_offer(task_id, runner.id)
        if existing is not None:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="You have already responded to this errand.")
        offer = await self.tasks.add_offer(
            TaskOffer(
                task_id=task.id,
                runner_id=runner.id,
                runner=runner,
                amount_kobo=task.price_kobo,
                offer_type=OfferType.ACCEPTANCE,
                status=OfferStatus.PENDING,
            )
        )
        await self.session.commit()
        return self.offer_to_response(offer)

    async def list_offers(
        self, task_id: UUID, requester: User, *, limit: int, cursor: UUID | None
    ) -> OfferPageResponse:
        task = await self.tasks.get(task_id)
        if task is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Errand not found.")
        if task.poster_id != requester.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only the requester can view offers.")
        if cursor is not None and await self.tasks.get_offer(cursor, task_id=task_id) is None:
            raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_CONTENT, detail="Cursor is invalid.")
        offers, has_more = await self.tasks.list_offers(task_id, limit=limit, cursor=cursor)
        next_cursor = str(offers[-1].id) if has_more and offers else None
        return OfferPageResponse(items=[self.offer_to_response(item) for item in offers], next_cursor=next_cursor)

    async def decline_offer(self, task_id: UUID, offer_id: UUID, requester: User) -> OfferResponse:
        task = await self.tasks.get_for_update(task_id)
        if task is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Errand not found.")
        if task.poster_id != requester.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only the requester can decline offers.")
        if task.status != TaskStatus.OPEN:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="This errand is not accepting offer changes.")
        offer = await self.tasks.get_offer(offer_id, task_id=task_id)
        if offer is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Offer not found.")
        if offer.status != OfferStatus.PENDING:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="This offer is no longer pending.")
        offer.status = OfferStatus.DECLINED
        await self.session.commit()
        return self.offer_to_response(offer)

    async def select_offer(self, task_id: UUID, offer_id: UUID, requester: User) -> TaskResponse:
        task = await self.tasks.get_for_update(task_id)
        if task is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Errand not found.")
        if task.poster_id != requester.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only the requester can select an offer.")
        if task.status != TaskStatus.OPEN or task.deadline <= datetime.now(timezone.utc):
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="This errand is no longer open.")
        offer = await self.tasks.get_offer(offer_id, task_id=task_id)
        if offer is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Offer not found.")
        if offer.status != OfferStatus.PENDING:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="This offer is no longer pending.")
        task.runner_id = offer.runner_id
        task.runner = offer.runner
        task.status = TaskStatus.ACCEPTED
        task.accepted_at = datetime.now(timezone.utc)
        offer.status = OfferStatus.SELECTED
        for other_offer in await self.tasks.list_pending_offers(task_id):
            if other_offer.id != offer.id:
                other_offer.status = OfferStatus.NOT_SELECTED
        await self.session.commit()
        response = self.to_response(task, TaskRole.POSTER)
        await self._attach_financial_summaries(response, task_id, TaskRole.POSTER)
        return response

    async def submit(self, task_id: UUID, runner: User) -> TaskResponse:
        task = await self.tasks.get_for_update(task_id)
        if task is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Errand not found.")
        if task.runner_id != runner.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only the assigned runner can submit this errand.")
        if task.status != TaskStatus.ACCEPTED:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="This errand cannot be submitted in its current state.")
        submitted_at = datetime.now(timezone.utc)
        settings = get_settings()
        task.status = TaskStatus.SUBMITTED
        task.submitted_at = submitted_at
        task.auto_release_at = submitted_at + timedelta(hours=settings.auto_release_hours)
        await self.session.commit()
        response = self.to_response(task, TaskRole.RUNNER)
        await self._attach_financial_summaries(response, task_id, TaskRole.RUNNER)
        return response

    @staticmethod
    def ensure_open_task(task: Task | None) -> None:
        if task is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Errand not found.")
        if task.status != TaskStatus.OPEN or task.deadline <= datetime.now(timezone.utc):
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="This errand is not available.")

    @staticmethod
    def offer_to_response(offer: TaskOffer) -> OfferResponse:
        return OfferResponse(
            id=offer.id,
            task_id=offer.task_id,
            amount_kobo=offer.amount_kobo,
            offer_type=offer.offer_type,
            status=offer.status,
            runner=offer.runner,
            created_at=offer.created_at,
        )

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
        counterparty = task.runner if role == TaskRole.POSTER else task.poster if role == TaskRole.RUNNER else None
        can_share_phone = task.status in {TaskStatus.ACCEPTED, TaskStatus.SUBMITTED, TaskStatus.DISPUTED}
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
            counterparty_phone=counterparty.phone if can_share_phone and counterparty is not None else None,
            accepted_at=task.accepted_at,
            submitted_at=task.submitted_at,
            completed_at=task.completed_at,
            auto_release_at=task.auto_release_at,
            payout_status=None,
            payment=None,
        )

    async def list_for_poster(self, poster_id: UUID, *, limit: int) -> list[Task]:
        return await self.tasks.list_for_poster(poster_id, limit=limit)
