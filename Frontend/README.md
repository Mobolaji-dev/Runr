# Runr — Escrow-Backed Campus Errands

> **Get campus errands done without paying blind. Your money is only released when the job is done.**

Runr is a campus errands marketplace where **payment is held until the job is confirmed**. A poster lists an errand with a fixed price and pays into escrow via Novac. One runner accepts, completes the errand, and marks it done. Once the poster confirms (or the auto-release window elapses), the platform releases the payout to the runner's verified bank account.

**Build context:** Hackathon v1 · 3-day build window · Team of 3 (2 Frontend, 1 Backend) · Required integration: **Novac Payment API**.

---

## Table of Contents

- [Overview & Users](#overview--users)
- [Core Flow](#core-flow)
- [Scope & Non-Goals](#scope--non-goals)
- [Task State Machine & Payouts](#task-state-machine--payouts)
- [Data Model](#data-model)
- [API Surface & Conventions](#api-surface--conventions)
- [Screens & State Map](#screens--state-map)
- [Novac Integration & Fallbacks](#novac-integration--fallbacks)
- [Frontend Setup & Design System](#frontend-setup--design-system)
- [3-Day Build Plan](#3-day-build-plan)
- [Open Decisions](#open-decisions)

---

## Overview & Users

Campus errands today happen in WhatsApp groups and status posts, breaking down at the same point every time: **trust**. Posters do not want to pay before the job is done, and runners do not want to work without guaranteed pay. Runr solves this with server-enforced escrow states and a transparent money ledger.

- **Poster:** A student who needs something done and has money but not time. Wants certainty the errand gets done without losing money.
- **Runner:** A student who wants side income from short campus tasks. Wants certainty they will be paid.
- **Flexible roles:** No account is locked to a single role — any user can both post and run errands (just never accept their own).

> **Terminology:** In the UI, the word is **errand**. In the API and database, the resource is **`task`**.

---

## Core Flow

1. **Sign up & log in:** 4 required fields (`full_name`, `email`, Nigerian `phone`, `password`).
2. **Payout account setup:** Before their first post or accept, the user adds a bank account (account name resolved via Novac and explicitly confirmed by the user).
3. **Post an errand:** Poster sets title, description, category, fixed price (`₦200`–`₦20,000`), public campus meeting point, and deadline (`+1h` to `+7d`), and accepts the prohibited-items notice.
4. **Pay into escrow:** Poster pays the full price via a **one-time Novac payment** (no dedicated virtual accounts). The errand stays hidden (`PENDING_PAYMENT`) until confirmed by a verified webhook.
5. **Browse & accept:** Once `OPEN`, runners browse the feed and tap **Accept**. Acceptance is **atomic** — the first valid accept wins and removes the errand from the feed. Phone numbers are revealed to the counterparty only after acceptance.
6. **Complete & submit:** The runner completes the errand and taps **Mark as done** (`SUBMITTED`).
7. **Confirm & release:** The poster taps **Confirm and release** (`COMPLETED`), triggering a payout to the runner's saved bank account minus the platform fee (10% assumption).
8. **Auto-release:** If the poster takes no action, funds auto-release after a configurable window (default `24h`; shrinkable via env var to `2m` for live demo).
9. **Report a problem:** Either party can report a problem from `ACCEPTED` through `SUBMITTED`, freezing auto-release and flagging the errand (`DISPUTED`) for manual review.

---

## Scope & Non-Goals

### P0 — Must Ship (Core Demo)
- Sign up & log in (`full_name`, `email`, `phone`, `password`).
- Payout account setup with bank list, account-name resolution, and confirmation (gated before first post or accept).
- Create errand, public feed, errand detail, and live progress stepper (`Paid → Accepted → Done → Released`).
- One-time Novac payment with idempotent webhook verification.
- Atomic accept, mark done, confirm, and payout to runner's saved bank account.
- My errands screen (`Posted` / `Running`, `Active` / `Past`) with live status.
- Cancel before acceptance with refund.

### P1 — Stretch (If Day 2 Goes Well)
- Auto-release timer and countdown.
- Failed payout retry flow + fix-your-account prompt.
- Report a problem (freezes errand, stores reason).
- Email verification at signup (6-digit code, skippable).
- Optional verified-student badge (matric number + school email) and feed filter.
- Earnings summary screen for runners.

### P2 — Post-Core
- Simple admin page to resolve disputes.
- One counter-offer per errand.

### Explicit Non-Goals (Cut for v1)
- Price negotiation / counter-offers.
- In-app chat (poster and runner coordinate via phone/WhatsApp after acceptance).
- Household chores inside private rooms (safety policy: public campus errands only).
- Ratings, reviews, push notifications, maps/live location, or multiple runners per errand.
- Full admin dashboard or forgot-password / profile-editing flows.

---

## Task State Machine & Payouts

Every transition is validated server-side; the frontend renders `allowed_actions` returned by the API.

| State | Meaning | Valid Next States |
|---|---|---|
| `PENDING_PAYMENT` | Created, awaiting verified Novac webhook | `OPEN`, `EXPIRED` (unpaid after 30 min) |
| `OPEN` | Paid and visible on the feed | `ACCEPTED`, `CANCELLED` |
| `ACCEPTED` | Assigned to a runner | `SUBMITTED`, `DISPUTED` |
| `SUBMITTED` | Runner marked done; awaiting poster confirmation | `COMPLETED`, `DISPUTED` |
| `COMPLETED` | Poster confirmed (or auto-release fired) | Terminal |
| `CANCELLED` | Poster cancelled before acceptance; refund triggered | Terminal |
| `DISPUTED` | Frozen pending manual review | `COMPLETED`, `REFUNDED` |
| `REFUNDED` | Money returned to poster | Terminal |
| `EXPIRED` | Never paid within 30 minutes | Terminal |

- **Atomic accept:** `POST /tasks/:id/accept` must execute a single conditional update (`SET runner_id = ?, status = 'ACCEPTED' WHERE id = ? AND status = 'OPEN'`) and check affected rows to prevent double-assignment.
- **Separate payout tracking:** `COMPLETED` indicates confirmation, while the actual bank transfer is tracked on `ledger_entries` via `payout_status` (`PENDING`, `SUCCESS`, `FAILED`). If a payout fails, funds remain safely held, the runner is prompted to fix their payout account, and the transfer can be retried (`POST /tasks/:id/payout/retry`).

---

## Data Model

> **Money rule:** Store all monetary values as **integers in kobo** (e.g., `₦2,000` = `200000`). Never use floating-point naira.

| Table | Key Fields |
|---|---|
| `users` | `id`, `full_name`, `email` (unique), `phone`, `password_hash` (argon2/bcrypt), `email_verified`, `matric_number` (nullable), `is_verified_student`, `payout_bank_code`, `payout_account_number`, `payout_account_name` (resolved), `payout_account_updated_at`, `created_at` |
| `tasks` | `id`, `poster_id`, `runner_id` (nullable), `title`, `description`, `category`, `price_kobo`, `fee_kobo`, `meeting_point`, `deadline`, `status`, `submitted_at`, `created_at` |
| `ledger_entries` | `id`, `task_id`, `type` (`CHARGE`, `PAYOUT`, `REFUND`, `FEE`), `amount_kobo`, `novac_reference` (unique), `destination_bank_code`, `destination_account_number`, `destination_account_name`, `status` (`PENDING`, `SUCCESS`, `FAILED`, `QUEUED`), `attempt_count`, `created_at` |
| `reports` | `id`, `task_id`, `reporter_id`, `reason`, `status` (`OPEN`, `RESOLVED`), `created_at` |

---

## API Surface & Conventions

### Conventions
- **Auth:** `Authorization: Bearer <token>` on all protected routes (short-lived JWT; rate-limited auth endpoints).
- **Formatting:** `snake_case` keys, opaque string IDs, UTC ISO 8601 timestamps (displayed in WAT), optional fields returned as `null` (never omitted).
- **Pagination:** `?limit=20&cursor=<next_cursor>` returning `{ items: [...], next_cursor: string | null }`.
- **Errors:** `{ "error": { "code": "STRING", "message": "Readable text", "fields": { "field_name": "message" } } }` (`VALIDATION_ERROR`, `INVALID_CREDENTIALS`, `TOKEN_EXPIRED`, `NOT_ALLOWED`, `PAYOUT_ACCOUNT_REQUIRED`, `NOT_FOUND`, `EMAIL_TAKEN`, `PHONE_TAKEN`, `TASK_NOT_AVAILABLE`, `INVALID_STATE`, `ACCOUNT_LOCKED`, `RATE_LIMITED`, `RESOLVE_UNAVAILABLE`).

### Endpoints

| Method & Path | Purpose | Auth |
|---|---|---|
| `POST /auth/signup` | Create account | No |
| `POST /auth/login` | Authenticate and return token | No |
| `POST /auth/verify-email` | Verify 6-digit email code (P1) | Yes |
| `POST /auth/resend-verification` | Resend email code (P1) | Yes |
| `GET /config` | Fee percent, price limits, categories, campus spots | No |
| `GET /me` | Current user profile (masked payout account) | Yes |
| `GET /me/dashboard` | Counts, held/earned totals, attention list, latest open errands | Yes |
| `GET /me/tasks?role=poster\|runner&state=active\|past` | User's posted or running errands | Yes |
| `GET /me/earnings` | Total earned and payout history (P1) | Yes |
| `GET /banks` | Supported banks (`code`, `name`) | Yes |
| `POST /me/payout-account/resolve` | Resolve 10-digit account number to account name | Yes |
| `PUT /me/payout-account` | Save or update payout account (password required to change; blocked while running) | Yes |
| `POST /me/student-verification` | Start student verification (P1) | Yes |
| `POST /me/student-verification/confirm` | Confirm 6-digit school email code (P1) | Yes |
| `GET /tasks` | Browse open errands (`category`, `verified_only`, `limit`, `cursor`) | Yes |
| `POST /tasks` | Create errand and return Novac `checkout_url` | Yes |
| `GET /tasks/:id` | Full errand detail, `your_role`, `allowed_actions`, `payout_status` | Yes |
| `POST /tasks/:id/accept` | Runner accepts errand (atomic) | Yes |
| `POST /tasks/:id/submit` | Runner marks errand as done | Yes |
| `POST /tasks/:id/confirm` | Poster confirms completion and triggers payout | Yes |
| `POST /tasks/:id/payout/retry` | Retry a failed payout (P1) | Yes |
| `POST /tasks/:id/cancel` | Cancel before acceptance and trigger refund | Yes |
| `POST /tasks/:id/report` | Report a problem and freeze errand (P1) | Yes |
| `POST /webhooks/novac` | Idempotent Novac payment and transfer webhooks | Signature check |

---

## Screens & State Map

Bottom navigation (logged in): **Home (S04)** · **Browse (S05)** · **My errands (S09)** · **Profile (S11)**.

| ID | Screen | Priority | Access |
|---|---|---|---|
| `S01` | Sign up | P0 | Logged out |
| `S02` | Log in | P0 | Logged out |
| `S03` | Verify email | P1 | Unverified user (skippable) |
| `S04` | Dashboard | P0 | Logged in |
| `S05` | Browse errands | P0 | Logged in |
| `S06` | Errand detail (with signature 4-step progress stepper & money strip) | P0 | Poster, runner, viewer |
| `S07` | Post errand | P0 | Poster |
| `S08` | Payment return (polls `GET /tasks/:id` every 3s up to 60s) | P0 | Poster |
| `S09` | My errands | P0 | Logged in |
| `S10` | Payout account setup | P0 | Gated on first post/accept & Profile |
| `S11` | Profile | P0 | Logged in |
| `S12` | Report a problem | P1 | Poster, runner |
| `S13` | Student verification | P1 | Logged in |
| `S14` | Earnings | P1 | Logged in |

**State screens (`ST01`–`ST16`):** Covers skeleton loading (`ST01`), network offline (`ST02`), session expired (`ST03`), 5xx errors (`ST04`), 404 (`ST05`), empty feed/my-errands (`ST06`–`ST07`), payment failed/verifying (`ST08`–`ST09`), race-condition errand taken (`ST10`), payout account required (`ST11`), payout failed (`ST12`), account name not found (`ST13`), expired/disputed banners (`ST14`–`ST15`), and success confirmations (`ST16`).

---

## Novac Integration & Fallbacks

Confirmed on Day 1 against Novac's documentation:

| Need | Expected Capability | Fallback if Unsupported |
|---|---|---|
| Collect payment | One-time payment (hosted checkout / link / transfer account) with reference | Required for hackathon |
| Confirm payment | Verified webhook or verify-transaction endpoint | Poll verify endpoint from backend |
| Pay out to runner | Bank transfer / payout API | Record payout as `QUEUED` in ledger and display honestly in pitch |
| Refund | Refund / reversal endpoint | Pay refund out to poster's saved payout account (or `QUEUED`) |
| Verify account name | Bank account-resolve endpoint | Manual account-name entry with `name_verified: false` + stronger warning |
| Sandbox & fees | Test keys/cards + published collection/transfer fees | Request from organizers; adjust minimum price if fees are high |

> **Regulatory note:** For the hackathon, describe escrow as *"funds held by the payment provider until confirmation"* and treat formal licensing as a post-hackathon roadmap item.

---

## Frontend Setup & Design System

The frontend lives in [`Frontend/`](Frontend/) and is built with **React 19**, **Vite 8**, and **Tailwind CSS v4** (`@tailwindcss/vite`).

### Running locally

```bash
cd Frontend
npm install
npm run dev
```

Other scripts:
- `npm run build` — production build
- `npm run preview` — preview production bundle
- `npm run lint` — run ESLint

### Design Tokens
All UI colours, typography, spacing, radii, and component rules are defined in [`Frontend/skills/runr_design.md`](Frontend/skills/runr_design.md) and wired into [`Frontend/src/index.css`](Frontend/src/index.css):

- **Light theme only (v1):** High-contrast surfaces (`--bg: #F3FBF6`, `--surface: #FFFFFF`, `--border: #C6E2D2`, `--text: #0B1611`).
- **Brand & Money states (Electric Emerald & Cobalt):** Brand/Released electric emerald (`#00C853` with `#042312` ink; `#007A33` for text links), Escrow Held vivid cobalt (`#1D4ED8`), Problem/Dispute crimson (`#E11D48`) — always paired with icons and text labels.
- **Typography:** `Inter` (`font-body`) for body text, `Manrope` (`font-numbers` with `tabular-nums`) for `₦` amounts, plus `Plus Jakarta Sans`, `Bricolage Grotesque`, `Satoshi`, `Poppins`, `Montserrat`, `Geist`, `DM Sans`, and `DM Mono`.
- **Mobile-first:** Single column on mobile (centred `480px` column on wider screens), `48px` minimum tap targets (`--tap-min`), `12px` minimum text size.

---

## 3-Day Build Plan

- **Day 1 — Foundations:** Confirm Novac API capabilities; build DB schema, auth, bank/payout-account endpoints, task create/feed/detail, and shared API contract. Frontends build tokens, auth, feed, post form, detail, and my-errands against mocks.
- **Day 2 — Money & State (P0 Feature Freeze):** Integrate Novac one-time payment + idempotent webhook, atomic accept, submit, confirm, payout (+ `FAILED`/retry), and cancel/refund. Connect frontends to real API with full happy path working in sandbox.
- **Day 3 — Trust, Polish & Ship:** Add auto-release job, report-a-problem, and P1 items as time allows. Seed realistic demo data, deploy, record a backup video, and rehearse the 2-minute live end-to-end demo.

---

## Open Decisions

- Novac checkout style (redirect, inline, or payment link) and fee schedule.
- Final platform fee percentage (`10%` assumption vs lower/zero for demo) and price bounds (`₦200`–`₦20,000`).
- Approved school email domain for the verified-student badge (`S13`).
- Curated list of 6–8 campus meeting spots returned by `GET /config`.
- Hosting / deployment ownership and manual dispute reviewer assignment.
