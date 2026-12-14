# Frontend API contracts

This folder contains the agreed HTTP request and response shapes for frontend integration. Use these contracts when wiring screens to the backend; the implementation map in `../docs/API_IMPLEMENTATION_MAP.md` tracks what is built and what is planned.

## Contracts

- [Authentication](auth.md) — signup, login, current user, validation, and error responses.
- [Errands and tasks](tasks.md) — configuration, feed, task detail, posting, and task actions.
- [Implemented task API (current behavior)](tasks-implemented.md) — exact request and response examples for endpoints currently implemented. Update this file as backend endpoints are added or changed.
- [Implemented payment API](payments-implemented.md) — exact Novac checkout, payment verification, runner payout-account, and payout release contracts.

## Shared conventions

- Local API base URL: `http://localhost:8000`.
- Paths are used as written; there is no `/api/v1` prefix.
- Send and receive JSON with `snake_case` field names.
- Protected routes use `Authorization: Bearer <token>`.
- Errors use `{ "error": { "code": "...", "message": "...", "fields": [] } }`. `fields` is omitted when there are no field-specific errors.

When an endpoint changes, update its contract in this folder in the same change as the backend implementation, then tell the frontend engineer which contract changed.
