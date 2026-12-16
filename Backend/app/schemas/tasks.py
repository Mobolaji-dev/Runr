from datetime import datetime, timedelta, timezone
from enum import StrEnum
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from app.models.task import OfferStatus, OfferType, TaskCategory, TaskStatus


class CreateTaskRequest(BaseModel):
    title: str = Field(min_length=3, max_length=80)
    description: str = Field(min_length=10, max_length=500)
    category: TaskCategory
    price_kobo: int = Field(gt=0)
    meeting_point: str = Field(min_length=3, max_length=120)
    deadline: datetime
    accepted_rules: bool

    @field_validator("title", "description", "meeting_point")
    @classmethod
    def trim_text(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("This field cannot be blank")
        return value

    @field_validator("deadline")
    @classmethod
    def require_timezone(cls, value: datetime) -> datetime:
        if value.tzinfo is None or value.utcoffset() is None:
            raise ValueError("Deadline must include a timezone")
        return value.astimezone(timezone.utc)

    @model_validator(mode="after")
    def validate_rules_and_deadline(self) -> "CreateTaskRequest":
        if self.accepted_rules is not True:
            raise ValueError("You must accept the errand rules")
        now = datetime.now(timezone.utc)
        if not now + timedelta(hours=1) <= self.deadline <= now + timedelta(days=7):
            raise ValueError("Deadline must be between one hour and seven days from now")
        return self


class UserPublicResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    full_name: str
    is_verified_student: bool = False


class TaskCardResponse(BaseModel):
    id: UUID
    title: str
    category: TaskCategory
    price_kobo: int
    meeting_point: str
    deadline: datetime
    status: TaskStatus
    poster: UserPublicResponse
    created_at: datetime


class TaskPaymentSummary(BaseModel):
    transaction_reference: str
    amount_kobo: int
    status: str
    checkout_url: str | None = None


class TaskPayoutSummary(BaseModel):
    payout_reference: str
    amount_kobo: int
    status: str


class TaskResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    title: str
    description: str
    category: TaskCategory
    price_kobo: int
    fee_kobo: int
    runner_receives_kobo: int
    meeting_point: str
    deadline: datetime
    status: TaskStatus
    created_at: datetime
    poster: UserPublicResponse
    runner: UserPublicResponse | None = None
    your_role: "TaskRole"
    allowed_actions: list[str]
    counterparty_phone: str | None = None
    accepted_at: datetime | None = None
    submitted_at: datetime | None = None
    completed_at: datetime | None = None
    auto_release_at: datetime | None = None
    payout_status: str | None = None
    payment: TaskPaymentSummary | None = None
    payout: TaskPayoutSummary | None = None


class TaskRole(StrEnum):
    POSTER = "POSTER"
    RUNNER = "RUNNER"
    VIEWER = "VIEWER"


class TaskPageResponse(BaseModel):
    items: list[TaskCardResponse]
    next_cursor: str | None


class CreateTaskResponse(BaseModel):
    task: TaskResponse
    payment: None = None


class StartTaskPaymentResponse(BaseModel):
    transaction_reference: str
    amount_kobo: int
    status: str
    checkout_url: str


class VerifyTaskPaymentRequest(BaseModel):
    transaction_reference: str = Field(min_length=16, max_length=50)


class VerifyTaskPaymentResponse(BaseModel):
    task_id: UUID
    transaction_reference: str
    payment_status: str
    task_status: TaskStatus
    ledger_status: str | None = None


class SetRunnerPayoutAccountRequest(BaseModel):
    bank_code: str = Field(min_length=1, max_length=20)
    account_number: str = Field(pattern=r"^\d{10}$")

    @field_validator("bank_code", "account_number", mode="before")
    @classmethod
    def trim_bank_fields(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("This field cannot be blank")
        return value


class RunnerPayoutAccountResponse(BaseModel):
    bank_code: str
    account_name: str
    account_number_last4: str


class BankResponse(BaseModel):
    code: str
    name: str


class TaskPayoutResponse(BaseModel):
    task_id: UUID
    payout_reference: str
    amount_kobo: int
    status: str
    message: str | None = None


class OfferResponse(BaseModel):
    id: UUID
    task_id: UUID
    amount_kobo: int
    offer_type: OfferType
    status: OfferStatus
    runner: UserPublicResponse
    created_at: datetime


class OfferPageResponse(BaseModel):
    items: list[OfferResponse]
    next_cursor: str | None
