# Implemented payment contract

This document describes the Novac-backed payment and payout routes currently implemented in Runr. It complements [tasks-implemented.md](tasks-implemented.md).

## Payment flow

1. The poster creates a task with `POST /tasks`. It stays `PENDING_PAYMENT` and is not visible in the open feed.
2. The poster calls `POST /tasks/{task_id}/payment/checkout`. Runr saves a payment reference before calling Novac, then returns its URL and transaction reference. If the provider call times out, retry the same endpoint after the in-progress checkout lease expires (about 60 seconds) to resume the same reference. Concurrent callers receive `409` while that reference is being prepared; they do not submit duplicate initiate requests.
3. After Novac redirects the user back to `NOVAC_CHECKOUT_REDIRECT_URL`, the frontend calls `POST /tasks/{task_id}/payment/verify` with the returned reference. Runr asks Novac to verify the reference and checks its status, reference, NGN currency, and amount.
4. Only a verified successful payment changes the task to `OPEN`. Runr writes a balanced ledger journal with a credit to `TASK_HOLD` and a debit to `NOVAC_CLEARING`.

The ledger is an internal accounting record. It does not segregate funds or make Runr's Novac balance escrow. Funds remain subject to Novac's settlement and account terms.

When reloading `GET /tasks/{task_id}`, the poster's task response includes the latest payment summary (`transaction_reference`, `amount_kobo`, `status`, and `checkout_url`). The poster and assigned runner see the latest payout summary (`payout_reference`, `amount_kobo`, and `status`) plus `payout_status`. Other viewers do not receive payment or payout details.

## `POST /tasks/{task_id}/payment/checkout`

Requires the task poster's bearer token. No request body. The task must be in `PENDING_PAYMENT`. Repeating the request while a payment attempt is pending returns the existing attempt.

### Exact response — `200 OK`

```json
{
  "transaction_reference": "RUNR0123456789abcdef0123456789abcdef",
  "amount_kobo": 20000,
  "status": "PENDING",
  "checkout_url": "https://checkout.example/redirect"
}
```

The backend sends the price as decimal naira to Novac (`20000` kobo becomes `200` NGN), with `currency: "NGN"`. This follows the NGN currency convention; verify it with Novac test credentials before live use because its API reference describes `amount` as a number but does not clearly state the minor-unit convention.

## `POST /tasks/{task_id}/payment/verify`

Requires the task poster's bearer token. The reference must belong to a payment attempt for this task.

### Exact request

```json
{
  "transaction_reference": "RUNR0123456789abcdef0123456789abcdef"
}
```

### Successful verification — `200 OK`

```json
{
  "task_id": "6be8c7b0-b2a7-4d6a-a33c-bada726d85f8",
  "transaction_reference": "RUNR0123456789abcdef0123456789abcdef",
  "payment_status": "SUCCESSFUL",
  "task_status": "OPEN",
  "ledger_status": "HELD"
}
```

If Novac reports a pending transaction, the same shape is returned with `payment_status: "PENDING"`, `task_status: "PENDING_PAYMENT"`, and `ledger_status: null`. If the payment is already successful and the task has since been completed, `ledger_status` is `RELEASED`; otherwise a successful payment reports `HELD`. If Novac returns `status: false`, or the transaction status is `failed`, `cancelled`, or `abandoned`, the attempt becomes `FAILED`; the poster can then start a new checkout attempt. `transaction_reference` must be 16–50 characters.

## `POST /tasks/{task_id}/release`

Requires the poster's bearer token. The task must be `SUBMITTED` with an assigned runner. The assigned runner must first save a bank account using `PUT /me/payout-account`. Runr then initiates a Novac transfer for `runner_receives_kobo` to that verified account. If the Novac request times out, the payout stays pending; verify its status before attempting another release. The requester cannot choose or change the runner's payout destination.

### Request

No request body.

### Exact response — `200 OK`

```json
{
  "task_id": "6be8c7b0-b2a7-4d6a-a33c-bada726d85f8",
  "payout_reference": "RNP0123456789abcdef0123456789abcdef",
  "amount_kobo": 18000,
  "status": "PROCESSING",
  "message": "Transfer successfully logged and Processing"
}
```

The transfer reference is generated and retained by Runr. A newly logged transfer normally returns `PROCESSING`; Runr does not treat that as paid. If Novac returns an immediate success, Runr returns `SUCCESSFUL` and finalizes the ledger. A definitive provider rejection returns `FAILED`. An uncertain timeout returns HTTP 503 and leaves the reference pending; verify it before retrying. Repeating the release while a payout is pending, processing, or successful returns that existing payout. Novac may omit amount and currency from a non-final `pending` initiation acknowledgement; if present they are checked, while successful responses must include a matching amount.

`200 OK` may also return the same response fields with `status: "SUCCESSFUL"` or `status: "FAILED"`. An existing unresolved attempt may return `status: "PENDING"` and `message: null`.

## `PUT /me/payout-account`

Requires the runner's bearer token. The account is verified through Novac before it is saved. The endpoint replaces the signed-in runner's previous payout account. The account number is stored to support later transfers and is not returned in full.
`account_number` must contain exactly 10 digits, and `bank_code` must be one of the values returned by `GET /banks`.

### Exact request

```json
{
  "bank_code": "044",
  "account_number": "0123456789"
}
```

### Exact response — `200 OK`

```json
{
  "bank_code": "044",
  "account_name": "Tobi Adebayo",
  "account_number_last4": "6789"
}
```

## `POST /tasks/{task_id}/release/verify`

Requires the poster's bearer token. No request body. Runr fetches the latest payout from Novac by its stored reference. When Novac confirms `successful`, Runr writes a balanced payout journal, marks the payout successful, and moves the task to `COMPLETED`. A provider-confirmed failure leaves the task submitted and permits another payout attempt.

### Exact response — `200 OK`

```json
{
  "task_id": "6be8c7b0-b2a7-4d6a-a33c-bada726d85f8",
  "payout_reference": "RNP0123456789abcdef0123456789abcdef",
  "amount_kobo": 18000,
  "status": "SUCCESSFUL",
  "message": "Payout confirmed by Novac."
}
```

If Novac still reports `pending`, the status remains `PROCESSING`. The task is not marked completed until payout verification returns successful. Novac's verified reference, amount, and `NGN` currency must match the saved payout.

## `GET /banks`

Requires a bearer token. Returns the Novac payout bank list for Nigeria; use the returned `code` as `bank_code` in `PUT /me/payout-account`.

### Exact response — `200 OK`

```json
[
  { "code": "044", "name": "Access Bank" },
  { "code": "011", "name": "First Bank of Nigeria" }
]
```

## Errors

Payment and payout routes use the shared envelope `{ "error": { "code", "message" } }`. Expected statuses include `403` for the wrong account owner, `404` when the task/payment/payout does not exist, `409` when its state or provider details do not match, `422` for invalid input or rejected bank details, and `503` when Novac is unavailable or the transfer outcome is uncertain. A payout timeout remains pending; do not create another payout until the reference has been verified.

## Configuration

Set these in `Backend/.env`:

```dotenv
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
NOVAC_BASE_URL=https://api.novacpayment.com/api/v1
NOVAC_PUBLIC_KEY=your_novac_test_public_key
NOVAC_SECRET_KEY=your_novac_test_secret_key
NOVAC_CHECKOUT_REDIRECT_URL=your_frontend_payment_return_url
```

`CORS_ORIGINS` is a comma-separated list of exact frontend origins (scheme, host, and port; no route path). Add the deployed frontend origin here when deploying. FastAPI allows the frontend's `Authorization`, `Content-Type`, and `Accept` headers and handles browser `OPTIONS` preflight requests. `NOVAC_CHECKOUT_REDIRECT_URL` is separate: it is the frontend's payment-return route.

Checkout initiation uses the Novac public key. Payment verification, bank verification, and payouts use the Novac secret key. `NOVAC_API_KEY` is deprecated and is only accepted as a fallback secret key for existing deployments; it is never used to initiate checkout.

Use Novac test credentials while testing. Inbound payment webhooks are not implemented yet; the frontend must call the verification routes after checkout or payout return. Payout release is currently triggered by the poster; there is no scheduler to initiate it automatically at `auto_release_at`.
