from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.providers.supabase_auth import SupabaseAuthProvider
from app.repositories.user_repository import UserRepository
from app.schemas.auth import LoginRequest, SignupRequest


class AuthService:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session
        self.users = UserRepository(session)
        self.auth_provider = SupabaseAuthProvider()

    async def signup(self, payload: SignupRequest) -> tuple[str, User]:
        if await self.users.get_by_phone(payload.phone):
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="An account with this phone number already exists.")

        auth_response = await self.auth_provider.signup(
            payload.email,
            payload.password,
            payload.full_name,
            payload.phone,
        )
        token = auth_response["access_token"]
        auth_user = auth_response["user"]
        try:
            user_id = UUID(auth_user["id"])
        except (ValueError, KeyError) as exc:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Authentication service returned an invalid user identifier.",
            ) from exc
        user = User(
            id=user_id,
            full_name=payload.full_name,
            email=auth_user.get("email", payload.email),
            phone=payload.phone,
        )
        try:
            await self.users.add(user)
            await self.session.commit()
        except IntegrityError as exc:
            await self.session.rollback()
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="An account with this email or phone number already exists.",
            ) from exc
        return token, user

    async def login(self, payload: LoginRequest) -> tuple[str, User]:
        auth_response = await self.auth_provider.login(payload.email, payload.password)
        auth_user = auth_response["user"]
        try:
            user_id = UUID(auth_user["id"])
        except (ValueError, KeyError) as exc:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Authentication service returned an invalid user identifier.",
            ) from exc
        user = await self.users.get_by_id(user_id)
        if user is None:
            metadata = auth_user.get("user_metadata") or {}
            phone = metadata.get("phone")
            full_name = metadata.get("full_name")
            if not phone or not full_name:
                raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Your Runr profile is incomplete.")
            user = User(
                id=user_id,
                full_name=full_name,
                email=auth_user.get("email", payload.email),
                phone=phone,
            )
            self.session.add(user)
            await self.session.commit()
        if not user.is_active:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Email or password is incorrect.")
        return auth_response["access_token"], user

    async def get_user(self, user_id: UUID) -> User:
        user = await self.users.get_by_id(user_id)
        if user is None or not user.is_active:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Your session is no longer valid.")
        return user
