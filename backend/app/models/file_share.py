from datetime import datetime

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKey,
    Integer,
    LargeBinary,
    String,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base


class FileShare(Base):
    __tablename__ = "file_shares"
    __table_args__ = (
        CheckConstraint(
            "permission IN ('view', 'download')",
            name="ck_file_shares_permission",
        ),
        UniqueConstraint(
            "file_id",
            "recipient_id",
            name="uq_file_shares_file_recipient",
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)

    file_id: Mapped[int] = mapped_column(
        ForeignKey("files.id", ondelete="CASCADE"),
        nullable=False,
    )
    owner_id: Mapped[str] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    recipient_id: Mapped[str] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )

    permission: Mapped[str] = mapped_column(String(16), nullable=False)

    wrapped_file_key: Mapped[bytes] = mapped_column(LargeBinary, nullable=False)
    ephemeral_public_key: Mapped[bytes] = mapped_column(LargeBinary, nullable=False)
    wrapping_salt: Mapped[bytes] = mapped_column(LargeBinary, nullable=False)
    wrapping_iv: Mapped[bytes] = mapped_column(LargeBinary, nullable=False)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    expires_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )

    revoked_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )