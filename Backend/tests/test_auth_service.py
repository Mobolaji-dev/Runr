from datetime import datetime, timezone
from uuid import UUID

import pytest

from app.models.user import User
from app.schemas.auth import SignupRequest
from app.services import auth_service
from app.services.auth_service import AuthService


USER_ID = UUID("12d7e627-77e8-47e7-a640-e327a29ee7e1")


class FakeSession:
    def __init__(self) -> None:
        self.committed = False
        self.rolled_back = False

    async def commit(self) -> None:
        self.committed = True

    async def rollback(self) -> None:
        self.rolled_back = True


class FakeUserRepository:
    def __init__(self, _session: FakeSession) -> None:
        self.user = None

    async def get_by_phone(self, _phone: str) -> None:
        return None

    async def add(self, user: User) -> User:
        user.is_active = True
        user.created_at = datetime.now(timezone.utc)
        self.user = user
        return user


class FakeSupabaseAuthProvider:
    def __init__(self) -> None:
        pass

    async def signup(self, email: str, _password: str, _full_name: str, _phone: str) -> dict:
        return {
            "access_token": "supabase-token",
            "user": {"id": str(USER_ID), "email": email},
        }


@pytest.mark.asyncio
async def test_signup_persists_profile_and_returns_supabase_token(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(auth_service, "UserRepository", FakeUserRepository)
    monkeypatch.setattr(auth_service, "SupabaseAuthProvider", FakeSupabaseAuthProvider)
    session = FakeSession()
    service = AuthService(session)

    token, user = await service.signup(
        SignupRequest(
            full_name="Ada Lovelace",
            email="ada@example.com",
            phone="+2348012345678",
            password="a-strong-password1",
        )
    )

    assert token == "supabase-token"
    assert user.id == USER_ID
    assert user.phone == "+2348012345678"
    assert not hasattr(user, "password_hash")
    assert session.committed is True
