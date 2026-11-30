from sqlalchemy.orm import Session

from app.services.hash_service import HashService
from app.services.ids_services import record_ids_event


def verify_ciphertext_checksum(
    db: Session,
    *,
    file_id: int,
    expected_checksum: str,
    ciphertext: bytes,
    user_id: str,
    source_ip: str | None,
    path: str,
    method: str,
) -> bool:
    actual_checksum = HashService.sha256(ciphertext)

    if actual_checksum == expected_checksum:
        return True

    record_ids_event(
        db,
        event_type="ciphertext_integrity_mismatch",
        severity="high",
        source_ip=source_ip,
        path=path,
        method=method,
        details="Stored ciphertext failed its SHA-256 integrity check",
        user_id=user_id,
        context={
            "file_id": file_id,
            "reason": "checksum_mismatch",
        },
    )
    return False