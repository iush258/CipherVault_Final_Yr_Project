"""add attempted email to IDS events"""

from alembic import op
import sqlalchemy as sa


revision = "20261130_ids_email"
down_revision = "20261130_ids_events"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "ids_events",
        sa.Column("attempted_email", sa.String(length=255), nullable=True),
    )


def downgrade() -> None:
    op.drop_column("ids_events", "attempted_email")