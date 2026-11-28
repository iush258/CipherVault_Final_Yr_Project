

import uuid as uuid_module
from datetime import datetime

from sqlalchemy import (
    String,
    Integer,
    BigInteger,
    Boolean,
    ForeignKey,
    DateTime,
)

from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from sqlalchemy import LargeBinary
# from app.models.folder import Folder


class File(Base):
    __tablename__ = "files"

    # =========================
    # Primary Key
    # =========================
    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True,
    )

    uuid: Mapped[uuid_module.UUID] = mapped_column(
        UUID(as_uuid=True),
        default=uuid_module.uuid4,
        unique=True,
        nullable=False,
    )

    owner_id: Mapped[str | None] = mapped_column(
        ForeignKey("users.id"),
        index=True,
        nullable=True,
    )

    # =========================
    # File Information
    # =========================
    original_filename: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )

    object_key: Mapped[str] = mapped_column(
        String(255),
        unique=True,
        nullable=False,
    )

    bucket_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    mime_type: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    size: Mapped[int] = mapped_column(
        BigInteger,
        nullable=False,
    )

    checksum: Mapped[str] = mapped_column(
        String(64),
        nullable=False,
    )

    encryption_iv: Mapped[bytes] = mapped_column(
    LargeBinary,
    nullable=False,
    )

    is_deleted: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )

    # =========================
    # Folder Relationship
    # =========================
    folder_id: Mapped[int] = mapped_column(
        ForeignKey("folders.id"),
        nullable=False,
    )

    folder: Mapped["Folder"] = relationship(
        "Folder",
        back_populates="files",
    )

    # =========================
    # Timestamps
    # =========================
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=datetime.utcnow,
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
    )