import pytest
from pydantic import ValidationError

from app.schemas.auth import SignupRequest


def test_signup_requires_phone_number() -> None:
    with pytest.raises(ValidationError):
        SignupRequest(
            full_name="Ada Lovelace",
            email="ada@example.com",
            password="a-strong-password1",
        )


def test_signup_normalizes_email_phone_and_name() -> None:
    request = SignupRequest(
        full_name="  Ada   Lovelace ",
        email="ADA@Example.com",
        phone="+234 801-234-5678",
        password="a-strong-password1",
    )

    assert request.full_name == "Ada Lovelace"
    assert request.email == "ada@example.com"
    assert request.phone == "+2348012345678"


def test_signup_rejects_email_with_invalid_format() -> None:
    with pytest.raises(ValidationError):
        SignupRequest(
            full_name="Ada Lovelace",
            email="not-an-email",
            phone="08012345678",
            password="strongpass1",
        )


def test_signup_requires_a_letter_and_a_number_in_password() -> None:
    with pytest.raises(ValidationError):
        SignupRequest(
            full_name="Ada Lovelace",
            email="ada@example.com",
            phone="08012345678",
            password="onlyletters",
        )
