from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1.auth import get_current_user, get_optional_current_user
from app.db.session import get_db_session
from app.models.task import TaskCategory
from app.models.user import User
from app.schemas.tasks import (
    BankResponse,
    CreateTaskRequest,
    CreateTaskResponse,
    OfferPageResponse,
    OfferResponse,
    RunnerPayoutAccountResponse,
    SetRunnerPayoutAccountRequest,
    StartTaskPaymentResponse,
    TaskCardResponse,
    TaskPageResponse,
    TaskPayoutResponse,
    TaskResponse,
    TaskRole,
    VerifyTaskPaymentRequest,
    VerifyTaskPaymentResponse,
)
from app.services.payment_service import PaymentService
from app.services.task_service import TaskService

router = APIRouter(tags=["tasks"])
DatabaseSession = Annotated[AsyncSession, Depends(get_db_session)]
CurrentUser = Annotated[User, Depends(get_current_user)]
OptionalCurrentUser = Annotated[User | None, Depends(get_optional_current_user)]


@router.post("/tasks", response_model=CreateTaskResponse, status_code=201)
async def create_task(payload: CreateTaskRequest, session: DatabaseSession, current_user: CurrentUser) -> CreateTaskResponse:
    task = await TaskService(session).create(current_user, payload)
    return CreateTaskResponse(task=task, payment=None)


@router.post("/tasks/{task_id}/payment/checkout", response_model=StartTaskPaymentResponse)
async def start_task_payment(
    task_id: UUID, session: DatabaseSession, current_user: CurrentUser
) -> StartTaskPaymentResponse:
    return await PaymentService(session).start_checkout(task_id, current_user)


@router.post("/tasks/{task_id}/payment/verify", response_model=VerifyTaskPaymentResponse)
async def verify_task_payment(
    task_id: UUID,
    payload: VerifyTaskPaymentRequest,
    session: DatabaseSession,
    current_user: CurrentUser,
) -> VerifyTaskPaymentResponse:
    return await PaymentService(session).verify_payment(
        task_id, current_user, payload.transaction_reference
    )


@router.get("/tasks", response_model=TaskPageResponse)
async def list_open_tasks(
    session: DatabaseSession,
    current_user: OptionalCurrentUser,
    category: TaskCategory | None = None,
    limit: Annotated[int, Query(ge=1, le=50)] = 20,
    cursor: UUID | None = None,
) -> TaskPageResponse:
    tasks, next_cursor = await TaskService(session).list_open(
        category=category,
        limit=limit,
        cursor=cursor,
        exclude_poster_id=current_user.id if current_user else None,
    )
    return TaskPageResponse(
        items=[
            TaskCardResponse(
                id=task.id,
                title=task.title,
                category=task.category,
                price_kobo=task.price_kobo,
                meeting_point=task.meeting_point,
                deadline=task.deadline,
                status=task.status,
                created_at=task.created_at,
                poster=task.poster,
            )
            for task in tasks
        ],
        next_cursor=next_cursor,
    )


@router.get("/tasks/{task_id}", response_model=TaskResponse)
async def get_task(task_id: UUID, session: DatabaseSession, current_user: CurrentUser) -> TaskResponse:
    return await TaskService(session).get_visible(task_id, current_user)


@router.post("/tasks/{task_id}/accept", response_model=OfferResponse, status_code=201)
async def accept_task(task_id: UUID, session: DatabaseSession, current_user: CurrentUser) -> OfferResponse:
    return await TaskService(session).accept(task_id, current_user)


@router.get("/tasks/{task_id}/offers", response_model=OfferPageResponse)
async def list_task_offers(
    task_id: UUID,
    session: DatabaseSession,
    current_user: CurrentUser,
    limit: Annotated[int, Query(ge=1, le=50)] = 20,
    cursor: UUID | None = None,
) -> OfferPageResponse:
    return await TaskService(session).list_offers(task_id, current_user, limit=limit, cursor=cursor)


@router.post("/tasks/{task_id}/offers/{offer_id}/decline", response_model=OfferResponse)
async def decline_task_offer(
    task_id: UUID, offer_id: UUID, session: DatabaseSession, current_user: CurrentUser
) -> OfferResponse:
    return await TaskService(session).decline_offer(task_id, offer_id, current_user)


@router.post("/tasks/{task_id}/offers/{offer_id}/select", response_model=TaskResponse)
async def select_task_offer(
    task_id: UUID, offer_id: UUID, session: DatabaseSession, current_user: CurrentUser
) -> TaskResponse:
    return await TaskService(session).select_offer(task_id, offer_id, current_user)


@router.post("/tasks/{task_id}/submit", response_model=TaskResponse)
async def submit_task(task_id: UUID, session: DatabaseSession, current_user: CurrentUser) -> TaskResponse:
    return await TaskService(session).submit(task_id, current_user)


@router.post("/tasks/{task_id}/release", response_model=TaskPayoutResponse)
async def release_task_payout(
    task_id: UUID,
    session: DatabaseSession,
    current_user: CurrentUser,
) -> TaskPayoutResponse:
    return await PaymentService(session).release_payout(task_id, current_user)


@router.post("/tasks/{task_id}/release/verify", response_model=TaskPayoutResponse)
async def verify_task_payout(
    task_id: UUID, session: DatabaseSession, current_user: CurrentUser
) -> TaskPayoutResponse:
    return await PaymentService(session).verify_payout(task_id, current_user)


@router.put("/me/payout-account", response_model=RunnerPayoutAccountResponse)
async def set_my_payout_account(
    payload: SetRunnerPayoutAccountRequest,
    session: DatabaseSession,
    current_user: CurrentUser,
) -> RunnerPayoutAccountResponse:
    return await PaymentService(session).set_runner_payout_account(current_user, payload)


@router.get("/banks", response_model=list[BankResponse])
async def list_banks(session: DatabaseSession, _current_user: CurrentUser) -> list[BankResponse]:
    return await PaymentService(session).list_banks()


@router.get("/me/tasks", response_model=TaskPageResponse)
async def list_my_tasks(
    session: DatabaseSession,
    current_user: CurrentUser,
    limit: Annotated[int, Query(ge=1, le=50)] = 20,
) -> TaskPageResponse:
    tasks = await TaskService(session).list_for_poster(current_user.id, limit=limit)
    return TaskPageResponse(
        items=[
            TaskCardResponse(
                id=task.id,
                title=task.title,
                category=task.category,
                price_kobo=task.price_kobo,
                meeting_point=task.meeting_point,
                deadline=task.deadline,
                status=task.status,
                created_at=task.created_at,
                poster=task.poster,
            )
            for task in tasks
        ],
        next_cursor=None,
    )
