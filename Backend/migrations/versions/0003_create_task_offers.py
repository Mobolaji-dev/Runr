"""Create task acceptance offers.

Revision ID: 0003_create_task_offers
Revises: 0002_create_tasks
Create Date: 2026-12-14
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision: str = "0003_create_task_offers"
down_revision: Union[str, None] = "0002_create_tasks"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


offer_type = postgresql.ENUM("ACCEPTANCE", name="task_offer_type", create_type=False)
offer_status = postgresql.ENUM(
    "PENDING", "DECLINED", "SELECTED", "NOT_SELECTED", name="task_offer_status", create_type=False
)


def upgrade() -> None:
    bind = op.get_bind()
    offer_type.create(bind, checkfirst=True)
    offer_status.create(bind, checkfirst=True)
    op.create_table(
        "task_offers",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("task_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("runner_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("amount_kobo", sa.Integer(), nullable=False),
        sa.Column("offer_type", offer_type, nullable=False),
        sa.Column("status", offer_status, nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(["runner_id"], ["users.id"]),
        sa.ForeignKeyConstraint(["task_id"], ["tasks.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("task_id", "runner_id", name="uq_task_offers_task_runner"),
    )
    op.create_index("ix_task_offers_task_id", "task_offers", ["task_id"])
    op.create_index("ix_task_offers_runner_id", "task_offers", ["runner_id"])


def downgrade() -> None:
    op.drop_index("ix_task_offers_runner_id", table_name="task_offers")
    op.drop_index("ix_task_offers_task_id", table_name="task_offers")
    op.drop_table("task_offers")
    offer_status.drop(op.get_bind(), checkfirst=True)
    offer_type.drop(op.get_bind(), checkfirst=True)
