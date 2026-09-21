import base64

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.file import File
from app.models.file_key import FileKey
from app.schemas.file_key import FileKeyCreate, FileKeyResponse


router = APIRouter(
    prefix="/files",
    tags=["File Keys"],
)


@router.post("/{file_id}/key", response_model=FileKeyResponse)
def store_file_key(
    file_id: int,
    payload: FileKeyCreate,
    db: Session = Depends(get_db),
):
    # Make sure the file exists
    file = db.query(File).filter(
        File.id == file_id,
        File.is_deleted == False,
    ).first()

    if not file:
        raise HTTPException(
            status_code=404,
            detail="File not found",
        )

    # Don't allow multiple key records for the same file
    existing = db.query(FileKey).filter(
        FileKey.file_id == file_id
    ).first()

    if existing:
        raise HTTPException(
            status_code=409,
            detail="File key already exists",
        )

    file_key = FileKey(
        file_id=file_id,
        encrypted_dek=base64.b64decode(payload.encrypted_dek),
        key_wrap_iv=base64.b64decode(payload.key_wrap_iv),
        # salt=base64.b64decode(payload.salt),
        key_version=payload.key_version,
    )

    db.add(file_key)
    db.commit()
    db.refresh(file_key)

    return FileKeyResponse(
        file_id=file_id,
        encrypted_dek=payload.encrypted_dek,
        key_wrap_iv=payload.key_wrap_iv,
        # salt=payload.salt,
        key_version=payload.key_version,
    )


@router.get("/{file_id}/key", response_model=FileKeyResponse)
def get_file_key(
    file_id: int,
    db: Session = Depends(get_db),
):
    file_key = db.query(FileKey).filter(
        FileKey.file_id == file_id
    ).first()

    if not file_key:
        raise HTTPException(
            status_code=404,
            detail="File key not found",
        )

    return FileKeyResponse(
        file_id=file_id,
        encrypted_dek=base64.b64encode(
            file_key.encrypted_dek
        ).decode(),
        key_wrap_iv=base64.b64encode(
            file_key.key_wrap_iv
        ).decode(),
        # salt=base64.b64encode(
        #     file_key.salt
        # ).decode(),
        key_version=file_key.key_version,
    )