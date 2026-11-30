from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.api.v1.deps import get_current_user
from app.database.session import get_db
from app.models.ids_events import IDSEvent
from app.models.user import User


router = APIRouter(prefix="/ids", tags=["IDS"])

OTP_EVENT_TYPES = {
    "otp_verification_failed",
    "otp_resend_cooldown",
}

SHARE_DENIAL_EVENT_TYPES = {
    "share_access_denied",
    "expired_share_access",
    "revoked_share_access",
    "share_download_denied",
    "share_modify_denied",
}


@router.get("/me")
def get_my_ids_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    since = datetime.now(timezone.utc) - timedelta(days=30)
    user_events = db.query(IDSEvent).filter(
        IDSEvent.user_id == current_user.id,
        IDSEvent.created_at >= since,
    )

    grouped_counts = (
        db.query(IDSEvent.event_type, func.count(IDSEvent.id))
        .filter(
            IDSEvent.user_id == current_user.id,
            IDSEvent.created_at >= since,
        )
        .group_by(IDSEvent.event_type)
        .all()
    )
    counts = {event_type: int(count) for event_type, count in grouped_counts}
    total_events = sum(counts.values())
    otp_events = sum(counts.get(event_type, 0) for event_type in OTP_EVENT_TYPES)
    share_denials = sum(
        counts.get(event_type, 0) for event_type in SHARE_DENIAL_EVENT_TYPES
    )
    integrity_alerts = counts.get("ciphertext_integrity_mismatch", 0)
    high_severity_events = user_events.filter(
        IDSEvent.severity.in_(["high", "critical"])
    ).count()

    recent_events = (
        user_events
        .order_by(IDSEvent.created_at.desc())
        .limit(8)
        .all()
    )

    return {
        "periodDays": 30,
        "metrics": {
            "securityEvents": total_events,
            "failedLogins": counts.get("failed_login", 0),
            "otpEvents": otp_events,
            "shareDenials": share_denials,
            "integrityAlerts": integrity_alerts,
            "highSeverityEvents": high_severity_events,
        },
        "events": [
            {
                "id": event.id,
                "eventType": event.event_type,
                "severity": event.severity,
                "details": event.details,
                "path": event.path,
                "sourceIp": event.source_ip,
                "createdAt": (
                    event.created_at.isoformat()
                    if event.created_at
                    else None
                ),
            }
            for event in recent_events
        ],
    }
