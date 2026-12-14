from datetime import datetime, timedelta, timezone
from uuid import uuid4

import pytest
from fastapi import HTTPException

from app.core.config import Settings
from app.models.task import PaymentStatus, PayoutStatus, Task, TaskCategory, TaskPayment, TaskPayout, TaskStatus
from app.models.user import User
from app.repositories.task_repository import TaskRepository
from app.schemas.tasks import CreateTaskRequest, TaskRole
from app.services.task_service import TaskService


class FakeSession:
    def __init__(self, results: list[object] | None = None) -> None:
        self.results = iter(results or [])

    async def commit(self) -> None:
        return None

    async def scalar(self, _statement: object) -> object:
        return next(self.results)


def make_user() -> User:
    return User(id=uuid4(), full_name="Ada Okafor", email="ada@example.com", phone="+2348012345678")


def make_payload(**overrides: object) -> CreateTaskRequest:
    payload = {
        "title": "Pick up a printout",
        "description": "Collect the document from the print shop and bring it to me.",
        "category": TaskCategory.PRINTING,
        "price_kobo": 200_000,
        "meeting_point": "Main library entrance",
        "deadline": datetime.now(timezone.utc) + timedelta(hours=2),
        "accepted_rules": True,
    }
    return CreateTaskRequest.model_validate(payload | overrides)


@pytest.mark.asyncio
async def test_create_task_saves_as_pending_payment_and_calculates_fee(monkeypatch: pytest.MonkeyPatch) -> None:
    async def save(_repository: TaskRepository, task: Task) -> Task:
        task.id = uuid4()
        task.created_at = datetime.now(timezone.utc)
        return task

    monkeypatch.setattr(TaskRepository, "add", save)
    monkeypatch.setattr(
        "app.services.task_service.get_settings",
        lambda: Settings(_env_file=None, runr_fee_percent=10, task_min_price_kobo=20_000, task_max_price_kobo=2_000_000),
    )

    response = await TaskService(FakeSession()).create(make_user(), make_payload())

    assert response.status == TaskStatus.PENDING_PAYMENT
    assert response.price_kobo == 200_000
    assert response.fee_kobo == 20_000
    assert response.runner_receives_kobo == 180_000
    assert response.your_role == TaskRole.POSTER
    assert response.payment is None


@pytest.mark.asyncio
async def test_create_task_rejects_price_outside_configured_limits(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(
        "app.services.task_service.get_settings",
        lambda: Settings(_env_file=None, task_min_price_kobo=20_000, task_max_price_kobo=2_000_000),
    )

    with pytest.raises(HTTPException) as error:
        await TaskService(FakeSession()).create(make_user(), make_payload(price_kobo=2_000_001))

    assert error.value.status_code == 422


@pytest.mark.asyncio
async def test_submit_response_includes_payment_and_payout_summaries(monkeypatch: pytest.MonkeyPatch) -> None:
    runner = make_user()
    poster = make_user()
    task = Task(
        id=uuid4(), poster_id=poster.id, poster=poster, runner_id=runner.id, runner=runner,
        title="Pick up a printout", description="Collect the document from the print shop and bring it to me.",
        category=TaskCategory.PRINTING, price_kobo=200_000, fee_kobo=20_000,
        meeting_point="Main library entrance", deadline=datetime.now(timezone.utc) + timedelta(hours=1),
        status=TaskStatus.ACCEPTED,
        created_at=datetime.now(timezone.utc),
    )
    payment = TaskPayment(
        id=uuid4(), task_id=task.id, transaction_reference="RUNR0123456789abcdef0123456789abcdef",
        amount_kobo=200_000, status=PaymentStatus.SUCCESSFUL, checkout_url="https://checkout.example",
    )
    payout = TaskPayout(
        id=uuid4(), task_id=task.id, runner_id=runner.id, reference="RNP0123456789abcdef0123456789abcdef",
        amount_kobo=180_000, attempt_count=1, bank_code="044", bank_name="Access Bank",
        account_number="0123456789", account_name="Ada Okafor", status=PayoutStatus.PENDING,
    )
    session = FakeSession([payment, payout])

    async def get_for_update(_repository: TaskRepository, _task_id: object) -> Task:
        return task

    monkeypatch.setattr(TaskRepository, "get_for_update", get_for_update)
    response = await TaskService(session).submit(task.id, runner)
    assert response.payment is not None
    assert response.payment.status == PaymentStatus.SUCCESSFUL
    assert response.payment.checkout_url is None
    assert response.payout is not None
    assert response.payout.status == PayoutStatus.PENDING
