"""add OTP sent timestamp and make expiry nullable

Revision ID: 20260906_otp_sent_at
Revises: 1f1208064673
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "20260906_otp_sent_at"
down_revision: Union[str, Sequence[str], None] = "1f1208064673"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.alter_column(
        "users",
        "otp_expires_at",
        existing_type=sa.DateTime(timezone=True),
        nullable=True,
    )
    op.add_column("users", sa.Column("otp_sent_at", sa.DateTime(timezone=True), nullable=True))


def downgrade() -> None:
    op.drop_column("users", "otp_sent_at")
    op.alter_column(
        "users",
        "otp_expires_at",
        existing_type=sa.DateTime(timezone=True),
        nullable=False,
    )