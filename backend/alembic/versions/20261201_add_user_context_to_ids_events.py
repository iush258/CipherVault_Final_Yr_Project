"""add user and context fields to IDS events"""

from alembic import op
import sqlalchemy as sa


revision = "20261201_ids_user_context"
down_revision = "20261130_ids_email"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "ids_events",
        sa.Column(
            "user_id",
            sa.String(),
            sa.ForeignKey("users.id", ondelete="SET NULL"),
            nullable=True,
        ),
    )
    op.create_index(
        "ix_ids_events_user_id",
        "ids_events",
        ["user_id"],
    )
    op.add_column(
        "ids_events",
        sa.Column(
            "context",
            sa.JSON(),
            server_default=sa.text("'{}'::json"),
            nullable=False,
        ),
    )


def downgrade() -> None:
    op.drop_column("ids_events", "context")
    op.drop_index("ix_ids_events_user_id", table_name="ids_events")
    op.drop_column("ids_events", "user_id")