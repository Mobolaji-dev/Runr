# Implemented task API: current behavior

This is the frontend integration contract for endpoints that exist in the backend today. Keep this file aligned with the response models and route behavior. The broader [tasks contract](tasks.md) also describes planned task actions; those are not implemented unless listed here.

## Conventions

- Local base URL: `http://localhost:8000`.
- No `/api/v1` prefix is used in request paths.
- JSON fields use `snake_case`.
- Money fields are integer kobo. For example, `20000` kobo is ₦200.
- Protected routes require `Authorization: Bearer <access_token>`.
- Error responses use `{ "error": { "code": "...", "message": "..." } }`; validation errors may also include `fields`.
- UUIDs and timestamps in the examples are illustrative dynamic values.

## `GET /config`

Public. Returns the runtime fee, price limits, categories, and campus suggestions.

### Exact response shape — `200 OK`

```json
{
  "fee_percent": 10,
  "min_price_kobo": 20000,
  "max_price_kobo": 2000000,
  "categories": [
    "PICKUP_DELIVERY",
    "PRINTING",
    "SHOPPING",
    "QUEUEING",
    "OTHER"
  ],
  "campus_spots": []
}
```

These are the current defaults. Deployments can override them with `RUNR_FEE_PERCENT`, `TASK_MIN_PRICE_KOBO`, and `TASK_MAX_PRICE_KOBO`; clients should use the values returned by this endpoint.

## `POST /tasks`

Requires a bearer token. Creates a private task draft with status `PENDING_PAYMENT`. Checkout is started separately through `POST /tasks/{task_id}/payment/checkout`; the task is not published to the open feed until Novac payment verification succeeds.

### Exact request shape

```json
{
  "title": "Test task",
  "description": "first test on task endpoint",
  "category": "PICKUP_DELIVERY",
  "price_kobo": 20000,
  "meeting_point": "SOC 3-1",
  "deadline": "2026-12-15T10:11:27.344Z",
  "accepted_rules": true
}
```

All fields are required. `title` must be 3–80 characters, `description` 10–500, and `meeting_point` 3–120. `category` must match one of the values from `GET /config`. `price_kobo` must be between the current `min_price_kobo` and `max_price_kobo`, inclusive. `deadline` must include a timezone and be from one hour to seven days ahead. `accepted_rules` must be `true`.

### Exact response shape — `201 Created`

```json
{
  "task": {
    "id": "6be8c7b0-b2a7-4d6a-a33c-bada726d85f8",
    "title": "Test task",
    "description": "first test on task endpoint",
    "category": "PICKUP_DELIVERY",
    "price_kobo": 20000,
    "fee_kobo": 2000,
    "runner_receives_kobo": 18000,
    "meeting_point": "SOC 3-1",
    "deadline": "2026-12-15T10:11:27.344Z",
    "status": "PENDING_PAYMENT",
    "created_at": "2026-12-14T08:00:00Z",
    "poster": {
      "id": "e42c93a2-a27c-44d2-b9a9-b524d012f0dd",
      "full_name": "Ada Okafor",
      "is_verified_student": false
    },
    "runner": null,
    "your_role": "POSTER",
    "allowed_actions": [],
    "counterparty_phone": null,
    "accepted_at": null,
    "submitted_at": null,
    "completed_at": null,
    "auto_release_at": null,
    "payout_status": null,
    "payment": null,
    "payout": null
  },
  "payment": null
}
```

The 10% fee in the example comes from the current default `fee_percent`. The server calculates `fee_kobo` and `runner_receives_kobo`; clients should not send those fields.

### Price below/above configured range — `422 Unprocessable Entity`

This is the exact response for the service-level price-range check:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Price is outside the allowed range."
  }
}
```

With the current defaults, `1000` kobo (₦10) is below the minimum `20000` kobo (₦200), so it is rejected. To make that input valid, the configured `TASK_MIN_PRICE_KOBO` must be `1000` or lower; check `GET /config` to see the value used by the running backend.

### Request schema validation — `422 Unprocessable Entity`

For field or format errors the response includes `fields`, for example:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "One or more fields are invalid.",
    "fields": [
      {
        "field": "price_kobo",
        "message": "Input should be greater than 0"
      }
    ]
  }
}
```

## Other implemented task routes

- `GET /tasks`: public open-task feed; supports `category`, `limit` (default 20, max 50), and `cursor`. Only open tasks with a future deadline are returned; signed-in users do not see their own tasks in the feed.
- `GET /tasks/{task_id}`: requires a bearer token. The poster can view their draft; other users can view only open tasks. Poster responses include the latest payment summary; poster and assigned-runner responses include payout status and summary when a payout exists.
- `GET /me/tasks`: requires a bearer token and returns the signed-in user's posted task cards. Supports `limit` (default 20, max 50).

## `POST /tasks/{task_id}/accept`

Requires a bearer token. A non-poster can submit one acceptance for an `OPEN`, unexpired task. This creates a pending response at the posted price; it does not assign the runner. The poster chooses a runner from the offers list.

### Request

No request body.

### Exact response shape — `201 Created`

```json
{
  "id": "a0399f5b-93bd-42a9-8f82-08978f38eafa",
  "task_id": "6be8c7b0-b2a7-4d6a-a33c-bada726d85f8",
  "amount_kobo": 20000,
  "offer_type": "ACCEPTANCE",
  "status": "PENDING",
  "runner": {
    "id": "59e20411-c393-4209-870e-741e1fe1ea0f",
    "full_name": "Tobi Adebayo",
    "is_verified_student": false
  },
  "created_at": "2026-12-14T08:15:00Z"
}
```

The task remains `OPEN` and its `runner` remains `null` until the poster selects an offer. A poster cannot accept their own task; duplicate responses by the same runner are rejected with `409 CONFLICT`.

## `GET /tasks/{task_id}/offers`

Requires a bearer token from the task's poster. Supports `limit` (default 20, maximum 50) and optional `cursor` (the previous page's offer UUID). Returns pending, declined, selected, and not-selected responses. Runner details contain public profile fields only.

### Exact response shape — `200 OK`

```json
{
  "items": [
    {
      "id": "a0399f5b-93bd-42a9-8f82-08978f38eafa",
      "task_id": "6be8c7b0-b2a7-4d6a-a33c-bada726d85f8",
      "amount_kobo": 20000,
      "offer_type": "ACCEPTANCE",
      "status": "PENDING",
      "runner": {
        "id": "59e20411-c393-4209-870e-741e1fe1ea0f",
        "full_name": "Tobi Adebayo",
        "is_verified_student": false
      },
      "created_at": "2026-12-14T08:15:00Z"
    }
  ],
  "next_cursor": null
}
```

## `POST /tasks/{task_id}/offers/{offer_id}/decline`

Requires the task poster's bearer token. No request body. Marks a pending response `DECLINED`; the task remains `OPEN`.

### Response — `200 OK`

Returns the same offer response shape as `POST /tasks/{task_id}/accept`, with `status: "DECLINED"`.

## `POST /tasks/{task_id}/offers/{offer_id}/select`

Requires the task poster's bearer token. No request body. Selects a pending acceptance, assigns that runner, changes the task to `ACCEPTED`, and marks any other pending responses `NOT_SELECTED`.

### Response — `200 OK`

Returns the full `Task` object documented under `GET /tasks/{task_id}`. The response has `status: "ACCEPTED"`, the selected runner in `runner`, and a non-null `accepted_at`. `allowed_actions` remains empty until submit/confirm/cancel actions are implemented.

Selection is serialized against other selections for the same task. If another response was selected first or the task is no longer open, the request returns `409 CONFLICT`.

## `POST /tasks/{task_id}/submit`

Requires a bearer token from the assigned runner. No request body. The task must be `ACCEPTED`; the endpoint changes it to `SUBMITTED`, records `submitted_at`, and calculates `auto_release_at` using the configured `AUTO_RELEASE_HOURS` (default 24). It does not initiate a payout.

### Response — `200 OK`

Returns the full `Task` object documented under `GET /tasks/{task_id}` with `status: "SUBMITTED"`, a non-null `submitted_at` and `auto_release_at`, and the poster's phone in `counterparty_phone` for the assigned runner.

The poster and unassigned users receive `403 FORBIDDEN`. A task outside the `ACCEPTED` state returns `409 CONFLICT`.

## Not implemented yet

Payment checkout and payout routes are documented in [payments-implemented.md](payments-implemented.md). Counteroffers, cancellation/refunds, inbound payment webhooks, and scheduled auto-release remain deferred. A task must be `OPEN` before runners can accept it; server-side Novac verification publishes newly created drafts into the open feed.
