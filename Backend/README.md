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
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```

The initial scaffold exposes `/health`; product routes will be added against the supplied contract. Novac checkout, webhook, payout, refund, and account-resolution behavior must be verified from the provider documentation before implementing those calls.

## Branch workflow

Work on `backend`, pull before starting a work session, and push backend changes to this branch. Merge to `main` only after the team agrees the feature works with the frontend.
