# Runr — Escrow-Backed Campus Errands (Frontend)

> **Get campus errands done without paying blind. Your money is only released when the job is done.**

Runr is a mobile-first campus errands marketplace where **payment is held in escrow via Novac** after a sender chooses a runner, and released only once both parties confirm delivery.

Built with **React 19**, **Vite 8**, **Tailwind CSS v4**, **React Router 7**, and **Lucide Icons**.

---

## Current Progress

### Implemented (Working in Sandbox / Mock Mode)
- **Onboarding & Auth:** Intro hero (`/start`), 4-step signup (`/signup/email`, `/signup/password`, `/signup/name`, `/signup/phone`), login (`/login`), and server-driven loading welcome screen (`/welcome`) with fading street wisdom.
- **Dashboards & Mode Switching:** Guest marketplace preview (`/guest-preview`), Requesting & Running dashboards (`/`), Browse marketplace (`/browse`) with sender preview cards & star ratings, verified runner cards with star ratings, and Profile (`/profile`) with mode switcher + Sign out.
- **Errand Posting, Offers & Negotiation:** Post errand (`/post-errand`), Errand detail (`/errands/:id`), Runner accept/counteroffer flow (`/errands/:id/counteroffer`, `/errands/:id/accepted`, `/errands/:id/counteroffer-sent`), Sender runner offers (`/errands/:id/offers`), printed-receipt counteroffer confirmation (`/errands/:id/confirm-counteroffer`), and Runner assigned (`/errands/:id/assigned`).
- **Escrow Checkout, Live Tracking & Tips (Novac Sandbox):**
  - Escrow payment checkout (`/errands/:id/pay`) triggered after accepting a runner.
  - Two-party live tracking dashboards: Sender view (`/errands/:id/track`) and Runner view (`/errands/:id/run`) with `MoneyStrip`, `ProgressStepper`, inline `NB:` notes, and two-party release check.
  - Post-completion **star-only ratings** (sender rates runner → updates homepage verified runner stars; runner rates sender → updates marketplace sender rating).
  - Optional **post-escrow tip** via a separate Novac sandbox payment flow when releasing funds.
- **My Errands:** Detailed **Active errands** view (`/my-errands`) without the old Requesting/Running pill toggle.
- **Runner Payout Account & Gate:** Payout setup screen (`/payout-account`) with bank selector, 10-digit NUBAN input, automatic account-name resolver + `"Is this you?"` confirmation checkbox, Profile/Home links, and an enforced gate blocking runners from accepting or negotiating errands until a payout account is saved.

### Pending Backend Integration
- Replacing mock API responses with live backend endpoints (`VITE_USE_MOCK_API=false`).
- Real Novac hosted checkout / webhook confirmation for escrow charges, runner payouts, and optional tips.
- Real bank account resolution (`POST /me/payout-account/resolve`) and payout persistence (`PUT /me/payout-account`).
- Real-time status sync (polling or WebSocket) between sender and runner tracking screens.

---

## Quick Start

```bash
cd Frontend
npm install
npm run dev
```

| Script | Description |
|---|---|
| `npm run dev` | Start Vite dev server (default `http://localhost:5173`) |
| `npm run build` | Build production bundle (`dist/`) |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint |

> **Windows PowerShell note:** If PowerShell blocks `npm.ps1` due to execution policy, use `npm.cmd` (e.g. `npm.cmd run dev`, `npm.cmd run build`).

---

## Important Notes for Devs Using This Branch

1. **Mock API is ON by default** (`src/config/apiMode.js`):
   - The app runs completely standalone without a backend using in-memory mocks and sandbox flows.
   - To connect to the real backend, create `Frontend/.env`:
     ```env
     VITE_USE_MOCK_API=false
     VITE_API_BASE_URL=https://your-api-base-url
     ```
2. **Dev sessions do NOT persist across browser refresh** (`src/utils/authToken.js` & `src/api/mocks/mockStore.js`):
   - In `DEV` mode, auth tokens are intentionally kept in memory so refreshing the page always resets to logged-out for easier flow testing.
   - Production builds use normal storage.
3. **Money is always integer kobo:**
   - Never use floating-point naira in state or payloads (e.g. `₦2,000` = `200000`). Use `formatNaira(kobo)` from `src/utils/formatNaira.js`.
4. **Testing the Runner Payout Gate:**
   - The seeded demo user (`Ayo Adeyemi`) starts with a saved GTBank account.
   - To test the gate, switch to **Running** mode in **Profile**, open **Payout account** (`/payout-account`), and click **Remove (test)** — then try accepting or negotiating any errand.
   - Enter `0000000000` as the 10-digit account number to test the `ACCOUNT_NOT_FOUND` state.
5. **Testing Escrow, Tracking & Tips:**
   - Payment happens **after** choosing a runner (not when posting an errand).
   - From `/errands/:id/offers`, choose a runner (or confirm a counteroffer receipt) → **Proceed to pay** (`/errands/:id/pay`) → complete sandbox payment → track on `/errands/:id/track` (sender) and `/errands/:id/run` (runner).
6. **Direct Preview Routes:**
   - `/start` (Intro), `/login`, `/welcome` (standalone welcome preview), `/guest-preview`, `/payout-account`, `/dev/components`.
   - All route paths are centralized in `src/routes.js` — never hardcode route strings in components.

---

## API Modules for Backend Wiring

All API calls live under `Frontend/src/api/` and go through `apiClient` (`src/api/apiClient.js`):

| Module | Responsibilities / Expected Endpoints |
|---|---|
| `authApi.js` | `POST /auth/signup`, `POST /auth/login`, `GET /me` |
| `dashboardApi.js` | `GET /me/dashboard` (also prefetched during `/welcome`) |
| `escrowApi.js` | Escrow charge init (`POST /tasks/:id/escrow/pay`), runner submit (`POST /tasks/:id/submit`), sender confirm & release (`POST /tasks/:id/confirm`), optional tip charge (`POST /tasks/:id/tip`), live tracking state (`GET /tasks/:id/tracking`) |
| `payoutApi.js` | `GET /banks`, `POST /me/payout-account/resolve`, `POST` / `PUT /me/payout-account` |
| `reviewsApi.js` | Star-only ratings for runners and senders (`POST /tasks/:id/review`) |

> **Note:** `src/api/apiClient.js` currently exposes `apiClient.get` and `apiClient.post`. Add `apiClient.put` / `apiClient.patch` there if the backend enforces `PUT` on `/me/payout-account`.

---

## Design System & Fonts

- **Tokens:** Defined in `Frontend/src/index.css` and documented in `Frontend/skills/runr_design.md`.
- **Palette (Electric Emerald & Cobalt, light-mode v1):**
  - Surfaces: `--bg: #F3FBF6`, `--surface: #FFFFFF`, `--border: #C6E2D2`, `--text: #0B1611`
  - Brand / Released: `--primary: #00C853` (`--on-primary: #042312`, `--primary-link: #007A33`)
  - Escrow Held: `--held: #1D4ED8` · Problem / Dispute: `--problem: #E11D48`
- **Fonts (Self-hosted via `@fontsource`, no CDN required):**
  - Display headings: `Bricolage Grotesque` (`font-bricolage`)
  - Body text: `Inter` (`font-body`)
  - Currency & account numbers: `Manrope` (`font-numbers` with `tabular-nums`)
- **Layout:** Mobile-first single column (`max-w-app` centred `480px` shell), `48px` minimum tap targets (`min-h-tap`).
