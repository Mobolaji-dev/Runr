import pytest
from fastapi import HTTPException
from datetime import datetime, timezone
from types import SimpleNamespace
from uuid import uuid4

from app.models.task import (
    LedgerTransaction,
    PaymentStatus,
    PayoutStatus,
    RunnerPayoutAccount,
    Task,
    TaskCategory,
    TaskPayment,
    TaskPayout,
    TaskStatus,
)
from app.models.user import User
from app.services.payment_service import PaymentService, get_novac_checkout_client, get_novac_client
from app.schemas.tasks import SetRunnerPayoutAccountRequest
from app.providers.novac.client import NovacError, NovacRejected


def test_novac_clients_use_separate_public_and_secret_keys(monkeypatch: pytest.MonkeyPatch) -> None:
    settings = SimpleNamespace(
        novac_base_url="https://api.novacpayment.com/api/v1",
        novac_public_key="test-public",
        novac_secret_key="test-secret",
        novac_api_key="legacy-secret",
    )
    monkeypatch.setattr("app.services.payment_service.get_settings", lambda: settings)

    assert get_novac_checkout_client().api_key == "test-public"
    assert get_novac_client().api_key == "test-secret"


def test_novac_legacy_api_key_remains_secret_fallback(monkeypatch: pytest.MonkeyPatch) -> None:
    settings = SimpleNamespace(
        novac_base_url="https://api.novacpayment.com/api/v1",
        novac_public_key="test-public",
        novac_secret_key="",
        novac_api_key="legacy-secret",
    )
    monkeypatch.setattr("app.services.payment_service.get_settings", lambda: settings)

    assert get_novac_client().api_key == "legacy-secret"


def test_payment_amount_is_compared_in_naira_after_kobo_conversion() -> None:
    PaymentService._verify_payment_amount(200, 20_000)


@pytest.mark.parametrize("provider_amount", [None, "200.01", "not-a-number"])
def test_payment_amount_must_match_task_price(provider_amount: object) -> None:
    with pytest.raises(HTTPException) as error:
        PaymentService._verify_payment_amount(provider_amount, 20_000)

    assert error.value.status_code == 409


class FakeSession:
    def __init__(self, result: object) -> None:
        self.result = result
        self.added: list[object] = []
        self.commits = 0

    async def scalar(self, _statement: object) -> object:
        return self.result

    def add(self, value: object) -> None:
        self.added.append(value)

    async def commit(self) -> None:
        self.commits += 1

    async def rollback(self) -> None:
        pass

    async def refresh(self, _value: object) -> None:
        pass


def make_payment_task(status: TaskStatus = TaskStatus.PENDING_PAYMENT) -> tuple[Task, User]:
    poster = User(id=uuid4(), full_name="Ada Okafor", email="ada@example.com", phone="+2348012345678")
    runner = User(id=uuid4(), full_name="Tobi Adebayo", email="tobi@example.com", phone="+2348012345679")
    task = Task(
        id=uuid4(), poster_id=poster.id, poster=poster, runner_id=runner.id, runner=runner,
        title="Pick up a printout", description="Bring me the printout from the print shop.",
        category=TaskCategory.PRINTING, price_kobo=20_000, fee_kobo=2_000,
        meeting_point="Main library", deadline=datetime.now(timezone.utc), status=status,
    )
    return task, poster


@pytest.mark.asyncio
async def test_successful_novac_payment_opens_task_and_records_balanced_hold(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    task, poster = make_payment_task()
    payment = TaskPayment(
        id=uuid4(), task_id=task.id, transaction_reference="RUNR0123456789abcdef0123456789abcdef",
        amount_kobo=20_000, status=PaymentStatus.PENDING, checkout_url="https://checkout.example",
    )
    session = FakeSession(payment)
    provider = SimpleNamespace(
        verify_transaction=lambda _ref: _verified_payment(),
    )

    async def get_task(_service: PaymentService, _task_id: object) -> Task:
        return task

    async def get_payment(_service: PaymentService, *_args: object) -> TaskPayment:
        return payment

    monkeypatch.setattr(PaymentService, "_task_for_update", get_task)
    monkeypatch.setattr(PaymentService, "_task_for_read", get_task)
    monkeypatch.setattr(PaymentService, "_payment_for_update", get_payment)
    monkeypatch.setattr("app.services.payment_service.get_novac_client", lambda: provider)

    response = await PaymentService(session).verify_payment(task.id, poster, payment.transaction_reference)

    assert response.payment_status == PaymentStatus.SUCCESSFUL
    assert response.task_status == TaskStatus.OPEN
    assert response.ledger_status == "HELD"
    assert task.status == TaskStatus.OPEN
    assert payment.status == PaymentStatus.SUCCESSFUL
    journal = session.added[0]
    assert isinstance(journal, LedgerTransaction)
    assert sum(entry.amount_kobo for entry in journal.entries if entry.direction.value == "DEBIT") == 20_000
    assert sum(entry.amount_kobo for entry in journal.entries if entry.direction.value == "CREDIT") == 20_000


@pytest.mark.asyncio
async def test_duplicate_successful_payment_verification_is_idempotent(monkeypatch: pytest.MonkeyPatch) -> None:
    task, poster = make_payment_task(TaskStatus.OPEN)
    payment = TaskPayment(
        id=uuid4(), task_id=task.id, transaction_reference="RUNR0123456789abcdef0123456789abcdef",
        amount_kobo=20_000, status=PaymentStatus.SUCCESSFUL, checkout_url="https://checkout.example",
    )
    session = FakeSession(payment)

    async def get_task(_service: PaymentService, _task_id: object) -> Task:
        return task

    monkeypatch.setattr(PaymentService, "_task_for_read", get_task)
    monkeypatch.setattr(
        "app.services.payment_service.get_novac_client",
        lambda: SimpleNamespace(verify_transaction=lambda *_args: pytest.fail("already-successful payment called Novac")),
    )
    response = await PaymentService(session).verify_payment(task.id, poster, payment.transaction_reference)
    assert response.payment_status == PaymentStatus.SUCCESSFUL
    assert response.ledger_status == "HELD"
    assert session.commits == 0


@pytest.mark.asyncio
async def test_start_checkout_persists_attempt_and_returns_hosted_checkout(monkeypatch: pytest.MonkeyPatch) -> None:
    task, poster = make_payment_task()
    session = FakeSession(None)
    provider_calls: list[dict[str, object]] = []

    async def get_task(_service: PaymentService, _task_id: object) -> Task:
        return task

    async def initiate_checkout(**kwargs: object) -> str:
        provider_calls.append(kwargs)
        return "https://checkout.example/session"

    settings = SimpleNamespace(
        novac_public_key="test-public",
        novac_checkout_redirect_url="https://runr.example/return",
    )
    monkeypatch.setattr(PaymentService, "_task_for_read", get_task)
    monkeypatch.setattr("app.services.payment_service.get_settings", lambda: settings)
    monkeypatch.setattr("app.services.payment_service.get_novac_checkout_client", lambda: SimpleNamespace(initiate_checkout=initiate_checkout))

    response = await PaymentService(session).start_checkout(task.id, poster)

    attempt = next(value for value in session.added if isinstance(value, TaskPayment))
    assert response.checkout_url == "https://checkout.example/session"
    assert response.status == PaymentStatus.PENDING
    assert attempt.checkout_url == response.checkout_url
    assert provider_calls[0]["amount_kobo"] == task.price_kobo
    assert session.commits == 3


async def _verified_payment() -> dict[str, object]:
    return {
        "status": True,
        "data": {
            "status": "successful",
            "transactionReference": "RUNR0123456789abcdef0123456789abcdef",
            "amount": 200,
            "currency": "NGN",
        },
    }


@pytest.mark.asyncio
async def test_successful_payout_verification_completes_task_and_balances_ledger(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    task, poster = make_payment_task(TaskStatus.SUBMITTED)
    payout = TaskPayout(
        id=uuid4(), task_id=task.id, runner_id=task.runner_id,
        reference="RNP0123456789abcdef0123456789abcdef", amount_kobo=18_000,
        status=PayoutStatus.PROCESSING,
        bank_code="044", bank_name="Access Bank", account_number="0123456789", account_name="Tobi Adebayo",
    )
    session = FakeSession(payout)
    provider = SimpleNamespace(get_transfer=lambda _ref: _verified_transfer(payout.reference))

    async def get_task(_service: PaymentService, _task_id: object) -> Task:
        return task

    async def get_payout(_service: PaymentService, *_args: object) -> TaskPayout:
        return payout

    monkeypatch.setattr(PaymentService, "_task_for_update", get_task)
    monkeypatch.setattr(PaymentService, "_task_for_read", get_task)
    monkeypatch.setattr(PaymentService, "_payout_for_update", get_payout)
    monkeypatch.setattr("app.services.payment_service.get_novac_client", lambda: provider)

    response = await PaymentService(session).verify_payout(task.id, poster)

    assert response.status == PayoutStatus.SUCCESSFUL
    assert task.status == TaskStatus.COMPLETED
    assert task.completed_at is not None
    journal = session.added[0]
    assert isinstance(journal, LedgerTransaction)
    assert sum(entry.amount_kobo for entry in journal.entries if entry.direction.value == "DEBIT") == 20_000
    assert sum(entry.amount_kobo for entry in journal.entries if entry.direction.value == "CREDIT") == 20_000


async def _verified_transfer(reference: str) -> dict[str, object]:
    return {
        "success": True,
        "data": {"reference": reference, "status": "successful", "amount": 180, "currency": "NGN"},
    }


@pytest.mark.asyncio
async def test_runner_saves_only_a_novac_verified_payout_account(monkeypatch: pytest.MonkeyPatch) -> None:
    _, runner = make_payment_task()
    session = FakeSession(None)
    provider = SimpleNamespace(
        verify_bank_account=lambda **_kwargs: _verified_bank_account(),
        get_banks=lambda *_args: _banks(),
    )
    monkeypatch.setattr("app.services.payment_service.get_novac_client", lambda: provider)

    response = await PaymentService(session).set_runner_payout_account(
        runner,
        SetRunnerPayoutAccountRequest(bank_code="000013", account_number="0123456789"),
    )

    account = session.added[0]
    assert isinstance(account, RunnerPayoutAccount)
    assert account.runner_id == runner.id
    assert account.account_number == "0123456789"
    assert account.bank_name == "Access Bank"
    assert response.account_number_last4 == "6789"
    assert session.commits == 1


def test_payout_account_request_trims_fields_before_validating_account_number() -> None:
    payload = SetRunnerPayoutAccountRequest(bank_code=" 044 ", account_number=" 0123456789 ")
    assert payload.bank_code == "044"
    assert payload.account_number == "0123456789"


async def _verified_bank_account() -> dict[str, object]:
    return {"success": True, "data": "Tobi Adebayo"}


async def _banks() -> dict[str, object]:
    return {"success": True, "data": [{"bank_code": "000013", "bank_name": "Access Bank"}]}


@pytest.mark.asyncio
async def test_abandoned_checkout_is_failed_so_poster_can_start_a_new_attempt(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    task, poster = make_payment_task()
    payment = TaskPayment(
        id=uuid4(), task_id=task.id, transaction_reference="RUNR0123456789abcdef0123456789abcdef",
        amount_kobo=20_000, status=PaymentStatus.PENDING, checkout_url="https://checkout.example",
    )
    session = FakeSession(payment)
    provider = SimpleNamespace(verify_transaction=lambda _ref: _abandoned_payment())

    async def get_task(_service: PaymentService, _task_id: object) -> Task:
        return task

    async def get_payment(_service: PaymentService, *_args: object) -> TaskPayment:
        return payment

    monkeypatch.setattr(PaymentService, "_task_for_read", get_task)
    monkeypatch.setattr(PaymentService, "_task_for_update", get_task)
    monkeypatch.setattr(PaymentService, "_payment_for_update", get_payment)
    monkeypatch.setattr("app.services.payment_service.get_novac_client", lambda: provider)

    response = await PaymentService(session).verify_payment(task.id, poster, payment.transaction_reference)

    assert response.payment_status == PaymentStatus.FAILED
    assert response.task_status == TaskStatus.PENDING_PAYMENT
    assert payment.status == PaymentStatus.FAILED


async def _abandoned_payment() -> dict[str, object]:
    return {
        "status": True,
        "data": {"status": "abandoned", "transactionReference": "RUNR0123456789abcdef0123456789abcdef"},
    }


@pytest.mark.asyncio
@pytest.mark.parametrize(
    ("amount", "currency"),
    [(179, "NGN"), (180, "USD")],
)
async def test_payout_verification_rejects_amount_or_currency_mismatch(
    monkeypatch: pytest.MonkeyPatch, amount: int, currency: str,
) -> None:
    task, poster = make_payment_task(TaskStatus.SUBMITTED)
    payout = TaskPayout(
        id=uuid4(), task_id=task.id, runner_id=task.runner_id,
        reference="RNP0123456789abcdef0123456789abcdef", amount_kobo=18_000,
        status=PayoutStatus.PROCESSING,
        bank_code="044", bank_name="Access Bank", account_number="0123456789", account_name="Tobi Adebayo",
    )
    session = FakeSession(payout)
    provider = SimpleNamespace(get_transfer=lambda _ref: _transfer_result(payout.reference, amount, currency))

    async def get_task(_service: PaymentService, _task_id: object) -> Task:
        return task

    async def get_payout(_service: PaymentService, *_args: object) -> TaskPayout:
        return payout

    monkeypatch.setattr(PaymentService, "_task_for_read", get_task)
    monkeypatch.setattr(PaymentService, "_task_for_update", get_task)
    monkeypatch.setattr(PaymentService, "_payout_for_update", get_payout)
    monkeypatch.setattr("app.services.payment_service.get_novac_client", lambda: provider)

    with pytest.raises(HTTPException) as error:
        await PaymentService(session).verify_payout(task.id, poster)

    assert error.value.status_code == 409
    assert payout.status == PayoutStatus.PROCESSING
    assert task.status == TaskStatus.SUBMITTED


async def _transfer_result(reference: str, amount: int, currency: str) -> dict[str, object]:
    return {"success": True, "data": {"reference": reference, "status": "successful", "amount": amount, "currency": currency}}


@pytest.mark.asyncio
async def test_release_response_cannot_regress_concurrently_completed_payout(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    task, poster = make_payment_task(TaskStatus.SUBMITTED)
    account = RunnerPayoutAccount(
        runner_id=task.runner_id, bank_code="044", bank_name="Access Bank",
        account_number="0123456789", account_name="Tobi Adebayo",
    )
    session = FakeSession(None)
    scalar_results = iter([None, account, 0])
    payout: TaskPayout | None = None

    async def async_scalar(_stmt: object) -> object:
        return next(scalar_results)

    session.scalar = async_scalar  # type: ignore[method-assign]

    async def get_task(_service: PaymentService, _task_id: object) -> Task:
        return task

    async def get_payout(_service: PaymentService, *_args: object) -> TaskPayout:
        assert payout is not None
        return payout

    async def initiate_transfer(**_kwargs: object) -> dict[str, object]:
        nonlocal payout
        payout = next(item for item in session.added if isinstance(item, TaskPayout))
        payout.status = PayoutStatus.SUCCESSFUL
        task.status = TaskStatus.COMPLETED
        return {
            "success": True,
            "message": "Transfer successfully logged and Processing",
            "data": {"reference": payout.reference, "status": "pending", "amount": 180, "currency": "NGN"},
        }

    monkeypatch.setattr(PaymentService, "_task_for_update", get_task)
    monkeypatch.setattr(PaymentService, "_payout_for_update", get_payout)
    monkeypatch.setattr("app.services.payment_service.get_novac_client", lambda: SimpleNamespace(initiate_transfer=initiate_transfer))

    response = await PaymentService(session).release_payout(task.id, poster)

    assert response.status == PayoutStatus.SUCCESSFUL
    assert payout is not None and payout.status == PayoutStatus.SUCCESSFUL
    assert task.status == TaskStatus.COMPLETED


@pytest.mark.asyncio
async def test_release_payout_uses_saved_bank_snapshot_and_provider_pending_status(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    task, poster = make_payment_task(TaskStatus.SUBMITTED)
    account = RunnerPayoutAccount(
        runner_id=task.runner_id, bank_code="044", bank_name="Access Bank",
        account_number="0123456789", account_name="Tobi Adebayo",
    )
    session = FakeSession(None)
    scalar_results = iter([None, account, 0])

    async def async_scalar(_stmt: object) -> object:
        return next(scalar_results)

    session.scalar = async_scalar  # type: ignore[method-assign]
    payout: TaskPayout | None = None
    transfer_kwargs: dict[str, object] = {}

    async def get_task(_service: PaymentService, _task_id: object) -> Task:
        return task

    async def get_payout(_service: PaymentService, *_args: object) -> TaskPayout:
        assert payout is not None
        return payout

    async def initiate_transfer(**kwargs: object) -> dict[str, object]:
        transfer_kwargs.update(kwargs)
        reference = str(kwargs["reference"])
        return {
            "success": True,
            "message": "Transfer successfully logged and Processing",
            "data": {"reference": reference, "status": "pending"},
        }

    original_add = session.add

    def capture_add(value: object) -> None:
        nonlocal payout
        original_add(value)
        if isinstance(value, TaskPayout):
            payout = value

    session.add = capture_add  # type: ignore[method-assign]
    monkeypatch.setattr(PaymentService, "_task_for_update", get_task)
    monkeypatch.setattr(PaymentService, "_payout_for_update", get_payout)
    monkeypatch.setattr("app.services.payment_service.get_novac_client", lambda: SimpleNamespace(initiate_transfer=initiate_transfer))

    response = await PaymentService(session).release_payout(task.id, poster)

    assert response.status == PayoutStatus.PROCESSING
    assert payout is not None and payout.bank_name == "Access Bank" and payout.attempt_count == 1
    assert transfer_kwargs["bank_name"] == "Access Bank"
    assert transfer_kwargs["account_number"] == "0123456789"


@pytest.mark.asyncio
@pytest.mark.parametrize("terminal_status", [PayoutStatus.SUCCESSFUL, PayoutStatus.FAILED])
async def test_duplicate_terminal_payout_verification_is_idempotent(
    monkeypatch: pytest.MonkeyPatch, terminal_status: PayoutStatus,
) -> None:
    task, poster = make_payment_task(TaskStatus.SUBMITTED)
    payout = TaskPayout(
        id=uuid4(), task_id=task.id, runner_id=task.runner_id,
        reference="RNP0123456789abcdef0123456789abcdef", amount_kobo=18_000,
        status=terminal_status, bank_code="044", bank_name="Access Bank",
        account_number="0123456789", account_name="Tobi Adebayo",
    )
    monkeypatch.setattr(PaymentService, "_task_for_read", lambda *_args: _return(task))
    monkeypatch.setattr(
        "app.services.payment_service.get_novac_client",
        lambda: SimpleNamespace(get_transfer=lambda *_args: pytest.fail("terminal payout called Novac")),
    )
    response = await PaymentService(FakeSession(payout)).verify_payout(task.id, poster)
    assert response.status == terminal_status


async def _return(value: object) -> object:
    return value


@pytest.mark.asyncio
async def test_bank_list_is_cached_between_requests(monkeypatch: pytest.MonkeyPatch) -> None:
    import app.services.payment_service as payment_module

    payment_module._banks_cache = None
    calls = 0

    async def get_banks(_country: str) -> dict[str, object]:
        nonlocal calls
        calls += 1
        return {"success": True, "data": [{"bank_code": "044", "bank_name": "Access Bank"}]}

    monkeypatch.setattr("app.services.payment_service.get_novac_client", lambda: SimpleNamespace(get_banks=get_banks))
    service = PaymentService(FakeSession(None))
    assert (await service.list_banks())[0].code == "044"
    assert (await service.list_banks())[0].name == "Access Bank"
    assert calls == 1


@pytest.mark.asyncio
async def test_transfer_timeout_keeps_reference_pending_and_does_not_create_second_transfer(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    task, poster = make_payment_task(TaskStatus.SUBMITTED)
    account = RunnerPayoutAccount(
        runner_id=task.runner_id, bank_code="044", bank_name="Access Bank",
        account_number="0123456789", account_name="Tobi Adebayo",
    )
    session = FakeSession(None)
    payouts: list[TaskPayout] = []
    scalars = iter([None, account, 0])

    async def scalar(_stmt: object) -> object:
        return next(scalars)

    original_add = session.add

    def add(value: object) -> None:
        original_add(value)
        if isinstance(value, TaskPayout):
            payouts.append(value)

    session.scalar = scalar  # type: ignore[method-assign]
    session.add = add  # type: ignore[method-assign]
    calls = 0

    async def initiate_transfer(**_kwargs: object) -> dict[str, object]:
        nonlocal calls
        calls += 1
        raise NovacError("timeout")

    async def get_task(_service: PaymentService, _task_id: object) -> Task:
        return task

    monkeypatch.setattr(PaymentService, "_task_for_update", get_task)
    monkeypatch.setattr("app.services.payment_service.get_novac_client", lambda: SimpleNamespace(initiate_transfer=initiate_transfer))
    service = PaymentService(session)
    with pytest.raises(HTTPException) as error:
        await service.release_payout(task.id, poster)
    assert error.value.status_code == 503
    assert payouts[0].status == PayoutStatus.PENDING

    session.scalar = lambda _stmt: _return(payouts[0])  # type: ignore[method-assign]
    response = await service.release_payout(task.id, poster)
    assert response.status == PayoutStatus.PENDING
    assert calls == 1
    assert len(payouts) == 1


@pytest.mark.asyncio
async def test_definitive_transfer_rejection_allows_retry_with_incremented_attempt_count(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    task, poster = make_payment_task(TaskStatus.SUBMITTED)
    account = RunnerPayoutAccount(
        runner_id=task.runner_id, bank_code="044", bank_name="Access Bank",
        account_number="0123456789", account_name="Tobi Adebayo",
    )
    session = FakeSession(None)
    payouts: list[TaskPayout] = []
    scalars = iter([None, account, 0, None, account, 1])

    async def scalar(_stmt: object) -> object:
        return next(scalars)

    original_add = session.add

    def add(value: object) -> None:
        original_add(value)
        if isinstance(value, TaskPayout):
            payouts.append(value)

    session.scalar = scalar  # type: ignore[method-assign]
    session.add = add  # type: ignore[method-assign]
    calls = 0

    async def initiate_transfer(**kwargs: object) -> dict[str, object]:
        nonlocal calls
        calls += 1
        if calls == 1:
            raise NovacRejected(422)
        return {"success": True, "data": {"reference": kwargs["reference"], "status": "pending"}}

    async def get_task(_service: PaymentService, _task_id: object) -> Task:
        return task

    async def get_payout(_service: PaymentService, _task_id: object, reference: str) -> TaskPayout:
        return next(payout for payout in payouts if payout.reference == reference)

    monkeypatch.setattr(PaymentService, "_task_for_update", get_task)
    monkeypatch.setattr(PaymentService, "_payout_for_update", get_payout)
    monkeypatch.setattr("app.services.payment_service.get_novac_client", lambda: SimpleNamespace(initiate_transfer=initiate_transfer))
    service = PaymentService(session)
    first = await service.release_payout(task.id, poster)
    second = await service.release_payout(task.id, poster)
    assert first.status == PayoutStatus.FAILED
    assert second.status == PayoutStatus.PROCESSING
    assert [payout.attempt_count for payout in payouts] == [1, 2]
