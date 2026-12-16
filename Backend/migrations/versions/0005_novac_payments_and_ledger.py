"""Add Novac payment attempts, internal task ledger, and payouts.

Revision ID: 0005_novac_payments_and_ledger
Revises: 0004_task_auto_release_at
Create Date: 2026-12-14
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision: str = "0005_novac_payments_and_ledger"
down_revision: Union[str, None] = "0004_task_auto_release_at"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

payment_status = postgresql.ENUM("PENDING", "SUCCESSFUL", "FAILED", name="task_payment_status", create_type=False)
payout_status = postgresql.ENUM("PENDING", "PROCESSING", "SUCCESSFUL", "FAILED", name="task_payout_status", create_type=False)
ledger_direction = postgresql.ENUM("DEBIT", "CREDIT", name="ledger_direction", create_type=False)


def upgrade() -> None:
    bind = op.get_bind()
    payment_status.create(bind, checkfirst=True)
    payout_status.create(bind, checkfirst=True)
    ledger_direction.create(bind, checkfirst=True)

    op.create_table(
        "task_payments",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("task_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("transaction_reference", sa.String(length=50), nullable=False),
        sa.Column("amount_kobo", sa.Integer(), nullable=False),
        sa.Column("status", payment_status, nullable=False),
        sa.Column("checkout_url", sa.Text(), nullable=True),
        sa.Column("checkout_started_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("paid_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(["task_id"], ["tasks.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("transaction_reference", name="uq_task_payments_reference"),
        sa.CheckConstraint("amount_kobo > 0", name="ck_task_payments_positive_amount"),
    )
    op.create_index("ix_task_payments_task_id", "task_payments", ["task_id"])
    op.create_index(
        "uq_task_payments_active_task", "task_payments", ["task_id"], unique=True,
        postgresql_where=sa.text("status IN ('PENDING', 'SUCCESSFUL')"),
    )

    op.create_table(
        "ledger_transactions",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("task_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("reference", sa.String(length=50), nullable=False),
        sa.Column("transaction_type", sa.String(length=32), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(["task_id"], ["tasks.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("reference", name="uq_ledger_transactions_reference"),
    )
    op.create_index("ix_ledger_transactions_task_id", "ledger_transactions", ["task_id"])

    op.create_table(
        "ledger_entries",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("transaction_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("account", sa.String(length=32), nullable=False),
        sa.Column("direction", ledger_direction, nullable=False),
        sa.Column("amount_kobo", sa.Integer(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(["transaction_id"], ["ledger_transactions.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.CheckConstraint("amount_kobo > 0", name="ck_ledger_entries_positive_amount"),
    )
    op.create_index("ix_ledger_entries_transaction_id", "ledger_entries", ["transaction_id"])

    op.create_table(
        "task_payouts",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("task_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("runner_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("reference", sa.String(length=50), nullable=False),
        sa.Column("amount_kobo", sa.Integer(), nullable=False),
        sa.Column("attempt_count", sa.Integer(), server_default="1", nullable=False),
        sa.Column("bank_code", sa.String(length=20), nullable=False),
        sa.Column("bank_name", sa.String(length=120), nullable=False),
        sa.Column("account_number", sa.String(length=32), nullable=False),
        sa.Column("account_name", sa.String(length=120), nullable=False),
        sa.Column("status", payout_status, nullable=False),
        sa.Column("provider_message", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(["runner_id"], ["users.id"]),
        sa.ForeignKeyConstraint(["task_id"], ["tasks.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("reference", name="uq_task_payouts_reference"),
        sa.CheckConstraint("amount_kobo > 0", name="ck_task_payouts_positive_amount"),
        sa.CheckConstraint("attempt_count > 0", name="ck_task_payouts_positive_attempt_count"),
    )
    op.create_index("ix_task_payouts_task_id", "task_payouts", ["task_id"])
    op.create_index(
        "uq_task_payouts_active_task", "task_payouts", ["task_id"], unique=True,
        postgresql_where=sa.text("status IN ('PENDING', 'PROCESSING', 'SUCCESSFUL')"),
    )

    op.create_table(
        "runner_payout_accounts",
        sa.Column("runner_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("bank_code", sa.String(length=20), nullable=False),
        sa.Column("bank_name", sa.String(length=120), nullable=False),
        sa.Column("account_number", sa.String(length=32), nullable=False),
        sa.Column("account_name", sa.String(length=120), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(["runner_id"], ["users.id"]),
        sa.PrimaryKeyConstraint("runner_id"),
    )


def downgrade() -> None:
    op.drop_table("runner_payout_accounts")
    op.drop_index("uq_task_payouts_active_task", table_name="task_payouts")
    op.drop_index("ix_task_payouts_task_id", table_name="task_payouts")
    op.drop_table("task_payouts")
    op.drop_index("ix_ledger_entries_transaction_id", table_name="ledger_entries")
    op.drop_table("ledger_entries")
    op.drop_index("ix_ledger_transactions_task_id", table_name="ledger_transactions")
    op.drop_table("ledger_transactions")
    op.drop_index("uq_task_payments_active_task", table_name="task_payments")
    op.drop_index("ix_task_payments_task_id", table_name="task_payments")
    op.drop_table("task_payments")
    bind = op.get_bind()
    ledger_direction.drop(bind, checkfirst=True)
    payout_status.drop(bind, checkfirst=True)
    payment_status.drop(bind, checkfirst=True)
