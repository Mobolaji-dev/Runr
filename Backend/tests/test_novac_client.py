import json
from decimal import Decimal

import httpx
import pytest

from app.providers.novac.client import NovacClient, NovacRejected


@pytest.mark.asyncio
async def test_checkout_uses_ngn_amount_and_returns_provider_redirect() -> None:
    captured: dict[str, object] = {}

    def respond(request: httpx.Request) -> httpx.Response:
        captured["url"] = str(request.url)
        captured["auth"] = request.headers.get("Authorization")
        captured["payload"] = json.loads(request.content)
        return httpx.Response(
            200,
            json={"status": True, "data": {"paymentRedirectUrl": "https://pay.example/checkout"}},
        )

    client = NovacClient(
        base_url="https://api.novacpayment.com/api/v1/",
        api_key="test-public",
        transport=httpx.MockTransport(respond),
        authorization_scheme="",
    )
    checkout_url = await client.initiate_checkout(
        reference="RUNR12345678901234567890123456789012",
        amount_kobo=20_000,
        redirect_url="https://runr.example/payment-return",
        email="ada@example.com",
        full_name="Ada Okafor",
        phone="+2348012345678",
        task_id="12345678-1234-1234-1234-123456789012",
    )

    payload = captured["payload"]
    assert checkout_url == "https://pay.example/checkout"
    assert captured["url"] == "https://api.novacpayment.com/api/v1/initiate"
    assert captured["auth"] == "test-public"
    assert payload["transactionReference"].startswith("RUNR")
    assert payload["amount"] == float(Decimal("200"))
    assert payload["currency"] == "NGN"
    assert payload["checkoutCustomerData"]["email"] == "ada@example.com"
    assert json.loads(payload["metaData"]) == {"task_id": "12345678-1234-1234-1234-123456789012"}


@pytest.mark.asyncio
async def test_verify_transaction_uses_checkout_verify_path() -> None:
    captured: dict[str, object] = {}

    def respond(request: httpx.Request) -> httpx.Response:
        captured["method"] = request.method
        captured["path"] = request.url.path
        return httpx.Response(
            200,
            json={
                "status": True,
                "data": {"status": "successful", "transactionReference": "RUNRref1234567890"},
            },
        )

    client = NovacClient(
        base_url="https://api.novacpayment.com/api/v1",
        api_key="test-secret",
        transport=httpx.MockTransport(respond),
    )
    response = await client.verify_transaction("RUNRref1234567890")

    assert captured == {"method": "GET", "path": "/api/v1/checkout/RUNRref1234567890/verify"}
    assert response["data"]["status"] == "successful"


@pytest.mark.asyncio
async def test_payout_and_bank_calls_accept_novac_documented_response_envelopes() -> None:
    seen: list[str] = []
    authorization_headers: list[str | None] = []

    def respond(request: httpx.Request) -> httpx.Response:
        seen.append(request.url.path)
        authorization_headers.append(request.headers.get("Authorization"))
        if request.url.path.endswith("/banks/NG"):
            return httpx.Response(200, json={"success": True, "data": [{"bank_code": "044", "bank_name": "Access Bank"}]})
        if request.url.path.endswith("/account/verify"):
            return httpx.Response(200, json={"success": True, "data": "Tobi Adebayo"})
        if request.method == "POST":
            return httpx.Response(200, json={
                "success": True,
                "data": {"reference": "RNP0123456789abcdef0123456789abcdef", "status": "pending", "amount": 180, "currency": "NGN"},
            })
        return httpx.Response(200, json={
            "success": True,
            "data": {"reference": "RNP0123456789abcdef0123456789abcdef", "status": "successful", "amount": 180, "currency": "NGN"},
        })

    client = NovacClient(
        base_url="https://api.novacpayment.com/api/v1",
        api_key="test-secret",
        transport=httpx.MockTransport(respond),
    )
    banks = await client.get_banks("NG")
    account = await client.verify_bank_account(bank_code="044", account_number="0123456789")
    transfer = await client.initiate_transfer(
        reference="RNP0123456789abcdef0123456789abcdef",
        amount_kobo=18_000,
        bank_code="044",
        account_number="0123456789",
        account_name="Tobi Adebayo",
        bank_name="Access Bank",
        task_id="task-123",
    )
    verified = await client.get_transfer("RNP0123456789abcdef0123456789abcdef")

    assert banks["data"][0]["bank_code"] == "044"
    assert account == {"success": True, "data": "Tobi Adebayo"}
    assert transfer["data"]["reference"] == "RNP0123456789abcdef0123456789abcdef"
    assert verified["data"]["status"] == "successful"
    assert seen == ["/api/v1/banks/NG", "/api/v1/banks/account/verify", "/api/v1/transfers", "/api/v1/transfers/RNP0123456789abcdef0123456789abcdef"]
    assert authorization_headers == ["Bearer test-secret"] * 4


@pytest.mark.asyncio
async def test_provider_4xx_is_distinguished_from_unknown_network_failure() -> None:
    client = NovacClient(
        base_url="https://api.novacpayment.com/api/v1",
        api_key="test-secret",
        transport=httpx.MockTransport(lambda _request: httpx.Response(422, json={"message": "invalid account"})),
    )

    with pytest.raises(NovacRejected) as error:
        await client.verify_bank_account(bank_code="044", account_number="0123456789")

    assert error.value.status_code == 422
