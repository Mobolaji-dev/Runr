# Runr API Implementation Map

This map translates the supplied Runr PRD v2 and Screen Specification into backend work. The Screen Specification remains the shared field and response contract; this file tracks implementation coverage and decisions. Paths are intentionally kept as specified (no `/api/v1` prefix) so the frontend can use the published routes directly.

## Shared contract

- JSON field names use `snake_case`; IDs are opaque strings.
- Money is integer kobo; timestamps are UTC ISO 8601.
- Missing optional values are `null`.
- Paginated lists accept `limit` and `cursor`, returning `{ items, next_cursor }`.
- Errors use `{ "error": { "code", "message", "fields?" } }`.
- Public user data never includes a phone number. `counterparty_phone` is returned only to the poster/runner after acceptance.
- The server calculates `fee_kobo`, `runner_receives_kobo`, role, and `allowed_actions`.

## P0 endpoints

| Method | Path | Request / query | Response | Implementation notes |
| --- | --- | --- | --- | --- |
| POST | `/auth/signup` | `{ full_name, email, phone, password }` | `201 { token, user }` | Normalize and uniquify email/phone; hash password; rate limit. |
| POST | `/auth/login` | `{ email, password }` | `200 { token, user }` | Generic invalid-credentials response; rate limit. |
| GET | `/me` | Bearer token | `200 User` | Mask payout account number to last four digits. |
| GET | `/config` | Public | Fee, price bounds, categories, campus spots | Keep assumed fee and price limits configurable. |
| GET | `/me/dashboard` | Bearer token | Counts, held/earned totals, attention list, recent OPEN tasks | Screen spec permits omitting this endpoint only if frontend derives dashboard from existing task reads. |
| GET | `/banks` | Bearer token | `200 [{ code, name }]` | Provider-backed bank list. |
| POST | `/me/payout-account/resolve` | `{ bank_code, account_number }` | `200 { account_name }` | If provider resolve is unavailable, accept manually entered name and persist `name_verified: false`. |
| PUT | `/me/payout-account` | `{ bank_code, account_number, account_name, password? }` | `200 { payout_account }` | Require account confirmation; mask number in response; password required when changing; block during active runner work. |
| GET | `/tasks` | `category?`, `verified_only?`, `limit?`, `cursor?` | `{ items: TaskCard[], next_cursor }` | OPEN, unexpired, newest first; exclude own tasks. **Auth conflict is listed below.** |
| POST | `/tasks` | `{ title, description, category, price_kobo, meeting_point, deadline, accepted_rules }` | `201 { task, payment: { checkout_url, reference, expires_at } }` | Require payout account; create PENDING_PAYMENT; calculate fee; no feed visibility until confirmed payment. |
| GET | `/tasks/{task_id}` | Bearer token | `200 Task` | Derive role and actions; phone only for counterparties after acceptance. |
| POST | `/tasks/{task_id}/accept` | Bearer token | `200 Task (ACCEPTED)` | Atomic OPEN conditional update; require payout account; prevent self-accept. |
| POST | `/tasks/{task_id}/submit` | Bearer token | `200 Task (SUBMITTED)` | Assigned runner only. |
| POST | `/tasks/{task_id}/confirm` | Bearer token | `200 Task (COMPLETED, payout_status=PENDING)` | Poster only; create one payout movement. Task completion and payout result remain separate. |
| POST | `/tasks/{task_id}/cancel` | Bearer token | `200 Task (CANCELLED)` | Poster only before acceptance; refund exactly once if paid. |
| GET | `/me/tasks` | `role`, `state?`, `limit?`, `cursor?` | `{ items: Task[], next_cursor }` | Own posted/running tasks. |
| POST | `/webhooks/novac` | Signed provider event | Provider acknowledgement | Verify signature on raw bytes and idempotently process payment/transfer events. |

## P1 endpoints

| Method | Path | Request | Response / behavior |
| --- | --- | --- | --- |
| POST | `/auth/verify-email` | `{ code }` | `200 { user }` |
| POST | `/auth/resend-verification` | Bearer token | `204`; apply resend cooldown/rate limit. |
| POST | `/tasks/{task_id}/report` | `{ reason_code, details }` | `201 { report_id, task (DISPUTED) }`; stop auto-release. |
| POST | `/tasks/{task_id}/payout/retry` | Bearer token | Retry only a FAILED payout for the eligible runner; preserve movement history and provider references. |
| POST | `/me/student-verification` | `{ matric_number, school_email }` | `202`; send code after domain validation. |
| POST | `/me/student-verification/confirm` | `{ code }` | `200 { user }` with verified badge. |
| GET | `/me/earnings` | `limit?`, `cursor?` | `{ total_earned_kobo, items, next_cursor }` |
| Auto-release worker | Internal | Configured due time | Complete eligible SUBMITTED tasks unless DISPUTED; initiate payout exactly once. |

## P2 endpoints

The PRD describes manual dispute resolution and one counter-offer as optional P2. Their exact public API shapes are not specified in the screen contract; do not implement until P0/P1 is stable and the team approves an admin action contract.

## Task and money state rules

- Task status: `PENDING_PAYMENT`, `OPEN`, `ACCEPTED`, `SUBMITTED`, `COMPLETED`, `CANCELLED`, `DISPUTED`, `REFUNDED`, `EXPIRED`.
- Payout status is separate: `null`, `PENDING`, `SUCCESS`, `FAILED`. A payout failure leaves funds held and can be retried; task `COMPLETED` means poster confirmation or auto-release fired, not that a transfer succeeded.
- Every money movement is recorded in integer kobo with a unique provider reference, destination snapshot where relevant, status, and attempt count.
- Payment success is accepted only from a verified webhook or a provider verification call. The checkout return URL is not evidence of payment.
- A duplicate webhook, repeated confirmation, retry, or worker run must not double pay/refund.
- No provider network call should be made while holding database row locks. Commit a unique movement/claim first, call Novac, then record the final or unknown outcome.

## Contract decisions to resolve before implementation

1. **Anonymous browse conflict:** the PRD says browsing the feed needs no account; the Screen Specification says all calls except signup, login, and `GET /config` require a bearer token, and labels Browse as logged-in. Choose one rule and update the Screen Specification first. Recommendation: allow anonymous `GET /tasks` but omit user-specific fields/actions until authenticated.
2. **Missing `COMPLETE_PAYMENT` action:** the screen shows “Complete payment” for a poster's `PENDING_PAYMENT` task, but `allowed_actions` does not enumerate it. Add it or define the UI behavior separately.
3. **Payout failure states:** confirm that task remains `COMPLETED` while payout is `FAILED`, funds remain held, and the poster's detail copy reflects this. PRD v2 says this; avoid interpreting `COMPLETED` as paid out.
4. **Provider boundary:** confirm Novac one-time checkout, webhook signature/event format, payment verification, payout, retry/idempotency, refund/reversal, account resolution, sandbox, and fee schedule before implementing provider calls.
5. **Contract omissions:** exact response schemas for payout retry, cancellation/refund, webhook acknowledgements, and dispute resolution need provider/team confirmation before those endpoints are frozen.

## Suggested implementation order

1. Settings, database session/migrations, error envelope, password hashing, access-token verification, signup/login, `/me`, and payout-account persistence.
2. Public config, bank lookup/resolution adapter, task schema, create/feed/detail/my-task queries, cursor pagination.
3. Novac checkout + idempotent payment webhook; only then transition `PENDING_PAYMENT` to `OPEN`.
4. Atomic accept, submit, cancel/refund, confirm/payout, and payment ledger.
5. P1 report/freeze, payout retry, auto-release/reconciliation, verification, and earnings.
