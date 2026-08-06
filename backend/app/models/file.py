# import uuid
# from datetime import datetime

# from sqlalchemy import (
#     String,
#     Integer,
#     BigInteger,
#     ForeignKey,
#     DateTime,
# )
# from sqlalchemy.dialects.postgresql import UUID
# from sqlalchemy.orm import Mapped, mapped_column, relationship

# from app.database.base import Base


# class File(Base):
#     __tablename__ = "files"

#     id: Mapped[int] = mapped_column(
#         Integer,
#         primary_key=True,
#         autoincrement=True,
#     )

#     uuid: Mapped[uuid.UUID] = mapped_column(
#         UUID(as_uuid=True),
#         default=uuid.uuid4,
#         unique=True,
#         nullable=False,
#     )

#     original_filename: Mapped[str] = mapped_column(
#         String(255),
#         nullable=False,
#     )

#     object_key: Mapped[str] = mapped_column(
#         String(255),
#         unique=True,
#         nullable=False,
#     )

#     bucket_name: Mapped[str] = mapped_column(
#         String(100),
#         nullable=False,
#     )

#     mime_type: Mapped[str] = mapped_column(
#         String(100),
#         nullable=False,
#     )

#     size: Mapped[int] = mapped_column(
#         BigInteger,
#         nullable=False,
#     )

#     checksum: Mapped[str] = mapped_column(
#         String(64),
#         nullable=False,
#     )

#     folder_id: Mapped[int] = mapped_column(
#         ForeignKey("folders.id"),
#         nullable=False,
#     )

#     created_at: Mapped[datetime] = mapped_column(
#         DateTime,
#         default=datetime.utcnow,
#     )

#     updated_at: Mapped[datetime] = mapped_column(
#         DateTime,
#         default=datetime.utcnow,
#         onupdate=datetime.utcnow,
#     )

# folder = relationship(
#     "Folder",
#     back_populates="files",
# )

import uuid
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

    uuid: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        default=uuid.uuid4,
        unique=True,
        nullable=False,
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