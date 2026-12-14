from datetime import datetime, timedelta, timezone
from uuid import uuid4

import pytest
from fastapi import HTTPException

from app.core.config import Settings
from app.models.task import Task, TaskCategory, TaskStatus
from app.models.user import User
from app.repositories.task_repository import TaskRepository
from app.schemas.tasks import CreateTaskRequest, TaskRole
from app.services.task_service import TaskService


class FakeSession:
    async def commit(self) -> None:
        return None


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
