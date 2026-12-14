from typing import Any

import httpx
from fastapi import HTTPException, status

from app.core.config import get_settings


class SupabaseAuthProvider:
    """Small async wrapper around Supabase Auth's HTTP API."""

    def __init__(self) -> None:
        settings = get_settings()
        if not settings.supabase_url or not settings.supabase_publishable_key:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Authentication is not configured.",
            )
        self.base_url = f"{settings.supabase_url.rstrip('/')}/auth/v1"
        self.api_key = settings.supabase_publishable_key

    async def signup(self, email: str, password: str, full_name: str, phone: str) -> dict[str, Any]:
        response = await self._request(
            "POST",
            "/signup",
            json={
                "email": email,
                "password": password,
                "data": {"full_name": full_name, "phone": phone},
            },
            expected_errors={"already registered": (status.HTTP_409_CONFLICT, "An account with this email already exists.")},
        )
        if not response.get("access_token") or not response.get("user"):
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Signup did not return a session. Turn off Supabase email confirmation for the hackathon flow.",
            )
        return response

    async def login(self, email: str, password: str) -> dict[str, Any]:
        return await self._request(
            "POST",
            "/token?grant_type=password",
            json={"email": email, "password": password},
            expected_errors={
                "invalid login credentials": (status.HTTP_401_UNAUTHORIZED, "Email or password is incorrect."),
                "email not confirmed": (status.HTTP_401_UNAUTHORIZED, "Email or password is incorrect."),
            },
        )

    async def get_user(self, access_token: str) -> dict[str, Any]:
        response = await self._request(
            "GET",
            "/user",
            access_token=access_token,
            expected_errors={
                "invalid jwt": (status.HTTP_401_UNAUTHORIZED, "Your session is invalid or expired."),
                "jwt expired": (status.HTTP_401_UNAUTHORIZED, "Your session is invalid or expired."),
            },
        )
        return response.get("user", response)

    async def _request(
        self,
        method: str,
        path: str,
        *,
        json: dict[str, Any] | None = None,
        access_token: str | None = None,
        expected_errors: dict[str, tuple[int, str]],
    ) -> dict[str, Any]:
        headers = {"apikey": self.api_key}
        if access_token:
            headers["Authorization"] = f"Bearer {access_token}"
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.request(
                    method,
                    f"{self.base_url}{path}",
                    headers=headers,
                    json=json,
                )
        except httpx.HTTPError as exc:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Authentication service is temporarily unavailable.",
            ) from exc

        if response.is_error:
            try:
                payload = response.json()
            except ValueError:
                payload = {}
            message = str(payload.get("msg") or payload.get("message") or payload.get("error_description") or "")
            normalized = message.lower()
            for marker, (http_status, public_message) in expected_errors.items():
                if marker in normalized:
                    raise HTTPException(status_code=http_status, detail=public_message)
            if response.status_code == status.HTTP_400_BAD_REQUEST and "password" in normalized:
                raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Password does not meet the requirements.")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Authentication request could not be completed.",
            )
        try:
            return response.json()
        except ValueError as exc:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Authentication service returned an invalid response.",
            ) from exc
