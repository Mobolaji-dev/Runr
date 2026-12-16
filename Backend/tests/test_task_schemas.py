from datetime import datetime, timedelta, timezone

import pytest
from pydantic import ValidationError

from app.models.task import TaskCategory
from app.schemas.tasks import CreateTaskRequest


def valid_payload(**overrides: object) -> dict[str, object]:
    payload: dict[str, object] = {
        "title": "Pick up a printout",
        "description": "Collect the document from the print shop and bring it to me.",
        "category": TaskCategory.PRINTING,
        "price_kobo": 200_000,
        "meeting_point": "Main library entrance",
        "deadline": datetime.now(timezone.utc) + timedelta(hours=2),
        "accepted_rules": True,
    }
    return payload | overrides


def test_create_task_normalizes_text_and_requires_accepted_rules() -> None:
    payload = CreateTaskRequest.model_validate(
        valid_payload(title="  Pick up a printout  ", meeting_point=" Main library ")
    )

    assert payload.title == "Pick up a printout"
    assert payload.meeting_point == "Main library"

    with pytest.raises(ValidationError, match="accept the errand rules"):
        CreateTaskRequest.model_validate(valid_payload(accepted_rules=False))


def test_create_task_requires_timezone_and_valid_deadline() -> None:
    with pytest.raises(ValidationError, match="timezone"):
        CreateTaskRequest.model_validate(valid_payload(deadline=datetime.now()))

    with pytest.raises(ValidationError, match="between one hour and seven days"):
        CreateTaskRequest.model_validate(valid_payload(deadline=datetime.now(timezone.utc) + timedelta(minutes=20)))


def test_create_task_rejects_blank_required_text() -> None:
    with pytest.raises(ValidationError, match="cannot be blank"):
        CreateTaskRequest.model_validate(valid_payload(title="   "))
