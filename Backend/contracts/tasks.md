# Errand API contract

This contract follows the Runr PRD v2 and Screen Specification. Task routes use the local API base URL `http://localhost:8000`; protected requests include `Authorization: Bearer <token>`. Money fields are integer kobo, and timestamps are ISO 8601 UTC strings.

## Categories and price limits

`GET /config` returns the current fee percentage, minimum and maximum price in kobo, task categories, and campus meeting-point suggestions. The five v1 category values are `PICKUP_DELIVERY`, `PRINTING`, `SHOPPING`, `QUEUEING`, and `OTHER`. `campus_spots` is currently an empty list because the campus-specific suggestions have not been supplied; free-text meeting points are supported. Price limits are currently the PRD assumptions of ₦200–₦20,000; treat the values returned by `/config` as authoritative.

## `GET /tasks`

Returns open, paid errands for the feed. The guest preview permits read-only browsing without a token; signed-in users may also browse. An authenticated poster's own errands are excluded. Do not return phone numbers or other private account data in feed cards.

### Query parameters

| Parameter | Type | Required | Meaning |
| --- | --- | --- | --- |
| `category` | string | No | One category from `/config`; omit for all categories. |
| `verified_only` | boolean | No | Filter to verified student posters (P1). |
| `limit` | integer | No | Page size; default 20. |
| `cursor` | string | No | Cursor from the previous response. |

### Success — `200 OK`

```json
{
  "items": [
    {
      "id": "<uuid>",
      "title": "Pick up a printout",
      "category": "PRINTING",
      "price_kobo": 200000,
      "meeting_point": "Main library entrance",
      "deadline": "2026-12-15T15:00:00Z",
      "poster": { "id": "<uuid>", "full_name": "Ada Okafor", "is_verified_student": false },
      "created_at": "2026-12-14T08:00:00Z"
    }
  ],
  "next_cursor": null
}
```

## `POST /tasks`

Creates an errand in `PENDING_PAYMENT`. A payout account is required before posting. The task is not visible in the feed until the backend confirms payment through the Novac webhook or a provider verification call.

### Request

```json
{
  "title": "Pick up a printout",
  "description": "Collect the document from the print shop and bring it to me.",
  "category": "PRINTING",
  "price_kobo": 200000,
  "meeting_point": "Main library entrance",
  "deadline": "2026-12-15T15:00:00Z",
  "accepted_rules": true
}
```

All fields are required. `title` is 3–80 characters; `description` is 10–500; `meeting_point` is 3–120; `price_kobo` must be within `/config` limits; `deadline` must be between one hour and seven days from creation; `accepted_rules` must be `true`. The category must match `/config`.

### Success — `201 Created`

```json
{
  "task": {
    "id": "<uuid>",
    "title": "Pick up a printout",
    "description": "Collect the document from the print shop and bring it to me.",
    "category": "PRINTING",
    "price_kobo": 200000,
    "fee_kobo": 20000,
    "runner_receives_kobo": 180000,
    "meeting_point": "Main library entrance",
    "deadline": "2026-12-15T15:00:00Z",
    "status": "PENDING_PAYMENT",
    "created_at": "2026-12-14T08:00:00Z"
  },
  "payment": {
    "checkout_url": "<hosted-checkout-url>",
    "reference": "<payment-reference>",
    "expires_at": "2026-12-14T08:30:00Z"
  }
}
```

The checkout fields depend on the Novac integration. Until its supported checkout and verification flow is confirmed, the frontend should handle the shape above as the target contract, not assume that a successful redirect means payment succeeded.

## `GET /tasks/{task_id}`

Returns a task detail for a signed-in user or a public task that is safe to browse. The `Task` object includes the task fields, `fee_kobo`, `runner_receives_kobo`, public `poster` and optional `runner`, `your_role` (`POSTER`, `RUNNER`, or `VIEWER`), `allowed_actions`, timestamps, and `payout_status`. Include `counterparty_phone` only for the poster or assigned runner while status is `ACCEPTED`, `SUBMITTED`, or `DISPUTED`. For the poster only, include `payment: { checkout_url, reference, expires_at }` while `PENDING_PAYMENT`.

### Success — `200 OK`

```json
{
  "id": "<uuid>",
  "title": "Pick up a printout",
  "description": "Collect the document from the print shop and bring it to me.",
  "category": "PRINTING",
  "price_kobo": 200000,
  "fee_kobo": 20000,
  "runner_receives_kobo": 180000,
  "meeting_point": "Main library entrance",
  "deadline": "2026-12-15T15:00:00Z",
  "status": "OPEN",
  "poster": { "id": "<uuid>", "full_name": "Ada Okafor", "is_verified_student": false },
  "runner": null,
  "your_role": "VIEWER",
  "allowed_actions": ["ACCEPT"],
  "counterparty_phone": null,
  "accepted_at": null,
  "submitted_at": null,
  "completed_at": null,
  "auto_release_at": null,
  "payout_status": null
}
```

The server determines `your_role` and `allowed_actions`; the frontend should render only the actions returned by the API.

## Task actions

All task actions require a bearer token. They return the updated `Task` object (`200 OK`) unless stated otherwise. Action authorization and allowed state transitions are enforced by the server.

| Method and path | Allowed caller / state | Effect |
| --- | --- | --- |
| `POST /tasks/{task_id}/accept` | Non-poster with payout account; task `OPEN` | Atomically assigns the first valid runner and changes status to `ACCEPTED`. Concurrent later requests get `409 TASK_NOT_AVAILABLE`. |
| `POST /tasks/{task_id}/submit` | Assigned runner; task `ACCEPTED` | Marks task `SUBMITTED`; starts the configured auto-release window if enabled. |
| `POST /tasks/{task_id}/confirm` | Poster; task `SUBMITTED` | Confirms completion, changes status to `COMPLETED`, and starts payout. Payout status is tracked separately. |
| `POST /tasks/{task_id}/cancel` | Poster; task `PENDING_PAYMENT` or `OPEN` | Cancels before acceptance. A paid task requires a refund; final status is `CANCELLED` or `REFUNDED` according to the payment flow. |
| `POST /tasks/{task_id}/payout/retry` | Assigned runner; payout `FAILED` | Retries the failed payout without duplicating the ledger movement. |

## Errors

Errors use the shared envelope documented in [the contract index](README.md). Task flows commonly return `401 UNAUTHENTICATED`, `403 FORBIDDEN` (including a missing payout account), `404 NOT_FOUND`, `409 CONFLICT` (task unavailable or action invalid for its state), `422 VALIDATION_ERROR`, or a `5xx` service error.

Payment, refund, and payout details remain dependent on the Novac API contract. A checkout return URL is never proof of payment; only verified provider evidence can move a task from `PENDING_PAYMENT` to `OPEN`.
