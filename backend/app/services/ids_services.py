import logging
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException
from sqlalchemy import func, or_
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.models.ids_events import IDSEvent


logger = logging.getLogger(__name__)
BURST_WINDOW = timedelta(minutes=5)
THROTTLE_SECONDS = 300
MULTI_SIGNAL_TOTAL = 6
MULTI_SIGNAL_TYPES = 2

SINGLE_SIGNAL_THRESHOLDS = {
    "failed_login": 5,
    "otp_verification_failed": 5,
    "otp_resend_cooldown": 3,
    "recipient_key_lookup": 10,
    "share_access_denied": 3,
    "expired_share_access": 3,
    "revoked_share_access": 3,
    "share_download_denied": 3,
    "share_modify_denied": 3,
    "ciphertext_integrity_mismatch": 1,
    "honeypot_hit": 1,
}


def _identity_filter(source_ip: str | None, user_id: str | None):
    filters = []
    if source_ip:
        filters.append(IDSEvent.source_ip == source_ip)
    if user_id:
        filters.append(IDSEvent.user_id == user_id)
    return or_(*filters) if filters else None


def _record_burst_alert_if_needed(
    db: Session,
    source_ip: str | None,
    user_id: str | None,
) -> None:
    identity = _identity_filter(source_ip, user_id)
    if identity is None:
        return

    now = datetime.now(timezone.utc)
    since = now - BURST_WINDOW

    counts = (
        db.query(IDSEvent.event_type, func.count(IDSEvent.id))
        .filter(
            IDSEvent.created_at >= since,
            IDSEvent.event_type.in_(SINGLE_SIGNAL_THRESHOLDS),
            identity,
        )
        .group_by(IDSEvent.event_type)
        .all()
    )
    event_counts = {event_type: int(count) for event_type, count in counts}
    total_events = sum(event_counts.values())
    multiple_signals = (
        total_events >= MULTI_SIGNAL_TOTAL
        and len(event_counts) >= MULTI_SIGNAL_TYPES
    )
    single_threshold_crossed = any(
        event_counts.get(event_type, 0) >= threshold
        for event_type, threshold in SINGLE_SIGNAL_THRESHOLDS.items()
    )

    if not multiple_signals and not single_threshold_crossed:
        return

    existing_alert = (
        db.query(IDSEvent.id)
        .filter(
            IDSEvent.event_type == "ids_burst_alert",
            IDSEvent.created_at >= since,
            identity,
        )
        .first()
    )
    if existing_alert:
        return

    db.add(
        IDSEvent(
            event_type="ids_burst_alert",
            severity="critical" if multiple_signals else "high",
            source_ip=source_ip,
            path=None,
            method=None,
            details="Suspicious security-event burst detected",
            user_id=user_id,
            context={
                "window_minutes": 5,
                "event_counts": event_counts,
                "multiple_signals": multiple_signals,
                "throttle_seconds": THROTTLE_SECONDS,
            },
        )
    )

    try:
        db.commit()
    except SQLAlchemyError:
        db.rollback()
        logger.exception("Could not save IDS burst alert")


def enforce_ids_throttle(
    db: Session,
    *,
    source_ip: str | None,
    user_id: str | None,
) -> None:
    identity = _identity_filter(source_ip, user_id)
    if identity is None:
        return

    since = datetime.now(timezone.utc) - BURST_WINDOW
    active_alert = (
        db.query(IDSEvent.id)
        .filter(
            IDSEvent.event_type == "ids_burst_alert",
            IDSEvent.created_at >= since,
            identity,
        )
        .first()
    )

    if active_alert:
        raise HTTPException(
            status_code=429,
            detail="Requests are temporarily limited due to unusual activity",
            headers={"Retry-After": str(THROTTLE_SECONDS)},
        )


def record_ids_event(
    db: Session,
    event_type: str,
    severity: str,
    source_ip: str | None,
    path: str | None,
    method: str | None,
    details: str,
    attempted_email: str | None = None,
    user_id: str | None = None,
    context: dict | None = None,
) -> None:
    event = IDSEvent(
        event_type=event_type,
        severity=severity,
        source_ip=source_ip,
        path=path,
        method=method,
        details=details,
        attempted_email=attempted_email,
        user_id=user_id,
        context=context or {},
    )
    db.add(event)
    try:
        db.commit()
        _record_burst_alert_if_needed(db, source_ip, user_id)

    except SQLAlchemyError:
        db.rollback()
        logger.exception("Could not save IDS event: %s", event_type)