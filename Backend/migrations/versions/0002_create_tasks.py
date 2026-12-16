"""Create errand task table.

Revision ID: 0002_create_tasks
Revises: 0001_create_users
Create Date: 2026-12-14
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision: str = "0002_create_tasks"
down_revision: Union[str, None] = "0001_create_users"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


task_category = postgresql.ENUM(
    "PICKUP_DELIVERY", "PRINTING", "SHOPPING", "QUEUEING", "OTHER", name="task_category", create_type=False
)
task_status = postgresql.ENUM(
    "PENDING_PAYMENT",
    "OPEN",
    "ACCEPTED",
    "SUBMITTED",
    "COMPLETED",
    "CANCELLED",
    "DISPUTED",
    "REFUNDED",
    "EXPIRED",
    name="task_status",
    create_type=False,
)


def upgrade() -> None:
    bind = op.get_bind()
    task_category.create(bind, checkfirst=True)
    task_status.create(bind, checkfirst=True)
    op.create_table(
        "tasks",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("poster_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("runner_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("title", sa.String(length=80), nullable=False),
        sa.Column("description", sa.Text(), nullable=False),
        sa.Column("category", task_category, nullable=False),
        sa.Column("price_kobo", sa.Integer(), nullable=False),
        sa.Column("fee_kobo", sa.Integer(), nullable=False),
        sa.Column("meeting_point", sa.String(length=120), nullable=False),
        sa.Column("deadline", sa.DateTime(timezone=True), nullable=False),
        sa.Column("status", task_status, nullable=False),
        sa.Column("accepted_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("submitted_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("completed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(["poster_id"], ["users.id"]),
        sa.ForeignKeyConstraint(["runner_id"], ["users.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_tasks_poster_id", "tasks", ["poster_id"])
    op.create_index("ix_tasks_status_created_at", "tasks", ["status", "created_at"])


def downgrade() -> None:
    op.drop_index("ix_tasks_status_created_at", table_name="tasks")
    op.drop_index("ix_tasks_poster_id", table_name="tasks")
    op.drop_table("tasks")
    task_status.drop(op.get_bind(), checkfirst=True)
    task_category.drop(op.get_bind(), checkfirst=True)
