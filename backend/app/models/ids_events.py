from sqlalchemy import Column, DateTime, Index, Integer, String, Text
from sqlalchemy.sql import func

from app.database.base import Base


class IDSEvent(Base):
    __tablename__ = "ids_events"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    event_type = Column(String(64), nullable=False)
    severity = Column(String(16), nullable=False)
    source_ip = Column(String(45), nullable=True)
    path = Column(String(512), nullable=True)
    method = Column(String(10), nullable=True)
    details = Column(Text, nullable=False)
    attempted_email = Column(String(255), nullable=True)
    created_at = Column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )


Index("ix_ids_events_created_at", IDSEvent.created_at)
Index("ix_ids_events_source_ip", IDSEvent.source_ip)
