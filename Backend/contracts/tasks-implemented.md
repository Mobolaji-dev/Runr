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

Requires a bearer token. Creates a private task draft with status `PENDING_PAYMENT`. Payment checkout is not connected yet, so the response's `payment` values are `null` and the task is not published to the open feed.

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
    "payment": null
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
- `GET /tasks/{task_id}`: requires a bearer token. The poster can view their draft; other users can view only open tasks.
- `GET /me/tasks`: requires a bearer token and returns the signed-in user's posted task cards. Supports `limit` (default 20, max 50).

Task acceptance, completion, cancellation, and payment routes are not implemented yet. Do not wire the frontend to those routes until this contract is updated alongside the backend implementation.
