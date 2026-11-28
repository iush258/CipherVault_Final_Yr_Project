"""Add ownership columns to files and folders.

Existing records remain unassigned because the database has no reliable way
to determine which user owns data created before ownership was tracked.
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "20261128_file_folder_owners"
down_revision: Union[str, Sequence[str], None] = "20260906_otp_sent_at"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "folders",
        sa.Column("owner_id", sa.String(), nullable=True),
    )
    op.create_foreign_key(
        "fk_folders_owner_id_users",
        "folders",
        "users",
        ["owner_id"],
        ["id"],
    )
    op.create_index("ix_folders_owner_id", "folders", ["owner_id"])

    op.add_column(
        "files",
        sa.Column("owner_id", sa.String(), nullable=True),
    )
    op.create_foreign_key(
        "fk_files_owner_id_users",
        "files",
        "users",
        ["owner_id"],
        ["id"],
    )
    op.create_index("ix_files_owner_id", "files", ["owner_id"])


def downgrade() -> None:
    op.drop_index("ix_files_owner_id", table_name="files")
    op.drop_constraint("fk_files_owner_id_users", "files", type_="foreignkey")
    op.drop_column("files", "owner_id")

    op.drop_index("ix_folders_owner_id", table_name="folders")
    op.drop_constraint("fk_folders_owner_id_users", "folders", type_="foreignkey")
    op.drop_column("folders", "owner_id")
