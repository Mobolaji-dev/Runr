from datetime import datetime, timedelta, timezone
from uuid import uuid4

import pytest
from fastapi import HTTPException

from app.core.config import Settings
from app.models.task import OfferStatus, OfferType, Task, TaskCategory, TaskOffer, TaskStatus
from app.models.user import User
from app.services.task_service import TaskService


class FakeSession:
    async def commit(self) -> None:
        return None

    async def scalar(self, _statement: object) -> None:
        return None


class FakeTaskRepository:
    def __init__(self, task: Task, offers: list[TaskOffer] | None = None) -> None:
        self.task = task
        self.offers = offers or []

    async def get_for_update(self, task_id):
        return self.task if task_id == self.task.id else None

    async def get(self, task_id):
        return self.task if task_id == self.task.id else None

    async def get_runner_offer(self, task_id, runner_id):
        return next((offer for offer in self.offers if offer.task_id == task_id and offer.runner_id == runner_id), None)

    async def add_offer(self, offer):
        offer.id = uuid4()
        offer.created_at = datetime.now(timezone.utc)
        self.offers.append(offer)
        return offer

    async def get_offer(self, offer_id, *, task_id=None):
        return next(
            (
                offer
                for offer in self.offers
                if offer.id == offer_id and (task_id is None or offer.task_id == task_id)
            ),
            None,
        )

    async def list_pending_offers(self, task_id):
        return [offer for offer in self.offers if offer.task_id == task_id and offer.status == OfferStatus.PENDING]


def make_user() -> User:
    return User(id=uuid4(), full_name="Runner One", email="runner@example.com", phone="+2348012345678")


def make_task(poster: User) -> Task:
    return Task(
        id=uuid4(),
        poster_id=poster.id,
        poster=poster,
        title="Pick up a printout",
        description="Collect a printout and deliver it to me.",
        category=TaskCategory.PRINTING,
        price_kobo=200_000,
        fee_kobo=20_000,
        meeting_point="Main library",
        deadline=datetime.now(timezone.utc) + timedelta(hours=2),
        status=TaskStatus.OPEN,
        created_at=datetime.now(timezone.utc),
    )


@pytest.mark.asyncio
async def test_accept_creates_pending_acceptance_without_assigning_runner() -> None:
    poster = make_user()
    runner = make_user()
    task = make_task(poster)
    service = TaskService(FakeSession())
    service.tasks = FakeTaskRepository(task)

    response = await service.accept(task.id, runner)

    assert response.offer_type == OfferType.ACCEPTANCE
    assert response.status == OfferStatus.PENDING
    assert response.amount_kobo == task.price_kobo
    assert task.status == TaskStatus.OPEN
    assert task.runner_id is None


@pytest.mark.asyncio
async def test_accept_rejects_posters_own_task() -> None:
    poster = make_user()
    task = make_task(poster)
    service = TaskService(FakeSession())
    service.tasks = FakeTaskRepository(task)

    with pytest.raises(HTTPException) as error:
        await service.accept(task.id, poster)

    assert error.value.status_code == 403


@pytest.mark.asyncio
async def test_accept_rejects_duplicate_runner_response() -> None:
    poster, runner = make_user(), make_user()
    task = make_task(poster)
    existing = TaskOffer(
        id=uuid4(), task_id=task.id, runner_id=runner.id, runner=runner,
        amount_kobo=task.price_kobo, offer_type=OfferType.ACCEPTANCE, status=OfferStatus.PENDING,
        created_at=datetime.now(timezone.utc),
    )
    service = TaskService(FakeSession())
    service.tasks = FakeTaskRepository(task, [existing])

    with pytest.raises(HTTPException) as error:
        await service.accept(task.id, runner)

    assert error.value.status_code == 409


@pytest.mark.asyncio
async def test_accept_rejects_expired_task() -> None:
    poster, runner = make_user(), make_user()
    task = make_task(poster)
    task.deadline = datetime.now(timezone.utc) - timedelta(minutes=1)
    service = TaskService(FakeSession())
    service.tasks = FakeTaskRepository(task)

    with pytest.raises(HTTPException) as error:
        await service.accept(task.id, runner)

    assert error.value.status_code == 409


@pytest.mark.asyncio
async def test_assigned_runner_can_submit_and_sets_auto_release(monkeypatch: pytest.MonkeyPatch) -> None:
    poster, runner = make_user(), make_user()
    task = make_task(poster)
    task.status = TaskStatus.ACCEPTED
    task.runner_id = runner.id
    task.runner = runner
    service = TaskService(FakeSession())
    service.tasks = FakeTaskRepository(task)
    monkeypatch.setattr("app.services.task_service.get_settings", lambda: Settings(_env_file=None, auto_release_hours=24))

    response = await service.submit(task.id, runner)

    assert response.status == TaskStatus.SUBMITTED
    assert response.your_role.value == "RUNNER"
    assert response.submitted_at is not None
    assert response.auto_release_at == response.submitted_at + timedelta(hours=24)
    assert response.counterparty_phone == poster.phone


@pytest.mark.asyncio
async def test_only_assigned_runner_can_submit() -> None:
    poster, runner, other_user = make_user(), make_user(), make_user()
    task = make_task(poster)
    task.status = TaskStatus.ACCEPTED
    task.runner_id = runner.id
    task.runner = runner
    service = TaskService(FakeSession())
    service.tasks = FakeTaskRepository(task)

    with pytest.raises(HTTPException) as error:
        await service.submit(task.id, other_user)

    assert error.value.status_code == 403


@pytest.mark.asyncio
async def test_submit_rejects_task_not_in_accepted_state() -> None:
    poster, runner = make_user(), make_user()
    task = make_task(poster)
    task.runner_id = runner.id
    task.runner = runner
    service = TaskService(FakeSession())
    service.tasks = FakeTaskRepository(task)

    with pytest.raises(HTTPException) as error:
        await service.submit(task.id, runner)

    assert error.value.status_code == 409


@pytest.mark.asyncio
async def test_select_assigns_runner_and_closes_other_pending_acceptances() -> None:
    poster, chosen_runner, other_runner = make_user(), make_user(), make_user()
    task = make_task(poster)
    chosen = TaskOffer(
        id=uuid4(), task_id=task.id, runner_id=chosen_runner.id, runner=chosen_runner,
        amount_kobo=task.price_kobo, offer_type=OfferType.ACCEPTANCE, status=OfferStatus.PENDING,
        created_at=datetime.now(timezone.utc),
    )
    other = TaskOffer(
        id=uuid4(), task_id=task.id, runner_id=other_runner.id, runner=other_runner,
        amount_kobo=task.price_kobo, offer_type=OfferType.ACCEPTANCE, status=OfferStatus.PENDING,
        created_at=datetime.now(timezone.utc),
    )
    service = TaskService(FakeSession())
    service.tasks = FakeTaskRepository(task, [chosen, other])

    response = await service.select_offer(task.id, chosen.id, poster)

    assert response.status == TaskStatus.ACCEPTED
    assert response.runner is not None
    assert response.runner.id == chosen_runner.id
    assert response.counterparty_phone == chosen_runner.phone
    assert task.runner_id == chosen_runner.id
    assert chosen.status == OfferStatus.SELECTED
    assert other.status == OfferStatus.NOT_SELECTED


@pytest.mark.asyncio
async def test_select_rejects_non_poster() -> None:
    poster, runner = make_user(), make_user()
    task = make_task(poster)
    service = TaskService(FakeSession())
    service.tasks = FakeTaskRepository(task)

    with pytest.raises(HTTPException) as error:
        await service.select_offer(task.id, uuid4(), runner)

    assert error.value.status_code == 403
