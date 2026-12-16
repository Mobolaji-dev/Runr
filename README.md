# Runr — Escrow-Backed Campus Errands (Frontend)

> **Get campus errands done without paying blind. Your money is only released when the job is done.**

Mobile-first frontend built with **React 19**, **Vite 8**, **Tailwind CSS v4**, and **React Router 7** inside [`Frontend/`](Frontend/).

---

## Quick Start

```bash
cd Frontend
npm install
npm run dev
```

- `npm run dev` — local dev server (`http://localhost:5173`)
- `npm run build` — production build
- `npm run lint` — ESLint check

*(Windows PowerShell: use `npm.cmd` if `npm.ps1` is blocked by execution policy.)*

---

## Current Frontend Progress

- **Onboarding & Auth:** Intro (`/start`) with progressive inline desktop signup (email → password with live rules → full name → phone) and 4-step mobile signup (`/signup/email`, `/signup/password`, `/signup/name`, `/signup/phone`), login (`/login`), and welcome loader (`/welcome`).
- **Dashboards & Profile:** Guest preview (`/guest-preview`), Requesting & Running dashboards (`/`), Browse marketplace (`/browse`), Active errands (`/my-errands`), and Profile (`/profile`) with mode switcher, customizable short dashboard display name, and Sign out.
- **Responsive Desktop Shell (`lg:`+):** Dark-emerald left sidebar (`DesktopSidebar.jsx`) with 1-click Requesting/Running switcher (replaces mobile bottom nav on desktop) + responsive grids for Market, Browse, and My Errands.
- **Errand Flow:** Post errand (`/post-errand`), Errand detail (`/errands/:id`), Runner accept & counteroffer (`/errands/:id/accepted`, `/errands/:id/counteroffer`, `/errands/:id/counteroffer-sent`), Sender runner offers (`/errands/:id/offers`), Counteroffer receipt confirmation (`/errands/:id/confirm-counteroffer`), and Runner assigned (`/errands/:id/assigned`).
- **Escrow, Tracking, Ratings & Tips:** Novac sandbox checkout (`/errands/:id/pay`), Sender live tracking (`/errands/:id/track`), Runner live tracking (`/errands/:id/run`), two-sided star-only ratings, and optional post-escrow tip flow.
- **Runner Payout Account & Gate:** Payout setup (`/payout-account`) with bank list, 10-digit account resolver, `"Is this you?"` confirmation, and an enforced gate blocking runners from accepting/negotiating until a payout account is saved.
- **Polish:** Direction-aware route transitions (`PageTransition.jsx`), tactile micro-animations, and custom Runr parcel favicon (`Frontend/public/favicon.svg`).

---

## Frontend Rules & Branch Notes

1. **Mock API Switch (`Frontend/src/config/apiMode.js`):**
   - Mock/sandbox mode is **ON by default** so the app runs standalone.
   - To point to a live API, create `Frontend/.env`:
     ```env
     VITE_USE_MOCK_API=false
     VITE_API_BASE_URL=http://localhost:8000
     ```
2. **Dev Auth Session (`Frontend/src/utils/authToken.js`):**
   - In `DEV`, tokens stay in memory only so refreshing resets to logged-out for easier testing.
3. **Money is Always Integer Kobo:**
   - All prices, fees, payouts, and tips use integer kobo (`₦2,000` = `200000`). Format with `formatNaira(kobo)`.
4. **Testing Shortcuts (Sandbox Mode):**
   - **Payout gate:** Switch to Running mode → Profile → Payout account (`/payout-account`) → click **Remove (test)**, then try accepting/negotiating an errand. Enter `0000000000` to trigger `ACCOUNT_NOT_FOUND`.
   - **Escrow & tracking:** Payment happens **after** choosing a runner (`/errands/:id/offers` → `/errands/:id/pay` → `/errands/:id/track` & `/errands/:id/run`).
5. **Routes & Styling:**
   - All route paths live in `Frontend/src/routes.js`.
   - Design tokens and self-hosted fonts (`Bricolage Grotesque`, `Inter`, `Manrope`) live in `Frontend/src/index.css` and `Frontend/skills/runr_design.md`.
   - `Frontend/src/api/apiClient.js` currently exposes `get` and `post` (sends `Authorization: Bearer <token>` and expects `{ "error": { "code", "message", "fields" } }` on errors).

---

## Screens & Endpoints Expected by the Frontend

| Screen | Route | API Module | Endpoint(s) & Payloads |
|---|---|---|---|
| Sign up | `/signup/*` | `authApi.js` | `POST /auth/signup` — `{ full_name, email, phone, password }` → `{ token, user }` |
| Log in | `/login` | `authApi.js` | `POST /auth/login` — `{ email, password }` → `{ token, user }` |
| Welcome & Home | `/welcome`, `/` | `dashboardApi.js` | `GET /me/dashboard` → `{ user, verified_runners_nearby, latest_open, attention }` |
| Browse | `/browse` | — | `GET /tasks?category=&verified_only=&limit=&cursor=` → `{ items, next_cursor }` |
| My Errands | `/my-errands` | — | `GET /me/tasks?state=active` → active errands list |
| Profile | `/profile` | `authApi.js`, `payoutApi.js` | `GET /me` (uses `user.display_name`, `user.has_payout_account`, `user.payout_account`) <br>`PATCH /me` — `{ display_name }` (optional custom short name) |
| Payout Setup | `/payout-account` | `payoutApi.js` | `GET /banks` → `[{ code, name }]` <br>`POST /me/payout-account/resolve` — `{ bank_code, account_number }` → `{ account_name }` <br>`POST` / `PUT /me/payout-account` — `{ bank_code, account_number, account_name, password? }` |
| Post Errand | `/post-errand` | — | `POST /tasks` — `{ title, description, category, price_kobo, meeting_point, dropoff_point, deadline }` |
| Errand Detail & Offers | `/errands/:id`, `/errands/:id/offers`, `/errands/:id/counteroffer` | — | `GET /tasks/:id`, `GET /tasks/:id/offers`, `POST /tasks/:id/offers`, `POST /tasks/:id/offers/:offerId/select`, `POST /tasks/:id/offers/:offerId/decline` |
| Escrow Checkout | `/errands/:id/pay` | `escrowApi.js` | `POST /tasks/:id/pay` — `{ runner_id, price_kobo }` → `{ task, payment }` |
| Sender Tracking | `/errands/:id/track` | `escrowApi.js`, `reviewsApi.js` | `GET /tasks/:id` (polled) <br>`POST /tasks/:id/confirm` (releases escrow) <br>`POST /tasks/:id/report` — `{ reason_code, details }` <br>`POST /tasks/:id/rating` — `{ runner_id, rating }` (1–5 stars, no comment) <br>`POST /tasks/:id/tip` — `{ runner_id, tip_kobo }` (separate payment) |
| Runner Tracking | `/errands/:id/run` | `escrowApi.js`, `reviewsApi.js` | `GET /tasks/:id` (polled) <br>`POST /tasks/:id/submit` (marks delivered) <br>`POST /tasks/:id/report` — `{ reason_code, details }` <br>`POST /tasks/:id/sender-rating` — `{ sender_name, rating }` (1–5 stars, no comment) |

---

## Cleanup Checklist (Remove After Backend Wiring)

Once the live backend and Novac integration are connected, remove these temporary frontend items:

1. **Remove the Requesting / Running (Runner vs Errand) mode switchers permanently:**
   - Remove the `Active mode` switcher in `Frontend/src/components/ui/DesktopSidebar.jsx`, the mode toggle in `Frontend/src/pages/account/ProfilePage.jsx`, and all `runr_preview_mode` / `runr-mode-change` local preview listeners once backend-driven roles/actions replace them.
2. **Remove all `novac_sandbox` / Sandbox UI labels, dropdowns, and test helpers:**
   - Strip all `Novac Sandbox` / `novac_sandbox` badges, simulation labels, and sandbox buttons across `EscrowPaymentPage.jsx`, `ErrandTrackingPage.jsx`, `RunnerTrackingPage.jsx`, `ConfirmCounterofferPage.jsx`, and `escrowApi.js`.
   - Remove the dev `Remove (test)` payout button in `PayoutAccountPage.jsx` and the `0000000000` mock trigger in `payoutApi.js`.
3. **Remove all frontend mock data & local demo stores:**
   - Delete `Frontend/src/api/mocks/` and `Frontend/src/data/demoErrands.js`.
   - Remove in-memory sandbox stores/maps (`SANDBOX_STORE` in `escrowApi.js`, `RUNNER_RATINGS` / `SENDER_RATINGS` in `reviewsApi.js`, `NIGERIAN_BANKS` / `sandboxPayoutAccount` in `payoutApi.js`, and dummy student SVG fallbacks in `Avatar.jsx` once real user avatars are returned).
   - Remove `Frontend/src/pages/dev/ComponentGalleryPage.jsx` and its `/dev/components` route if not needed in production.
