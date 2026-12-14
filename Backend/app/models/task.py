from datetime import datetime
from enum import StrEnum
from uuid import UUID, uuid4

from sqlalchemy import DateTime, Enum, ForeignKey, Integer, String, Text, UniqueConstraint, func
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
