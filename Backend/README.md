# Runr Backend

FastAPI backend for the Runr campus errands app. This folder is the backend implementation on the `backend` branch; the product contract remains in the Runr PRD v2 and Screen Specification supplied by the team.

## Design

Keep the HTTP layer thin and organize backend work by domain:

```text
app/
  api/v1/          HTTP routers and request/response mapping
  core/            configuration, security, and shared application setup
  db/              async database engine and session lifecycle
  models/          SQLAlchemy persistence models
  repositories/    focused database access
  schemas/         Pydantic API schemas
  services/        use cases and transaction boundaries
  providers/novac/ Novac adapter; provider calls stay behind this boundary
  workers/         auto-release and reconciliation jobs
```

Task transitions, payout state, and ledger movements are separate concerns. Money is stored as integer kobo. Routes must derive `allowed_actions` from the authenticated user and task state. Never trust a checkout return URL as payment confirmation.

## Local setup

Use Python 3.12 or newer.

```bash
cd Backend
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-dev.txt
test -f .env || cp .env.example .env
```

The current backend foundation exposes `/health`, authentication, `/me`, `/config`, and the first task-draft/feed/detail routes. Supabase Auth owns credentials, password security, and access tokens; Runr stores the application profile. Signup requires `full_name`, `email`, `phone`, and `password`; phone number punctuation is normalized, while an international `+` prefix is preserved when supplied. Database migrations create the profile and task tables.

Frontend request and response shapes for the implemented authentication endpoints are in [`contracts/`](contracts/README.md).

Set `SUPABASE_URL` to the project root (for example, `https://<project-ref>.supabase.co`, without `/rest/v1`) and `SUPABASE_PUBLISHABLE_KEY` from the Supabase project API settings. Keep the publishable key in `.env`; never use or expose a service-role key in this app. For the hackathon flow, turn off **Confirm email** under Supabase Authentication settings so signup returns a session immediately. The request schema validates email format, requires a phone number, and checks passwords for at least eight characters, one letter, and one number. Supabase Auth still hashes and verifies passwords; Runr does not store them. Email ownership is not verified in this test flow, so turn confirmation back on before a public launch.

`DATABASE_URL` points to the PostgreSQL database for Runr profiles. It can use local PostgreSQL or the Supabase project's database connection string. For local networks without IPv6, choose **Session pooler** in the Supabase Connect panel and copy that connection string into `.env`; the direct database endpoint may require IPv6. Keep the database password private. Standard `postgresql://` URLs are adapted to the asyncpg driver used by the app, including the common `sslmode` option. Use session mode for migrations; transaction mode is for short-lived/serverless connections.

Apply the profile migration before starting the API:

```bash
alembic upgrade head
uvicorn app.main:app --reload
```

Set `CORS_ORIGINS` in `.env` to a comma-separated list of frontend origins (for example, `http://localhost:5173,http://127.0.0.1:5173`). Include only the scheme, host, and port, with no route path. The API uses this list for browser CORS and preflight requests; add the deployed frontend's exact origin when deploying.

Run the backend test suite from the repository root (after installing dependencies in `Backend/.venv`):

```bash
Backend/.venv/bin/python -m pytest
```

Novac checkout, payment verification, runner payout-account, and payout routes are implemented. See [`contracts/payments-implemented.md`](contracts/payments-implemented.md) for exact requests and responses. Set `NOVAC_PUBLIC_KEY` for hosted checkout initiation and `NOVAC_SECRET_KEY` for payment verification, bank verification, and payouts. Configure `NOVAC_CHECKOUT_REDIRECT_URL`; use Novac test credentials first. `NOVAC_API_KEY` remains a deprecated fallback for the secret key only. The NGN amount unit still needs confirmation against the Novac test environment. Webhooks, automatic scheduled release, and refunds are not implemented yet.

## Branch workflow

Work on `backend` and pull before starting a work session. Keep changes local for review; push only after the backend engineer has reviewed and approved them. Merge to `main` only after the team agrees the feature works with the frontend.
