import base64
import binascii
from datetime import datetime, timezone

from app.models.file import File
from app.models.file_share import FileShare
from app.schemas.share_schema import CreateShareRequest
from fastapi import APIRouter , Depends , HTTPException , Request
from pydantic import EmailStr
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.api.v1.deps import get_current_user
from app.database.session import get_db
from app.models.user import User
from urllib.parse import quote
from fastapi.responses import Response
from app.services.storage_service import StorageService
from app.services.ids_services import record_ids_event                                 
from app.services.integrity_service import verify_ciphertext_checksum

router = APIRouter(tags=["Shares"])

def record_share_violation(
    db: Session,
    request: Request,
    current_user: User,
    share_id: int,
    event_type: str,
    reason: str,
    severity: str = "medium",
) -> None:
    record_ids_event(
        db,
        event_type=event_type,
        severity=severity,
        source_ip=request.client.host if request.client else None,
        path=request.url.path,
        method=request.method,
        details="Share access was denied",
        user_id=current_user.id,
        context={
            "share_id": share_id,
            "reason": reason,
        },
    )


@router.get("/shares/recipient-key")
def get_recipient_key(
    email:EmailStr,
    request:Request,
    db:Session = Depends(get_db),
    current_user : User = Depends(get_current_user),
):

    recipient = (
        db.query(User)
        .filter(
            func.lower(User.email)== str(email).lower(),
            User.is_verified.is_(True),
        )
        .first()
    )

    lookup_succeeded = (
        recipient is not None and recipient.id != current_user.id
    )

    record_ids_event(
        db,
        event_type="recipient_key_lookup",
        severity="low",
        source_ip=request.client.host if request.client else None,
        path=request.url.path,
        method=request.method,
        details="Signed-in user requested a recipient public key",
        user_id=current_user.id,
        context={
            "result": "found" if lookup_succeeded else "not_found",
        },
    )

    if not lookup_succeeded:
        raise HTTPException(status_code=404, detail="Recipient Not Found")

    return {
        "recipient_id": recipient.id,
        "public_key": recipient.public_key,
    }

def decode_packet_field(value: str, field: str, expected_length: int | None = None) -> bytes:
    try:
        decoded = base64.b64decode(value, validate=True)
    except (binascii.Error, ValueError) as exc:
        raise HTTPException(status_code=400, detail=f"Invalid {field}") from exc

    if expected_length is not None and len(decoded) != expected_length:
        raise HTTPException(status_code=400, detail=f"Invalid {field} length")

    return decoded


def mark_expired_shares_revoked(
    db: Session,
    now: datetime | None = None,
) -> int:
    current_time = now or datetime.now(timezone.utc)
    expired_count = (
        db.query(FileShare)
        .filter(
            FileShare.revoked_at.is_(None),
            FileShare.expires_at <= current_time,
        )
        .update(
            {FileShare.revoked_at: current_time},
            synchronize_session=False,
        )
    )
    if expired_count:
        db.commit()
    return expired_count


@router.post("/files/{file_id}/shares", status_code=201)
def create_file_share(
    file_id: int,
    payload: CreateShareRequest,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    requested_expiry = payload.expires_at
    if (
        requested_expiry.tzinfo is None
        or requested_expiry.utcoffset() is None
    ):
        raise HTTPException(
            status_code=422,
            detail="Expiry must include a timezone",
        )

    expires_at = requested_expiry.astimezone(timezone.utc)
    now = datetime.now(timezone.utc)
    if expires_at <= now:
        raise HTTPException(
            status_code=422,
            detail="Expiry must be in the future",
        )

    file_record = (
        db.query(File)
        .filter(
            File.id == file_id,
            File.owner_id == current_user.id,
            File.is_deleted.is_(False),
        )
        .first()
    )
    if file_record is None:
        record_ids_event(
            db,
            event_type="share_modify_denied",
            severity="medium",
            source_ip=request.client.host if request.client else None,
            path=request.url.path,
            method=request.method,
            details="User attempted to create a share for an unavailable file",
            user_id=current_user.id,
            context={
                "file_id": file_id,
                "reason": "not_owner_or_file_missing",
            },
        )
        raise HTTPException(status_code=404, detail="File not found")

    recipient = (
        db.query(User)
        .filter(
            User.id == payload.recipient_id,
            User.is_verified.is_(True),
        )
        .first()
    )
    if recipient is None or recipient.id == current_user.id:
        raise HTTPException(status_code=404, detail="Recipient not found")

    wrapped_key = decode_packet_field(
        payload.wrapped_file_key, "wrapped file key", 48
    )
    ephemeral_public_key = decode_packet_field(
        payload.ephemeral_public_key, "ephemeral public key"
    )
    wrapping_salt = decode_packet_field(
        payload.wrapping_salt, "wrapping salt", 32
    )
    wrapping_iv = decode_packet_field(
        payload.wrapping_iv, "wrapping IV", 12
    )

    if not ephemeral_public_key or len(ephemeral_public_key) > 512:
        raise HTTPException(status_code=400, detail="Invalid ephemeral public key")

    share = (
        db.query(FileShare)
        .filter(
            FileShare.file_id == file_id,
            FileShare.recipient_id == recipient.id,
        )
        .first()
    )

    if (
        share is not None
        and share.revoked_at is None
        and share.expires_at > now
    ):
        raise HTTPException(
            status_code=409,
            detail="File is already shared with recipient",
        )

    if share is None:
        share = FileShare(
            file_id=file_id,
            owner_id=current_user.id,
            recipient_id=recipient.id,
            permission=payload.permission,
            expires_at=expires_at,
            wrapped_file_key=wrapped_key,
            ephemeral_public_key=ephemeral_public_key,
            wrapping_salt=wrapping_salt,
            wrapping_iv=wrapping_iv,
        )
        db.add(share)
    else:
        share.owner_id = current_user.id
        share.permission = payload.permission
        share.expires_at = expires_at
        share.wrapped_file_key = wrapped_key
        share.ephemeral_public_key = ephemeral_public_key
        share.wrapping_salt = wrapping_salt
        share.wrapping_iv = wrapping_iv
        share.revoked_at = None

    db.commit()
    db.refresh(share)

    return {
        "id": share.id,
        "file_id": share.file_id,
        "recipient_id": share.recipient_id,
        "permission": share.permission,
        "created_at": share.created_at,
        "expires_at": share.expires_at,
    }


@router.get("/shares/outgoing")
def list_outgoing_shares(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    now = datetime.now(timezone.utc)
    mark_expired_shares_revoked(db, now)
    rows = (
        db.query(FileShare , File , User)
        .join(File, FileShare.file_id == File.id)
        .join(User , FileShare.recipient_id == User.id)
        .filter(
            FileShare.owner_id == current_user.id,
            FileShare.revoked_at.is_(None),
            FileShare.expires_at > now,
            File.is_deleted.is_(False),
        )
        .all()
    )

    return [
        {
            "share_id": share.id,
            "file_id": file.id,
            "filename": file.original_filename,
            "recipient_id": recipient.id,
            "recipient_email": recipient.email,
            "permission": share.permission,
            "created_at": share.created_at,
            "expires_at": share.expires_at,
        }
        for share , file , recipient in rows
    ]



@router.get("/shares/incoming")
def list_incoming_shares(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    now = datetime.now(timezone.utc)
    mark_expired_shares_revoked(db, now)
    rows = (
        db.query(FileShare, File, User)
        .join(File, FileShare.file_id == File.id)
        .join(User, FileShare.owner_id == User.id)
        .filter(
            FileShare.recipient_id == current_user.id,
            FileShare.revoked_at.is_(None),
            FileShare.expires_at > now,
            File.is_deleted.is_(False),
        )
        .all()
    )

    return [
        {
            "share_id": share.id,
            "file_id": file.id,
            "filename": file.original_filename,
            "owner_email": owner.email,
            "permission": share.permission,
            "created_at": share.created_at,
            "expires_at": share.expires_at,
        }
        for share, file, owner in rows
    ]


def get_active_share(
    db: Session,
    share_id: int,
    current_user: User,
    request: Request,
) -> tuple[FileShare, File]:
    row = (
        db.query(FileShare, File)
        .join(File, File.id == FileShare.file_id)
        .filter(FileShare.id == share_id)
        .first()
    )

    if row is None:
        record_share_violation(
            db, request, current_user, share_id,
            "share_access_denied", "share_not_found",
        )
        raise HTTPException(status_code=404, detail="Share not found")

    share, file_record = row

    if share.recipient_id != current_user.id:
        record_share_violation(
            db, request, current_user, share_id,
            "share_access_denied", "not_recipient",
        )
        raise HTTPException(status_code=404, detail="Share not found")

    now = datetime.now(timezone.utc)
    expires_at = share.expires_at
    if expires_at.tzinfo is None or expires_at.utcoffset() is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    else:
        expires_at = expires_at.astimezone(timezone.utc)

    if expires_at <= now:
        if share.revoked_at is None:
            share.revoked_at = now
        record_share_violation(
            db, request, current_user, share_id,
            "expired_share_access", "share_expired",
        )
        raise HTTPException(status_code=404, detail="Share not found")

    if share.revoked_at is not None:
        record_share_violation(
            db, request, current_user, share_id,
            "revoked_share_access", "share_revoked",
        )
        raise HTTPException(status_code=404, detail="Share not found")

    if file_record.is_deleted:
        record_share_violation(
            db, request, current_user, share_id,
            "share_access_denied", "file_deleted",
        )
        raise HTTPException(status_code=404, detail="Share not found")

    return share, file_record




def get_active_download_share(
    db: Session,
    share_id: int,
    current_user: User,
    request: Request,
) -> tuple[FileShare, File]:
    share, file_record = get_active_share(
        db, share_id, current_user, request
    )

    if share.permission != "download":
        record_share_violation(
            db, request, current_user, share_id,
            "share_download_denied", "view_only_permission",
        )
        raise HTTPException(status_code=403, detail="Download is not permitted")

    return share, file_record

def get_share_access_info(share: FileShare, file_record: File) -> dict:
    return {
        "share_id": share.id,
        "file_id": file_record.id,
        "filename": file_record.original_filename,
        "mime_type": file_record.mime_type,
        "file_encryption_iv": base64.b64encode(
            file_record.encryption_iv
        ).decode("ascii"),
        "wrapped_file_key": base64.b64encode(
            share.wrapped_file_key
        ).decode("ascii"),
        "ephemeral_public_key": base64.b64encode(
            share.ephemeral_public_key
        ).decode("ascii"),
        "wrapping_salt": base64.b64encode(
            share.wrapping_salt
        ).decode("ascii"),
        "wrapping_iv": base64.b64encode(
            share.wrapping_iv
        ).decode("ascii"),
    }


@router.get("/shares/{share_id}/preview-info")
def get_shared_preview_info(
    share_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    share, file_record = get_active_share(
        db, share_id, current_user, request
    )
    return get_share_access_info(share, file_record)


@router.get("/shares/{share_id}/preview")
def preview_shared_ciphertext(
    share_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    _, file_record = get_active_share(
        db, share_id, current_user, request
    )
    result = StorageService.download_file(file_record.object_key)
    if not result["success"]:
        raise HTTPException(
            status_code=502,
            detail="Unable to retrieve encrypted file from storage",
        )

    if not verify_ciphertext_checksum(
        db,
        file_id=file_record.id,
        expected_checksum=file_record.checksum,
        ciphertext=result["data"],
        user_id=current_user.id,
        source_ip=request.client.host if request.client else None,
        path=request.url.path,
        method=request.method,
    ):
        raise HTTPException(
            status_code=502,
            detail="Stored ciphertext failed its integrity check",
        )

    return Response(
        content=result["data"],
        media_type="application/octet-stream",
    )


@router.get("/shares/{share_id}/download-info")
def get_shared_download_info(
    share_id:int,
    request: Request,
    db : Session = Depends(get_db),
    current_user : User = Depends(get_current_user),
):
    share, file_record = get_active_download_share(
        db, share_id, current_user, request
    )
    return get_share_access_info(share, file_record)



@router.get("/shares/{share_id}/download")
def download_shared_ciphertext(
    share_id : int,
    request: Request,
    db:Session = Depends(get_db),
    current_user : User = Depends(get_current_user),
):
    _, file_record = get_active_download_share(
        db, share_id, current_user, request
    )

    result = StorageService.download_file(file_record.object_key)
    if not result["success"]:
        raise HTTPException(
            status_code= 502,
            detail= "Unable to retrive encrpyted file from storage",
        )

    if not verify_ciphertext_checksum(
        db,
        file_id=file_record.id,
        expected_checksum=file_record.checksum,
        ciphertext=result["data"],
        user_id=current_user.id,
        source_ip=request.client.host if request.client else None,
        path=request.url.path,
        method=request.method,
    ):
        raise HTTPException(
            status_code=502,
            detail="Stored ciphertext failed its integrity check",
        )

    return Response(
        content=result["data"],
        media_type="application/octet-stream",
        headers={
            "Content-Disposition": (
                f"attachment; filename*=UTF-8''{quote(file_record.original_filename, safe='')}"
            )
        },
    )


@router.delete("/shares/{share_id}")
def revoke_share(
    share_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    share = (
        db.query(FileShare)
        .filter(FileShare.id == share_id)
        .first()
    )

    if share is None:
        record_share_violation(
            db, request, current_user, share_id,
            "share_modify_denied", "share_not_found",
        )
        raise HTTPException(status_code=404, detail="Share not found")

    if share.owner_id != current_user.id:
        record_share_violation(
            db, request, current_user, share_id,
            "share_modify_denied", "not_owner",
        )
        raise HTTPException(status_code=404, detail="Share not found")

    if share.revoked_at is None:
        share.revoked_at = datetime.now(timezone.utc)
        db.commit()

    return {"message": "Share revoked"}
