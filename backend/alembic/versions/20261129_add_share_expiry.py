"""add expiry to file shares

Revision ID: 20261129_share_expiry
Revises: eb0659a08695
Create Date: 2026-11-29
"""

from alembic import op
import sqlalchemy as sa


revision = "20261129_share_expiry"
down_revision = "eb0659a08695"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "file_shares",
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=True),
    )

    op.execute(
        sa.text(
            """
            UPDATE file_shares
            SET expires_at = CASE
                WHEN revoked_at IS NULL
                    THEN CURRENT_TIMESTAMP + INTERVAL '7 days'
                ELSE revoked_at
            END
            """
        )
    )

    op.alter_column(
        "file_shares",
        "expires_at",
        existing_type=sa.DateTime(timezone=True),
        nullable=False,
    )


def downgrade() -> None:
    op.drop_column("file_shares", "expires_at")