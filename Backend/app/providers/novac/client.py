import json
from decimal import Decimal
from typing import Any

import httpx


class NovacError(RuntimeError):
    pass


class NovacRejected(NovacError):
    """A request Novac definitively rejected with an HTTP 4xx response."""

    def __init__(self, status_code: int) -> None:
        super().__init__(f"Novac rejected the request ({status_code}).")
        self.status_code = status_code


class NovacClient:
    def __init__(
        self,
        *,
        base_url: str,
        api_key: str,
        transport: httpx.AsyncBaseTransport | None = None,
        authorization_scheme: str = "Bearer",
    ) -> None:
        self.base_url = base_url.rstrip("/")
        self.api_key = api_key
        self.transport = transport
        self.authorization_scheme = authorization_scheme

    async def _request(self, method: str, path: str, *, json: dict[str, Any] | None = None) -> dict[str, Any]:
        if not self.api_key:
            raise NovacError("Novac API key is not configured.")
        try:
            async with httpx.AsyncClient(
                base_url=self.base_url,
                timeout=20,
                transport=self.transport,
                headers={
                    "Authorization": f"{self.authorization_scheme} {self.api_key}".strip(),
                    "Accept": "application/json",
                },
            ) as client:
                response = await client.request(method, path, json=json)
                if 400 <= response.status_code < 500:
                    raise NovacRejected(response.status_code)
                response.raise_for_status()
                body = response.json()
        except NovacRejected:
            raise
        except (httpx.HTTPError, ValueError) as exc:
            raise NovacError("Novac could not complete the request.") from exc
        if not isinstance(body, dict):
            raise NovacError("Novac returned an invalid response.")
        return body

    async def initiate_checkout(
        self,
        *,
        reference: str,
        amount_kobo: int,
        redirect_url: str,
        email: str,
        full_name: str,
        phone: str,
        task_id: str,
    ) -> str:
        names = full_name.split(maxsplit=1) or [email.split("@", maxsplit=1)[0] or "Runr"]
        body = await self._request(
            "POST",
            "/initiate",
            json={
                "transactionReference": reference,
                "amount": float(Decimal(amount_kobo) / Decimal(100)),
                "currency": "NGN",
                "metaData": json.dumps({"task_id": task_id}),
                "redirectUrl": redirect_url,
                "allowedPaymentOptions": "CARD,PWBT,USSD",
                "checkoutCustomerData": {
                    "email": email,
                    "firstName": names[0],
                    "lastName": names[1] if len(names) > 1 else names[0],
                    "phoneNumber": phone,
                },
                "checkoutCustomizationData": {
                    "paymentDescription": "Runr errand payment",
                    "checkoutModalTitle": "Pay for your errand",
                },
            },
        )
        data = body.get("data")
        checkout_url = data.get("paymentRedirectUrl") if isinstance(data, dict) else None
        if body.get("status") is not True or not isinstance(checkout_url, str) or not checkout_url:
            raise NovacError(str(body.get("message") or "Novac did not return a checkout URL."))
        return checkout_url

    async def verify_transaction(self, reference: str) -> dict[str, Any]:
        return await self._request("GET", f"/checkout/{reference}/verify")

    async def verify_bank_account(self, *, bank_code: str, account_number: str) -> dict[str, Any]:
        return await self._request(
            "POST",
            "/banks/account/verify",
            json={"bank_code": bank_code, "account_number": account_number, "currency": "NGN"},
        )

    async def get_banks(self, country_code: str = "NG") -> dict[str, Any]:
        return await self._request("GET", f"/banks/{country_code}")

    async def initiate_transfer(
        self,
        *,
        reference: str,
        amount_kobo: int,
        bank_code: str,
        account_number: str,
        account_name: str,
        bank_name: str,
        task_id: str,
    ) -> dict[str, Any]:
        return await self._request(
            "POST",
            "/transfers",
            json={
                "currency": "NGN",
                "amount": float(Decimal(amount_kobo) / Decimal(100)),
                "bankCode": bank_code,
                "accountNumber": account_number,
                "narration": f"Runr errand {task_id}",
                "reference": reference,
                "bankName": bank_name,
                "accountName": account_name,
                "metaData": json.dumps({"task_id": task_id}),
            },
        )

    async def get_transfer(self, reference: str) -> dict[str, Any]:
        return await self._request("GET", f"/transfers/{reference}")
