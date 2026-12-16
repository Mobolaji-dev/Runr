from datetime import datetime
from enum import StrEnum
from uuid import UUID, uuid4

from sqlalchemy import CheckConstraint, DateTime, Enum, ForeignKey, Index, Integer, String, Text, UniqueConstraint, func, text
from sqlalchemy.dialects.postgresql import UUID as PostgreSQLUUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class TaskCategory(StrEnum):
    PICKUP_DELIVERY = "PICKUP_DELIVERY"
    PRINTING = "PRINTING"
    SHOPPING = "SHOPPING"
    QUEUEING = "QUEUEING"
    OTHER = "OTHER"


class TaskStatus(StrEnum):
    PENDING_PAYMENT = "PENDING_PAYMENT"
    OPEN = "OPEN"
    ACCEPTED = "ACCEPTED"
    SUBMITTED = "SUBMITTED"
    COMPLETED = "COMPLETED"
    CANCELLED = "CANCELLED"
    DISPUTED = "DISPUTED"
    REFUNDED = "REFUNDED"
    EXPIRED = "EXPIRED"


class OfferStatus(StrEnum):
    PENDING = "PENDING"
    DECLINED = "DECLINED"
    SELECTED = "SELECTED"
    NOT_SELECTED = "NOT_SELECTED"


class OfferType(StrEnum):
    ACCEPTANCE = "ACCEPTANCE"


class PaymentStatus(StrEnum):
    PENDING = "PENDING"
    SUCCESSFUL = "SUCCESSFUL"
    FAILED = "FAILED"


class PayoutStatus(StrEnum):
    PENDING = "PENDING"
    PROCESSING = "PROCESSING"
    SUCCESSFUL = "SUCCESSFUL"
    FAILED = "FAILED"


class LedgerDirection(StrEnum):
    DEBIT = "DEBIT"
    CREDIT = "CREDIT"


class Task(Base):
    __tablename__ = "tasks"

    id: Mapped[UUID] = mapped_column(PostgreSQLUUID(as_uuid=True), primary_key=True, default=uuid4)
    poster_id: Mapped[UUID] = mapped_column(PostgreSQLUUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True)
    runner_id: Mapped[UUID | None] = mapped_column(PostgreSQLUUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    title: Mapped[str] = mapped_column(String(80), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    category: Mapped[TaskCategory] = mapped_column(Enum(TaskCategory, name="task_category"), nullable=False)
    price_kobo: Mapped[int] = mapped_column(Integer, nullable=False)
    fee_kobo: Mapped[int] = mapped_column(Integer, nullable=False)
    meeting_point: Mapped[str] = mapped_column(String(120), nullable=False)
    deadline: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    status: Mapped[TaskStatus] = mapped_column(
        Enum(TaskStatus, name="task_status"), nullable=False, default=TaskStatus.PENDING_PAYMENT
    )
    accepted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    submitted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    auto_release_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, server_default=func.now())

    poster: Mapped["User"] = relationship(foreign_keys=[poster_id])
    runner: Mapped["User | None"] = relationship(foreign_keys=[runner_id])

    @property
    def runner_receives_kobo(self) -> int:
        return self.price_kobo - self.fee_kobo


class TaskOffer(Base):
    __tablename__ = "task_offers"
    __table_args__ = (UniqueConstraint("task_id", "runner_id", name="uq_task_offers_task_runner"),)

    id: Mapped[UUID] = mapped_column(PostgreSQLUUID(as_uuid=True), primary_key=True, default=uuid4)
    task_id: Mapped[UUID] = mapped_column(PostgreSQLUUID(as_uuid=True), ForeignKey("tasks.id"), nullable=False, index=True)
    runner_id: Mapped[UUID] = mapped_column(PostgreSQLUUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True)
    amount_kobo: Mapped[int] = mapped_column(Integer, nullable=False)
    offer_type: Mapped[OfferType] = mapped_column(Enum(OfferType, name="task_offer_type"), nullable=False)
    status: Mapped[OfferStatus] = mapped_column(
        Enum(OfferStatus, name="task_offer_status"), nullable=False, default=OfferStatus.PENDING
    )
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, server_default=func.now())

    runner: Mapped["User"] = relationship()


class TaskPayment(Base):
    __tablename__ = "task_payments"
    __table_args__ = (
        UniqueConstraint("transaction_reference", name="uq_task_payments_reference"),
        CheckConstraint("amount_kobo > 0", name="ck_task_payments_positive_amount"),
        Index(
            "uq_task_payments_active_task",
            "task_id",
            unique=True,
            postgresql_where=text("status IN ('PENDING', 'SUCCESSFUL')"),
        ),
    )

    id: Mapped[UUID] = mapped_column(PostgreSQLUUID(as_uuid=True), primary_key=True, default=uuid4)
    task_id: Mapped[UUID] = mapped_column(PostgreSQLUUID(as_uuid=True), ForeignKey("tasks.id"), nullable=False, index=True)
    transaction_reference: Mapped[str] = mapped_column(String(50), nullable=False)
    amount_kobo: Mapped[int] = mapped_column(Integer, nullable=False)
    status: Mapped[PaymentStatus] = mapped_column(
        Enum(PaymentStatus, name="task_payment_status"), nullable=False, default=PaymentStatus.PENDING
    )
    checkout_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    checkout_started_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    paid_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, server_default=func.now())


class LedgerTransaction(Base):
    __tablename__ = "ledger_transactions"
    __table_args__ = (UniqueConstraint("reference", name="uq_ledger_transactions_reference"),)

    id: Mapped[UUID] = mapped_column(PostgreSQLUUID(as_uuid=True), primary_key=True, default=uuid4)
    task_id: Mapped[UUID] = mapped_column(PostgreSQLUUID(as_uuid=True), ForeignKey("tasks.id"), nullable=False, index=True)
    reference: Mapped[str] = mapped_column(String(50), nullable=False)
    transaction_type: Mapped[str] = mapped_column(String(32), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, server_default=func.now())
    entries: Mapped[list["LedgerEntry"]] = relationship(back_populates="transaction", cascade="all, delete-orphan")


class LedgerEntry(Base):
    __tablename__ = "ledger_entries"
    __table_args__ = (CheckConstraint("amount_kobo > 0", name="ck_ledger_entries_positive_amount"),)

    id: Mapped[UUID] = mapped_column(PostgreSQLUUID(as_uuid=True), primary_key=True, default=uuid4)
    transaction_id: Mapped[UUID] = mapped_column(
        PostgreSQLUUID(as_uuid=True), ForeignKey("ledger_transactions.id"), nullable=False, index=True
    )
    account: Mapped[str] = mapped_column(String(32), nullable=False)
    direction: Mapped[LedgerDirection] = mapped_column(
        Enum(LedgerDirection, name="ledger_direction"), nullable=False
    )
    amount_kobo: Mapped[int] = mapped_column(Integer, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, server_default=func.now())
    transaction: Mapped[LedgerTransaction] = relationship(back_populates="entries")


class TaskPayout(Base):
    __tablename__ = "task_payouts"
    __table_args__ = (
        UniqueConstraint("reference", name="uq_task_payouts_reference"),
        CheckConstraint("amount_kobo > 0", name="ck_task_payouts_positive_amount"),
        Index(
            "uq_task_payouts_active_task",
            "task_id",
            unique=True,
            postgresql_where=text("status IN ('PENDING', 'PROCESSING', 'SUCCESSFUL')"),
        ),
    )

    id: Mapped[UUID] = mapped_column(PostgreSQLUUID(as_uuid=True), primary_key=True, default=uuid4)
    task_id: Mapped[UUID] = mapped_column(PostgreSQLUUID(as_uuid=True), ForeignKey("tasks.id"), nullable=False, index=True)
    runner_id: Mapped[UUID] = mapped_column(PostgreSQLUUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    reference: Mapped[str] = mapped_column(String(50), nullable=False)
    amount_kobo: Mapped[int] = mapped_column(Integer, nullable=False)
    attempt_count: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    bank_code: Mapped[str] = mapped_column(String(20), nullable=False)
    bank_name: Mapped[str] = mapped_column(String(120), nullable=False)
    account_number: Mapped[str] = mapped_column(String(32), nullable=False)
    account_name: Mapped[str] = mapped_column(String(120), nullable=False)
    status: Mapped[PayoutStatus] = mapped_column(
        Enum(PayoutStatus, name="task_payout_status"), nullable=False, default=PayoutStatus.PENDING
    )
    provider_message: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, server_default=func.now())


class RunnerPayoutAccount(Base):
    __tablename__ = "runner_payout_accounts"

    runner_id: Mapped[UUID] = mapped_column(
        PostgreSQLUUID(as_uuid=True), ForeignKey("users.id"), primary_key=True
    )
    bank_code: Mapped[str] = mapped_column(String(20), nullable=False)
    bank_name: Mapped[str] = mapped_column(String(120), nullable=False)
    account_number: Mapped[str] = mapped_column(String(32), nullable=False)
    account_name: Mapped[str] = mapped_column(String(120), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now(), onupdate=func.now()
    )
