from sqlalchemy import Column, Integer, LargeBinary, ForeignKey, DateTime
from sqlalchemy.sql import func

from app.database.base import Base


class FileKey(Base):
    __tablename__ = "file_keys"

    id = Column(Integer, primary_key=True, index=True)

    file_id = Column(
        Integer,
        ForeignKey("files.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
        index=True,
    )

    encrypted_dek = Column(
        LargeBinary,
        nullable=False,
    )

    key_wrap_iv = Column(
        LargeBinary,
        nullable=False,
    )

    # salt = Column(
    #     LargeBinary,
    #     nullable=False,
    # )

    key_version = Column(
        Integer,
        nullable=False,
        default=1,
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )