import logging

from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.models.ids_events import IDSEvent


logger = logging.getLogger(__name__)


def record_ids_event(
        db:Session,
        event_type:str,
        severity:str,
        source_ip:str | None,
        path:str | None,
        method : str | None,
        details : str , 
        attempted_email: str | None = None,
        ) -> None :
    event = IDSEvent(
        event_type = event_type,
        severity = severity,
        source_ip = source_ip,
        path = path,
        method = method,
        details = details,
        attempted_email= attempted_email,
    )
    db.add(event)
    try:
        db.commit()
    except SQLAlchemyError:
        db.rollback()
        logger.exception("Could not save IDS event: %s", event_type)
