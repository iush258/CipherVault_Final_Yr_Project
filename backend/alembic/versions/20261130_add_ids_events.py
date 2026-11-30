"""add IDS events table

Revision ID: 20261130_ids_events
Revises: 20261129_share_expiry
"""

from alembic import op
import sqlalchemy as sa


revision = "20261130_ids_events"
down_revision = "20261129_share_expiry"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "ids_events",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("event_type", sa.String(length=64), nullable=False),
        sa.Column("severity", sa.String(length=16), nullable=False),
        sa.Column("source_ip", sa.String(length=45), nullable=True),
        sa.Column("path", sa.String(length=512), nullable=True),
        sa.Column("method", sa.String(length=10), nullable=True),
        sa.Column("details", sa.Text(), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_ids_events_created_at", "ids_events", ["created_at"])
    op.create_index("ix_ids_events_source_ip", "ids_events", ["source_ip"])


def downgrade() -> None:
    op.drop_index("ix_ids_events_source_ip", table_name="ids_events")
    op.drop_index("ix_ids_events_created_at", table_name="ids_events")
    op.drop_table("ids_events")