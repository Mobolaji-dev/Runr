# Runr API Implementation Map

This map translates the supplied Runr PRD v2, Screen Specification, and the current Figma screen flows into backend work. The Screen Specification remains the shared field and response contract; this file tracks implementation coverage and decisions. The Figma guest-preview screens confirm that public discovery is part of the product. Paths are intentionally kept as specified (no `/api/v1` prefix) so the frontend can use the published routes directly.

## Shared contract

- JSON field names use `snake_case`; IDs are opaque strings.
- Money is integer kobo; timestamps are UTC ISO 8601.
- Missing optional values are `null`.
- Paginated lists accept `limit` and `cursor`, returning `{ items, next_cursor }`.
- Errors use `{ "error": { "code", "message", "fields?" } }`.
- Public user data never includes a phone number. `counterparty_phone` is returned only to the poster/runner after acceptance.
- The server calculates `fee_kobo`, `runner_receives_kobo`, role, and `allowed_actions`.

## MVP boundary from the team discussion

- MVP backend scope: errands, proximity-based discovery, escrow, and payment.
- Proximity is a one-time discovery filter around an errand's pickup location; the transcript explicitly says this is not live tracking. Keep the search radius configurable within the discussed 100–150 m range; don't bake the uncertain number into route behavior.
- The native-language assistant is not MVP backend scope. It can remain a pitch/demo concept until core functionality is complete.
- Phone number is required at signup, in addition to name, email, and password.

## Figma screen-to-backend coverage

| Figma screen / state | Backend operation(s) | Notes |
| --- | --- | --- |
| Welcome; Email address; Choose your name; Create password | `POST /auth/signup` | Final request includes name, valid email, required phone, and password. Supabase email confirmation is off during the hackathon so signup returns a session immediately. |
| Log in; Incorrect credentials | `POST /auth/login` | Return one generic credential error; the incorrect-credentials frame is UI error state, not a separate endpoint. |
| Home dashboard; Marketplace · Running; All campus errands · Running | `GET /me`, `GET /me/dashboard`, proximity-filtered `GET /tasks`, `GET /me/tasks` | Dashboard counts and sections should come from server-owned task/payment state. |
| Guest preview; Marketplace · Guest preview; Guest profile | `GET /config`, public proximity-filtered `GET /tasks`, public `GET /runners` | Browsing stays read-only while signed out. Runner cards expose only public display name, avatar, verified badge, and distance; no separate runner profile route is needed for the screens shown. |
| Post an errand | `POST /tasks` then payment checkout/confirmation | Form fields: title, category, description/instructions, meeting point plus pickup coordinates, price, deadline, rules acknowledgement. The task must not enter the public feed until payment is verified. |
| Collect a parcel · Runner details | `GET /tasks/{task_id}`, offer submission | Shows task detail and lets a runner accept the posted price or negotiate. |
| Accept at posted price; Acceptance sent | `POST /tasks/{task_id}/accept` | Creates a pending acceptance response. It does not assign the runner until the requester chooses it. |
| Negotiate; Send a counteroffer; Counteroffer sent | `POST /tasks/{task_id}/counteroffers` | Creates a pending price proposal. It does not reserve or assign the errand. |
| Runner offers; one/both declined; No active offers | `GET /tasks/{task_id}/offers`; `POST .../decline`; `POST .../select` | Requester compares pending acceptances and counteroffers. Declined responses remain visible as declined; the errand stays open if all are declined. |
| Confirm Tobi's offer | select response, then initiate top-up payment when needed | For a counteroffer above the posted amount, collect the difference and assign only after payment confirmation. |
| Runner assigned · Tobi/Amara | `GET /tasks/{task_id}` and `GET /me/tasks` | Assignment occurs only after the poster chooses the runner and any required top-up is confirmed. |
| Profile · Requesting/Running | `GET /me`, `GET /me/tasks`, payout-account routes | Profile summary and task-role lists; payout account management is specified in the Screen Specification. |

Figma makes offer selection and counteroffers visible flows, while PRD v2 describes counteroffers as optional P2. The route design below maps those screens; implement counteroffers after the errand, proximity, escrow, and payment loop if time is tight.

## P0 endpoints

### Implemented in the current local slice

| Method | Path | Current behavior |
| --- | --- | --- |
| POST | `/auth/signup` | Requires full name, email, phone, and password; sends credentials to Supabase Auth, stores the Runr profile, and returns `{ token, user }`. |
| POST | `/auth/login` | Delegates password verification and token issuance to Supabase Auth; invalid credentials share one response. |
| GET | `/me` | Validates the bearer access token with Supabase Auth and returns the authenticated user's Runr profile. |
| GET | `/config` | Returns configured fee and price limits, category values, and an empty campus-spot list until campus locations are supplied. |
| POST | `/tasks` | Stores a private `PENDING_PAYMENT` draft and returns `payment: null`; checkout starts through a separate route. |
| POST | `/tasks/{task_id}/payment/checkout` | Creates or resumes a Novac hosted checkout for the poster's pending task. |
| POST | `/tasks/{task_id}/payment/verify` | Verifies the saved Novac reference; successful payment opens the task and records a balanced ledger hold. |
| GET | `/banks` | Returns Novac's Nigerian payout bank list as `{ code, name }`. |
| GET | `/tasks` | Public feed for paid, open, unexpired tasks; excludes the signed-in user's own tasks. |
| GET | `/tasks/{task_id}` | Authenticated poster can read their draft; other users can read only an `OPEN` task. Poster sees payment state; poster and assigned runner see payout state. |
| GET | `/me/tasks` | Lists the signed-in user's posted task summaries, including payment-pending drafts. |
| POST | `/tasks/{task_id}/accept` | Runner submits one pending acceptance at the posted price; returns the response object and does not assign the runner. |
| GET | `/tasks/{task_id}/offers` | Task poster lists acceptance responses as `{ items, next_cursor }`, including prior declined/selected states. |
| POST | `/tasks/{task_id}/offers/{offer_id}/decline` | Poster declines a pending response; returns that response object and leaves the task open. |
| POST | `/tasks/{task_id}/offers/{offer_id}/select` | Poster selects one pending response; returns the updated task, assigns the selected runner, and changes task to `ACCEPTED`. |
| POST | `/tasks/{task_id}/submit` | Assigned runner changes an `ACCEPTED` task to `SUBMITTED`; records submission and auto-release timestamps. |
| PUT | `/me/payout-account` | Verifies and stores the signed-in runner's own 10-digit account; bank name is resolved from Novac and only the last four digits are returned. |
| POST | `/tasks/{task_id}/release` | Poster releases a submitted task to the assigned runner's verified payout account through Novac. |
| POST | `/tasks/{task_id}/release/verify` | Verifies the Novac transfer; only confirmed success completes the task and records the payout journal. |

Shared database configuration/session setup, the `{ error: { code, message, fields? } }` envelope, and the initial profile-table migration are also in place. Email/phone verification remain follow-up work; signup currently issues an access token immediately as the Figma contract specifies and therefore requires Supabase email confirmation to be disabled.

| Method | Path | Request / query | Response | Implementation notes |
| --- | --- | --- | --- | --- |
| POST | `/auth/signup` | `{ full_name, email, phone, password }` | `201 { token, user }` | Supabase Auth owns password hashing; normalize email/phone and reject duplicate email/phone; rate limiting remains follow-up work. |
| POST | `/auth/login` | `{ email, password }` | `200 { token, user }` | Generic invalid-credentials response; rate limit. |
| GET | `/me` | Bearer token | `200 User` | Mask payout account number to last four digits. |
| GET | `/config` | Public | Fee, price bounds, categories, campus spots | Keep assumed fee and price limits configurable. |
| GET | `/me/dashboard` | Bearer token | Counts, held/earned totals, attention list, recent OPEN tasks | Screen spec permits omitting this endpoint only if frontend derives dashboard from existing task reads. |
| GET | `/banks` | Bearer token | `200 [{ code, name }]` | Implemented; returns the Novac payout bank list for country code `NG`. |
| PUT | `/me/payout-account` | `{ bank_code, account_number }` | `200 { bank_code, account_name, account_number_last4 }` | Implemented; Novac verifies account name before Runr stores the runner-owned payout destination. |
| GET | `/tasks` | `latitude`, `longitude`, `radius_m?`, `category?`, `verified_only?`, `limit?`, `cursor?` | `{ items: TaskCard[], next_cursor }` | Public read; OPEN, unexpired, within configured radius of supplied caller location; exclude own tasks and omit private/user-specific fields for anonymous callers. `radius_m` is bounded by server config (discussion suggested 100–150 m). |
| GET | `/runners` | `latitude`, `longitude`, `radius_m?`, `verified_only?`, `limit?`, `cursor?` | `{ items: RunnerCard[], next_cursor }` | Public runner carousel used by signed-in and guest screens. Return only public display name, avatar, verified badge, and distance; no contact data. |
| POST | `/tasks` | `{ title, description, category, price_kobo, meeting_point, pickup_latitude, pickup_longitude, deadline, accepted_rules }` | `201 { task, payment: { checkout_url, reference, expires_at } }` | Require payout account; create PENDING_PAYMENT; calculate fee; no feed visibility until confirmed payment. Coordinates support the agreed proximity feed; `meeting_point` remains the human-readable label. |
| POST | `/tasks/{task_id}/payment/checkout` | Bearer token | `200 { transaction_reference, amount_kobo, status, checkout_url }` | Implemented; persists an attempt before provider call and retries the same reference after an uncertain response. |
| POST | `/tasks/{task_id}/payment/verify` | `{ transaction_reference }` | `200 { task_id, transaction_reference, payment_status, task_status, ledger_status }` | Implemented; server verifies status, reference, amount, and currency with Novac before task becomes OPEN and held funds are journaled. |
| GET | `/tasks/{task_id}` | Bearer token | `200 Task` | Includes current payment/payout statuses for authorized parties; phone only for counterparties after acceptance. |
| POST | `/tasks/{task_id}/accept` | Bearer token | `201 { response }` | Runner submits acceptance at the posted price. Pending requester selection; does not assign runner. Prevent self-response and duplicate pending response. |
| POST | `/tasks/{task_id}/counteroffers` | `{ amount_kobo }` | `201 { offer }` | Runner submits a proposed price; pending requester selection, no assignment yet. P2 in PRD; implement after core MVP loop if time is tight. |
| GET | `/tasks/{task_id}/offers` | Requester auth; `limit?`, `cursor?` | `{ items, next_cursor }` | Requester sees pending and declined acceptances/counteroffers with public runner summary, amount, and response type. Never expose contact details before assignment. |
| POST | `/tasks/{task_id}/offers/{offer_id}/decline` | Requester auth | `200 { offer }` | Marks only that response declined; task stays OPEN when there are no pending responses. |
| POST | `/tasks/{task_id}/offers/{offer_id}/select` | Requester auth | `200 { task }` or `{ selection, top_up }` | Chooses a response. For an acceptance at posted price, assign atomically. For a counteroffer, return the difference and require top-up confirmation if amount exceeds funds held. Assignment occurs only after verified payment. |
| POST | `/tasks/{task_id}/submit` | Bearer token | `200 Task (SUBMITTED)` | Assigned runner only; sets `submitted_at` and configured `auto_release_at`. |
| POST | `/tasks/{task_id}/release` | Bearer token | `200 { task_id, payout_reference, amount_kobo, status, message }` | Implemented; records a destination snapshot and attempt count. Unknown provider outcomes remain pending; known rejections can be retried as a new attempt. |
| POST | `/tasks/{task_id}/release/verify` | Bearer token | `200 payout status` | Implemented; confirms reference, amount, and NGN currency. Task becomes COMPLETED only after Novac reports success. |
| POST | `/tasks/{task_id}/cancel` | Bearer token | `200 Task (CANCELLED)` | Poster only before acceptance; refund exactly once if paid. |
| GET | `/me/tasks` | `role`, `state?`, `limit?`, `cursor?` | `{ items: Task[], next_cursor }` | Own posted/running tasks. |
| POST | `/webhooks/novac` | Signed provider event | Provider acknowledgement | Deferred until Novac webhook signature and event format are confirmed; frontend currently calls the server-side verification routes after redirect. |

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

Counteroffers are visible in Figma but marked optional P2 in PRD v2; map the flow, but defer its implementation until the core errand, proximity, escrow, and payment loop works. Manual dispute resolution is optional P2. Admin dispute action routes are not specified in the screen contract.

## Task and money state rules

- Task status: `PENDING_PAYMENT`, `OPEN`, `ACCEPTED`, `SUBMITTED`, `COMPLETED`, `CANCELLED`, `DISPUTED`, `REFUNDED`, `EXPIRED`. Pending offers and counteroffers are a separate offer state; they do not change an OPEN task to ACCEPTED. A top-up-backed offer cannot assign the runner before payment is verified.
- Payout status is separate: `PENDING`, `PROCESSING`, `SUCCESSFUL`, `FAILED`. A payout failure leaves funds held and can be retried; task `COMPLETED` is set only after Novac confirms the transfer succeeded.
- Every money movement is recorded in integer kobo with a unique provider reference, destination snapshot where relevant, status, and attempt count.
- Payment success is accepted only from a verified webhook or a provider verification call. The checkout return URL is not evidence of payment.
- A duplicate webhook, repeated confirmation, retry, or worker run must not double pay/refund.
- No provider network call should be made while holding database row locks. Checkout and payout attempts are persisted before provider calls; finalization reloads and locks the task and movement, then ignores already-final states.

## Contract decisions to resolve before implementation

1. **Anonymous browse:** Figma Guest preview explicitly allows browsing public errands and verified runners without an account. Treat `GET /tasks` and `GET /runners` as public; omit user-specific fields/actions and all contact data for anonymous callers.
2. **Pending payment recovery:** map “Complete payment” on a `PENDING_PAYMENT` task to `POST /tasks/{task_id}/payment/checkout`; the response creates or resumes checkout, and payment confirmation still comes only from a verified provider event.
3. **Payout failure states:** current contract leaves the task `SUBMITTED` while payout is `FAILED`; funds remain held and another release may be attempted after verifying failure.
4. **Provider boundary:** Novac checkout, transaction verification, bank-account resolution, and transfers are implemented behind `app/providers/novac`. Verify the NGN amount unit with test credentials. Inbound webhook signature/event handling, refunds/reversals, and provider-specific retry guarantees remain follow-up work.
5. **Proximity inputs:** Figma shows a meeting-point label, while the team discussion requires nearby discovery around the errand. Store pickup coordinates as well as the display label and filter by caller location; keep radius configurable in the discussed 100–150 m range. Confirm the exact default radius and campus geospatial data source.
6. **Counteroffer P2:** The Figma has negotiation screens, but PRD v2 labels counteroffers optional P2. Keep the route mapped and defer implementation past MVP core unless schedule allows.
7. **Contract omissions:** exact response schemas for payout retry, cancellation/refund, webhook acknowledgements, top-up, and dispute resolution need provider/team confirmation before those endpoints are frozen.

## Suggested implementation order

1. Settings, database session/migrations, error envelope, Supabase access-token verification, signup/login with required phone, `/me`, and payout-account persistence.
2. Errand schema with pickup coordinates + display location, create/feed/detail/my-task queries, configured proximity filtering, and cursor pagination.
3. Runner acceptance plus poster offer review, decline, and selection; these routes assume the task is already `OPEN`.
4. Runner submission and auto-release scheduling metadata.
5. Novac checkout, server-side transaction verification, and task payment ledger; only verified payments transition `PENDING_PAYMENT` to `OPEN`.
6. Runner payout-account setup, poster release, Novac transfer verification, and payout ledger. Add inbound webhooks, refunds, and counteroffers/top-ups after this MVP loop if prioritized.
7. P1 report/freeze, payout retry, auto-release/reconciliation, verification, and earnings.
