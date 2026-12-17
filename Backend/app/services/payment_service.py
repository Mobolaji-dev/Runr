import asyncio
import time
from datetime import datetime, timedelta, timezone
from decimal import Decimal, InvalidOperation
from uuid import UUID, uuid4

from fastapi import HTTPException
from sqlalchemy import func, select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.config import get_settings
from app.models.task import (
    LedgerDirection,
    LedgerEntry,
    LedgerTransaction,
    PaymentStatus,
    PayoutStatus,
    RunnerPayoutAccount,
    Task,
    TaskPayment,
    TaskPayout,
    TaskStatus,
)
from app.models.user import User
from app.providers.novac.client import NovacClient, NovacError, NovacRejected
from app.schemas.tasks import (
    RunnerPayoutAccountResponse,
    SetRunnerPayoutAccountRequest,
    BankResponse,
    StartTaskPaymentResponse,
    TaskPayoutResponse,
    VerifyTaskPaymentResponse,
)


def get_novac_client() -> NovacClient:
    settings = get_settings()
    return NovacClient(
        base_url=settings.novac_base_url,
        api_key=settings.novac_secret_key or settings.novac_api_key,
    )


def get_novac_checkout_client() -> NovacClient:
    settings = get_settings()
    return NovacClient(
        base_url=settings.novac_base_url,
        api_key=settings.novac_public_key,
        authorization_scheme="",
    )


_BANKS_CACHE_TTL_SECONDS = 1800
_banks_cache: tuple[float, list[BankResponse]] | None = None
_banks_cache_lock = asyncio.Lock()


class PaymentService:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def start_checkout(self, task_id: UUID, poster: User) -> StartTaskPaymentResponse:
        task = await self._task_for_read(task_id)
        self._require_poster(task, poster)
        assert task is not None
        if task.status != TaskStatus.PENDING_PAYMENT:
            raise HTTPException(status_code=409, detail="This errand is not awaiting payment.")

        existing = await self.session.scalar(
            select(TaskPayment)
            .where(TaskPayment.task_id == task_id, TaskPayment.status == PaymentStatus.PENDING)
            .order_by(TaskPayment.created_at.desc())
            .limit(1)
        )
        if existing is not None and existing.checkout_url is not None:
            return self._payment_response(existing)

        # End the read transaction before calling Novac so a slow request does not
        # hold a database connection or row lock.
        await self.session.commit()

        settings = get_settings()
        if not settings.novac_public_key:
            raise HTTPException(status_code=503, detail="Novac checkout public key is not configured.")
        if not settings.novac_checkout_redirect_url:
            raise HTTPException(status_code=503, detail="Novac checkout redirect URL is not configured.")
        payment = existing
        created_attempt = False
        if payment is None:
            reference = f"RUNR{uuid4().hex}"
            payment = TaskPayment(
                task_id=task.id,
                transaction_reference=reference,
                amount_kobo=task.price_kobo,
                status=PaymentStatus.PENDING,
                checkout_url=None,
                checkout_started_at=datetime.now(timezone.utc),
            )
            self.session.add(payment)
            try:
                await self.session.commit()
                await self.session.refresh(payment)
            except IntegrityError:
                await self.session.rollback()
                payment = await self.session.scalar(
                    select(TaskPayment)
                    .where(TaskPayment.task_id == task_id, TaskPayment.status == PaymentStatus.PENDING)
                    .order_by(TaskPayment.created_at.desc())
                    .limit(1)
                )
                if payment is None:
                    raise
                if payment.checkout_url is not None:
                    return self._payment_response(payment)
                # The insert winner owns the provider request. A duplicate caller
                # must never submit the same reference or alter its status.
                raise HTTPException(status_code=409, detail="Checkout is being prepared; retry shortly.")
            created_attempt = True
            reference = payment.transaction_reference
        else:
            # A null URL means a previous provider request did not finish. Claim a
            # stale attempt atomically; only one caller may retry that reference.
            stale_before = datetime.now(timezone.utc) - timedelta(seconds=60)
            claimed = await self.session.execute(
                update(TaskPayment)
                .where(
                    TaskPayment.id == payment.id,
                    TaskPayment.status == PaymentStatus.PENDING,
                    TaskPayment.checkout_url.is_(None),
                    TaskPayment.checkout_started_at <= stale_before,
                )
                .values(checkout_started_at=datetime.now(timezone.utc))
            )
            await self.session.commit()
            if claimed.rowcount != 1:
                raise HTTPException(status_code=409, detail="Checkout is being prepared; retry shortly.")
            await self.session.refresh(payment)
            reference = payment.transaction_reference
        try:
            checkout_url = await get_novac_checkout_client().initiate_checkout(
                reference=reference,
                amount_kobo=task.price_kobo,
                redirect_url=settings.novac_checkout_redirect_url,
                email=poster.email,
                full_name=poster.full_name,
                phone=poster.phone,
                task_id=str(task.id),
            )
        except NovacRejected as exc:
            if created_attempt and payment is not None and exc.status_code in {400, 401, 403, 404, 422}:
                payment.status = PaymentStatus.FAILED
                await self.session.commit()
            raise HTTPException(status_code=503, detail="Novac checkout is temporarily unavailable.") from exc
        except NovacError as exc:
            raise HTTPException(status_code=503, detail="Novac checkout is temporarily unavailable.") from exc
        payment.checkout_url = checkout_url
        await self.session.commit()
        return self._payment_response(payment)

    async def verify_payment(
        self, task_id: UUID, poster: User, reference: str
    ) -> VerifyTaskPaymentResponse:
        task = await self._task_for_read(task_id)
        self._require_poster(task, poster)
        assert task is not None
        payment = await self.session.scalar(
            select(TaskPayment).where(
                TaskPayment.task_id == task_id,
                TaskPayment.transaction_reference == reference,
            )
        )
        if payment is None:
            raise HTTPException(status_code=404, detail="Payment attempt not found.")
        if payment.status == PaymentStatus.SUCCESSFUL:
            ledger_status = "RELEASED" if task.status == TaskStatus.COMPLETED else "HELD"
            return self._verified_response(task, payment, ledger_status)

        await self.session.commit()

        try:
            result = await get_novac_client().verify_transaction(reference)
        except NovacError as exc:
            raise HTTPException(status_code=503, detail="Novac payment verification is temporarily unavailable.") from exc

        data = result.get("data")
        data = data if isinstance(data, dict) else {}
        provider_status = str(data.get("status", "")).lower()
        provider_reference = data.get("transactionReference")
        if result.get("status") is not True:
            task = await self._task_for_update(task_id)
            payment = await self._payment_for_update(task_id, reference)
            if payment is not None and payment.status == PaymentStatus.PENDING:
                payment.status = PaymentStatus.FAILED
                await self.session.commit()
            assert task is not None and payment is not None
            return self._verified_response(task, payment, None)
        if provider_reference != payment.transaction_reference:
            raise HTTPException(status_code=409, detail="Novac returned a different transaction reference.")
        task = await self._task_for_update(task_id)
        payment = await self._payment_for_update(task_id, reference)
        assert task is not None and payment is not None
        if payment.status == PaymentStatus.SUCCESSFUL:
            return self._verified_response(task, payment, "RELEASED" if task.status == TaskStatus.COMPLETED else "HELD")
        if provider_status == "successful":
            self._verify_payment_amount(data.get("amount"), payment.amount_kobo)
            if str(data.get("currency", "")).upper() != "NGN":
                raise HTTPException(status_code=409, detail="Payment currency does not match NGN.")
            if task.status != TaskStatus.PENDING_PAYMENT:
                raise HTTPException(status_code=409, detail="This errand has already left the payment state.")
            payment.status = PaymentStatus.SUCCESSFUL
            payment.paid_at = datetime.now(timezone.utc)
            task.status = TaskStatus.OPEN
            self._record_payment_hold(task, payment)
            await self.session.commit()
            return self._verified_response(task, payment, "HELD")

        if provider_status in {"failed", "cancelled", "canceled", "abandoned"}:
            payment.status = PaymentStatus.FAILED
            await self.session.commit()
        return self._verified_response(task, payment, None)

    async def release_payout(
        self, task_id: UUID, poster: User
    ) -> TaskPayoutResponse:
        task = await self._task_for_update(task_id)
        self._require_poster(task, poster)
        assert task is not None
        if task.status != TaskStatus.SUBMITTED or task.runner_id is None:
            raise HTTPException(status_code=409, detail="This errand is not ready for payout.")
        if task.runner_receives_kobo <= 0:
            raise HTTPException(status_code=409, detail="Runner payout amount is invalid.")

        payout = await self.session.scalar(
            select(TaskPayout)
            .where(TaskPayout.task_id == task_id)
            .order_by(TaskPayout.created_at.desc())
            .limit(1)
        )
        if payout is not None and payout.status in {PayoutStatus.PENDING, PayoutStatus.PROCESSING, PayoutStatus.SUCCESSFUL}:
            return self._payout_response(payout)

        payout_account = await self.session.scalar(
            select(RunnerPayoutAccount).where(RunnerPayoutAccount.runner_id == task.runner_id)
        )
        if payout_account is None:
            raise HTTPException(status_code=409, detail="The assigned runner has not set a verified payout account.")

        reference = f"RNP{uuid4().hex}"
        previous_attempts = await self.session.scalar(
            select(func.count(TaskPayout.id)).where(TaskPayout.task_id == task.id)
        )
        payout = TaskPayout(
            task_id=task.id,
            runner_id=task.runner_id,
            reference=reference,
            amount_kobo=task.runner_receives_kobo,
            attempt_count=int(previous_attempts or 0) + 1,
            bank_code=payout_account.bank_code,
            bank_name=payout_account.bank_name,
            account_number=payout_account.account_number,
            account_name=payout_account.account_name,
            status=PayoutStatus.PENDING,
        )
        self.session.add(payout)
        await self.session.commit()

        # Persist the payout attempt before leaving for Novac. No DB lock is held
        # during the provider call; a timed-out request remains verifiable by ref.
        try:
            await self.session.refresh(payout)
        except (AttributeError, RuntimeError):
            pass

        try:
            provider_result = await get_novac_client().initiate_transfer(
                reference=reference,
                amount_kobo=payout.amount_kobo,
                bank_code=payout.bank_code,
                account_number=payout.account_number,
                account_name=payout.account_name,
                bank_name=payout.bank_name,
                task_id=str(task.id),
            )
        except NovacRejected as exc:
            if exc.status_code not in {400, 401, 403, 404, 422}:
                raise HTTPException(status_code=503, detail="Payout status is unknown; verify it before retrying.") from exc
            payout = await self._payout_for_update(task_id, reference)
            if payout is not None and payout.status == PayoutStatus.PENDING:
                payout.status = PayoutStatus.FAILED
                payout.provider_message = "Novac rejected the transfer request."
                await self.session.commit()
            assert payout is not None
            return self._payout_response(payout)
        except NovacError as exc:
            # The request may have reached Novac despite a timeout. Keep the unique
            # reference pending so the caller verifies it instead of sending twice.
            raise HTTPException(status_code=503, detail="Payout status is unknown; verify it before retrying.") from exc

        provider_data = provider_result.get("data")
        provider_data = provider_data if isinstance(provider_data, dict) else {}
        if provider_result.get("success") is not True:
            payout = await self._payout_for_update(task_id, reference)
            if payout is not None and payout.status == PayoutStatus.PENDING:
                payout.status = PayoutStatus.FAILED
                payout.provider_message = str(provider_result.get("message") or "Novac rejected the transfer.")
                await self.session.commit()
            assert payout is not None
            return self._payout_response(payout)
        if str(provider_data.get("reference", "")) != reference:
            raise HTTPException(status_code=409, detail="Novac returned a different payout reference.")
        provider_state = str(provider_data.get("status", "pending")).lower()
        if provider_state == "successful":
            self._verify_payout_amount(provider_data.get("amount"), payout.amount_kobo)
        elif provider_data.get("amount") is not None:
            self._verify_payout_amount(provider_data.get("amount"), payout.amount_kobo)
        if provider_data.get("currency") is not None and str(provider_data["currency"]).upper() != "NGN":
            raise HTTPException(status_code=409, detail="Payout currency does not match NGN.")

        task = await self._task_for_update(task_id)
        payout = await self._payout_for_update(task_id, reference)
        assert task is not None and payout is not None
        if payout.status == PayoutStatus.SUCCESSFUL:
            return self._payout_response(payout)
        payout.provider_message = str(provider_result.get("message") or "Transfer accepted by Novac.")
        if provider_state == "successful":
            if task.status != TaskStatus.SUBMITTED:
                raise HTTPException(status_code=409, detail="This errand is no longer eligible for payout completion.")
            self._finalize_payout(task, payout)
        elif provider_state == "failed":
            payout.status = PayoutStatus.FAILED
        else:
            payout.status = PayoutStatus.PROCESSING
        await self.session.commit()
        return self._payout_response(payout)

    async def set_runner_payout_account(
        self, runner: User, payload: SetRunnerPayoutAccountRequest
    ) -> RunnerPayoutAccountResponse:
        try:
            result = await get_novac_client().verify_bank_account(
                bank_code=payload.bank_code,
                account_number=payload.account_number,
            )
        except NovacRejected as exc:
            if exc.status_code in {400, 404, 422}:
                raise HTTPException(status_code=422, detail="Bank account details could not be verified.") from exc
            raise HTTPException(status_code=503, detail="Novac bank verification is temporarily unavailable.") from exc
        except NovacError as exc:
            raise HTTPException(status_code=503, detail="Novac bank verification is temporarily unavailable.") from exc
        account_name = result.get("data")
        if result.get("success") is not True or not isinstance(account_name, str) or not account_name.strip():
            raise HTTPException(status_code=422, detail="Bank account could not be verified.")

        banks = await self.list_banks()
        selected_bank = next((bank for bank in banks if bank.code == payload.bank_code), None)
        if selected_bank is None:
            raise HTTPException(status_code=422, detail="Bank code is not supported by Novac.")

        # Lock the existing user row so simultaneous first-time account updates
        # serialize even when the payout-account row does not yet exist.
        await self.session.scalar(select(User).where(User.id == runner.id).with_for_update())
        account = await self.session.scalar(
            select(RunnerPayoutAccount)
            .where(RunnerPayoutAccount.runner_id == runner.id)
            .with_for_update()
        )
        if account is None:
            account = RunnerPayoutAccount(
                runner_id=runner.id,
                bank_code=payload.bank_code,
                bank_name=selected_bank.name,
                account_number=payload.account_number,
                account_name=account_name.strip(),
            )
            self.session.add(account)
        else:
            account.bank_code = payload.bank_code
            account.bank_name = selected_bank.name
            account.account_number = payload.account_number
            account.account_name = account_name.strip()
        await self.session.commit()
        return RunnerPayoutAccountResponse(
            bank_code=account.bank_code,
            account_name=account.account_name,
            account_number_last4=account.account_number[-4:],
        )

    async def list_banks(self) -> list[BankResponse]:
        global _banks_cache
        now = time.monotonic()
        if _banks_cache is not None and now - _banks_cache[0] < _BANKS_CACHE_TTL_SECONDS:
            return _banks_cache[1]
        async with _banks_cache_lock:
            now = time.monotonic()
            if _banks_cache is not None and now - _banks_cache[0] < _BANKS_CACHE_TTL_SECONDS:
                return _banks_cache[1]
            try:
                result = await get_novac_client().get_banks("NG")
            except NovacError as exc:
                if _banks_cache is not None:
                    return _banks_cache[1]
                raise HTTPException(status_code=503, detail="Novac bank list is temporarily unavailable.") from exc
            data = result.get("data")
            if result.get("success") is not True or not isinstance(data, list):
                if _banks_cache is not None:
                    return _banks_cache[1]
                raise HTTPException(status_code=503, detail="Novac returned an invalid bank list.")
            banks = [
                BankResponse(code=str(item["bank_code"]), name=str(item["bank_name"]))
                for item in data
                if isinstance(item, dict) and item.get("bank_code") and item.get("bank_name")
            ]
            _banks_cache = (time.monotonic(), banks)
            return banks

    async def verify_payout(self, task_id: UUID, poster: User) -> TaskPayoutResponse:
        task = await self._task_for_read(task_id)
        self._require_poster(task, poster)
        assert task is not None
        payout = await self.session.scalar(
            select(TaskPayout)
            .where(TaskPayout.task_id == task_id)
            .order_by(TaskPayout.created_at.desc())
            .limit(1)
        )
        if payout is None:
            raise HTTPException(status_code=404, detail="Payout not found.")
        if payout.status in {PayoutStatus.SUCCESSFUL, PayoutStatus.FAILED}:
            return self._payout_response(payout)
        await self.session.commit()
        try:
            result = await get_novac_client().get_transfer(payout.reference)
        except NovacError as exc:
            raise HTTPException(status_code=503, detail="Novac payout verification is temporarily unavailable.") from exc
        data = result.get("data")
        data = data if isinstance(data, dict) else {}
        if result.get("success") is not True or data.get("reference") != payout.reference:
            raise HTTPException(status_code=409, detail="Novac has not verified this payout.")
        state = str(data.get("status", "")).lower()
        if state not in {"successful", "failed", "pending"}:
            raise HTTPException(status_code=409, detail="Novac returned an unknown payout status.")
        task = await self._task_for_update(task_id)
        payout = await self._payout_for_update(task_id, payout.reference)
        assert task is not None and payout is not None
        if payout.status in {PayoutStatus.SUCCESSFUL, PayoutStatus.FAILED}:
            return self._payout_response(payout)
        self._verify_payout_amount(data.get("amount"), payout.amount_kobo)
        if str(data.get("currency", "")).upper() != "NGN":
            raise HTTPException(status_code=409, detail="Payout currency does not match NGN.")
        if state == "successful":
            if task.status != TaskStatus.SUBMITTED:
                raise HTTPException(status_code=409, detail="This errand is no longer eligible for payout completion.")
            self._finalize_payout(task, payout)
            await self.session.commit()
        elif state == "failed":
            payout.status = PayoutStatus.FAILED
            payout.provider_message = str(data.get("providerResponseMessage") or result.get("message") or "Transfer failed.")
            await self.session.commit()
        return self._payout_response(payout)

    async def _task_for_update(self, task_id: UUID) -> Task | None:
        return await self.session.scalar(
            select(Task)
            .options(selectinload(Task.poster), selectinload(Task.runner))
            .where(Task.id == task_id)
            .with_for_update()
        )

    async def _task_for_read(self, task_id: UUID) -> Task | None:
        return await self.session.scalar(
            select(Task)
            .options(selectinload(Task.poster), selectinload(Task.runner))
            .where(Task.id == task_id)
        )

    async def _payment_for_update(self, task_id: UUID, reference: str) -> TaskPayment | None:
        return await self.session.scalar(
            select(TaskPayment)
            .where(TaskPayment.task_id == task_id, TaskPayment.transaction_reference == reference)
            .with_for_update()
        )

    async def _payout_for_update(self, task_id: UUID, reference: str) -> TaskPayout | None:
        return await self.session.scalar(
            select(TaskPayout)
            .where(TaskPayout.task_id == task_id, TaskPayout.reference == reference)
            .with_for_update()
        )

    @staticmethod
    def _require_poster(task: Task | None, poster: User) -> None:
        if task is None:
            raise HTTPException(status_code=404, detail="Errand not found.")
        if task.poster_id != poster.id:
            raise HTTPException(status_code=403, detail="Only the requester can manage this payment.")

    @staticmethod
    def _verify_payment_amount(provider_amount: object, amount_kobo: int) -> None:
        if provider_amount is None:
            raise HTTPException(status_code=409, detail="Novac did not return the verified amount.")
        try:
            actual = Decimal(str(provider_amount))
        except (InvalidOperation, ValueError) as exc:
            raise HTTPException(status_code=409, detail="Novac returned an invalid payment amount.") from exc
        expected = Decimal(amount_kobo) / Decimal(100)
        if actual != expected:
            raise HTTPException(status_code=409, detail="Verified payment amount does not match this errand.")

    @staticmethod
    def _verify_payout_amount(provider_amount: object, amount_kobo: int) -> None:
        PaymentService._verify_payment_amount(provider_amount, amount_kobo)

    def _record_payment_hold(self, task: Task, payment: TaskPayment) -> None:
        reference = f"PAY-{payment.transaction_reference}"
        transaction = LedgerTransaction(
            task_id=task.id,
            reference=reference,
            transaction_type="PAYMENT_HOLD",
        )
        transaction.entries = [
            LedgerEntry(account="NOVAC_CLEARING", direction=LedgerDirection.DEBIT, amount_kobo=payment.amount_kobo),
            LedgerEntry(account="TASK_HOLD", direction=LedgerDirection.CREDIT, amount_kobo=payment.amount_kobo),
        ]
        self.session.add(transaction)

    def _finalize_payout(self, task: Task, payout: TaskPayout) -> None:
        if payout.status == PayoutStatus.SUCCESSFUL:
            return
        fee_kobo = task.fee_kobo
        tx = LedgerTransaction(
            task_id=task.id,
            reference=f"OUT-{payout.reference}",
            transaction_type="RUNNER_PAYOUT",
        )
        tx.entries = [
            LedgerEntry(account="TASK_HOLD", direction=LedgerDirection.DEBIT, amount_kobo=task.price_kobo),
            LedgerEntry(account="NOVAC_CLEARING", direction=LedgerDirection.CREDIT, amount_kobo=payout.amount_kobo),
        ]
        if fee_kobo:
            tx.entries.append(
                LedgerEntry(account="RUNR_REVENUE", direction=LedgerDirection.CREDIT, amount_kobo=fee_kobo)
            )
        self.session.add(tx)
        payout.status = PayoutStatus.SUCCESSFUL
        payout.provider_message = "Payout confirmed by Novac."
        task.status = TaskStatus.COMPLETED
        task.completed_at = datetime.now(timezone.utc)

    @staticmethod
    def _payment_response(payment: TaskPayment) -> StartTaskPaymentResponse:
        return StartTaskPaymentResponse(
            transaction_reference=payment.transaction_reference,
            amount_kobo=payment.amount_kobo,
            status=payment.status,
            checkout_url=payment.checkout_url,
        )

    @staticmethod
    def _verified_response(
        task: Task, payment: TaskPayment, ledger_status: str | None
    ) -> VerifyTaskPaymentResponse:
        return VerifyTaskPaymentResponse(
            task_id=task.id,
            transaction_reference=payment.transaction_reference,
            payment_status=payment.status,
            task_status=task.status,
            ledger_status=ledger_status,
        )

    @staticmethod
    def _payout_response(payout: TaskPayout) -> TaskPayoutResponse:
        return TaskPayoutResponse(
            task_id=payout.task_id,
            payout_reference=payout.reference,
            amount_kobo=payout.amount_kobo,
            status=payout.status,
            message=payout.provider_message,
        )
