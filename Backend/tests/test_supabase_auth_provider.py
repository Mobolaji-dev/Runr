from types import SimpleNamespace

import pytest
from fastapi import HTTPException

from app.providers import supabase_auth
from app.providers.supabase_auth import SupabaseAuthProvider


class FakeResponse:
    def __init__(self, payload: dict, status_code: int = 200) -> None:
        self.payload = payload
        self.status_code = status_code
        self.is_error = status_code >= 400

    def json(self) -> dict:
        return self.payload


class FakeAsyncClient:
    def __init__(self, response: FakeResponse, calls: list[dict]) -> None:
        self.response = response
        self.calls = calls

    async def __aenter__(self) -> "FakeAsyncClient":
        return self

    async def __aexit__(self, *_args: object) -> None:
        return None

    async def request(self, method: str, url: str, **kwargs: object) -> FakeResponse:
        self.calls.append({"method": method, "url": url, **kwargs})
        return self.response


def configure_provider(monkeypatch: pytest.MonkeyPatch, response: FakeResponse) -> list[dict]:
    calls: list[dict] = []
    monkeypatch.setattr(
        supabase_auth,
        "get_settings",
        lambda: SimpleNamespace(
            supabase_url="https://runr-test.supabase.co/",
            supabase_publishable_key="test-publishable-key",
        ),
    )
    monkeypatch.setattr(
        supabase_auth.httpx,
        "AsyncClient",
        lambda **_kwargs: FakeAsyncClient(response, calls),
    )
    return calls


@pytest.mark.asyncio
async def test_signup_sends_required_phone_as_user_metadata(monkeypatch: pytest.MonkeyPatch) -> None:
    response = FakeResponse(
        {
            "access_token": "supabase-access-token",
            "user": {"id": "12d7e627-77e8-47e7-a640-e327a29ee7e1"},
        }
    )
    calls = configure_provider(monkeypatch, response)

    result = await SupabaseAuthProvider().signup(
        "ada@example.com",
        "a-strong-password",
        "Ada Lovelace",
        "+2348012345678",
    )

    assert result["access_token"] == "supabase-access-token"
    assert calls[0]["method"] == "POST"
    assert calls[0]["url"] == "https://runr-test.supabase.co/auth/v1/signup"
    assert calls[0]["headers"]["apikey"] == "test-publishable-key"
    assert calls[0]["json"] == {
        "email": "ada@example.com",
        "password": "a-strong-password",
        "data": {"full_name": "Ada Lovelace", "phone": "+2348012345678"},
    }


@pytest.mark.asyncio
async def test_signup_requires_immediate_session_for_hackathon_flow(monkeypatch: pytest.MonkeyPatch) -> None:
    configure_provider(monkeypatch, FakeResponse({"user": {"id": "user-id"}}))

    with pytest.raises(HTTPException) as error:
        await SupabaseAuthProvider().signup("ada@example.com", "a-strong-password", "Ada", "08012345678")

    assert error.value.status_code == 503
    assert "Turn off Supabase email confirmation" in error.value.detail


@pytest.mark.asyncio
async def test_login_hides_supabase_credential_details(monkeypatch: pytest.MonkeyPatch) -> None:
    configure_provider(monkeypatch, FakeResponse({"msg": "Invalid login credentials"}, status_code=400))

    with pytest.raises(HTTPException) as error:
        await SupabaseAuthProvider().login("ada@example.com", "wrong-password")

    assert error.value.status_code == 401
    assert error.value.detail == "Email or password is incorrect."
