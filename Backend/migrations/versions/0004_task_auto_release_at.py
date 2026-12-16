"""Record when submitted tasks become eligible for auto-release.

Revision ID: 0004_task_auto_release_at
Revises: 0003_create_task_offers
Create Date: 2026-12-14
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0004_task_auto_release_at"
down_revision: Union[str, None] = "0003_create_task_offers"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("tasks", sa.Column("auto_release_at", sa.DateTime(timezone=True), nullable=True))


def downgrade() -> None:
    op.drop_column("tasks", "auto_release_at")
