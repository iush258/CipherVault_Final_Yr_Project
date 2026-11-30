from fastapi import APIRouter, UploadFile, File, Depends, Form, HTTPException , Request
from sqlalchemy.orm import Session
from fastapi.responses import Response
from typing import List

from app.services.integrity_service import verify_ciphertext_checksum
from app.database.session import get_db
from app.models import Folder
from app.models.user import User
from app.repositories.file_repository import FileRepository
from app.services.file_service import FileService
from app.schemas.file_schema import UploadResponse
from app.api.v1.deps import get_current_user
import base64

router = APIRouter(prefix="/files", tags=["Files"])

def get_or_create_default_folder(db: Session, owner_id: str) -> Folder:
    folder = (
        db.query(Folder)
        .filter(
            Folder.name == "root",
            Folder.owner_id == owner_id,
        )
        .first()
    )

    if folder is not None:
        return folder

    new_folder = Folder(name="root", owner_id=owner_id)

    db.add(new_folder)
    db.commit()
    db.refresh(new_folder)
    
    return new_folder

# 1. GET ALL FILES
@router.get("/", response_model=List[UploadResponse])
def get_files(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    db_files = FileRepository.get_by_owner(db, current_user.id)
    
    return [
        UploadResponse(
            id=f.id,
            filename=f.original_filename, 
            object_key=f.object_key,
            bucket=f.bucket_name,
            size=f.size,
            checksum=f.checksum,
            created_at=f.created_at,
        ) for f in db_files
    ]

@router.post("/upload", response_model=UploadResponse)
async def upload_file(
    file: UploadFile = File(...),
    folder_id: int | None = Form(None),
    encryption_iv:str = Form(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    original_mime_type: str = Form("application/octet-stream", max_length=100),
):
    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file must have a filename",
        )

    file_data = await file.read()

    iv_bytes=base64.b64decode(encryption_iv)

    if len(iv_bytes) != 12:
        raise HTTPException(
            status_code=400,
            detail="Invalid encryption IV",
        )

    effective_folder_id = folder_id
    
    if effective_folder_id is None:
        default_folder = get_or_create_default_folder(db, current_user.id)
        effective_folder_id = default_folder.id

    uploaded = FileService.upload_file(
        db=db,
        file_data=file_data,
        filename=file.filename,
        folder_id=effective_folder_id,
        owner_id=str(current_user.id),
        encryption_iv=iv_bytes,
        original_mime_type=original_mime_type,

    )

    if isinstance(uploaded, dict) and not uploaded.get("success", True):
        status_code = 404 if uploaded["error"] == "Folder not found" else 500
        raise HTTPException(status_code=status_code, detail=uploaded["error"])

    return UploadResponse(
        id=uploaded.id,
        filename=uploaded.original_filename,
        object_key=uploaded.object_key,
        bucket=uploaded.bucket_name,
        size=uploaded.size,
        checksum=uploaded.checksum,
        created_at=uploaded.created_at,
    )

# 3. UPDATE FILE
@router.put("/{file_id}", response_model=UploadResponse)
async def update_file(
    file_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    file_data = await file.read()

    updated = FileService.update_file(
        db=db,
        file_id=file_id,
        owner_id=current_user.id,
        file_data=file_data,
        filename=file.filename,
        content_type=file.content_type,
    )

    if isinstance(updated, dict) and not updated.get("success", True):
        status_code = 404 if "not found" in updated["error"] else 500
        raise HTTPException(status_code=status_code, detail=updated["error"])

    return UploadResponse(
        id=updated.id,
        filename=updated.original_filename,
        object_key=updated.object_key,
        bucket=updated.bucket_name,
        size=updated.size,
        checksum=updated.checksum,
        created_at=updated.created_at,
    )


@router.get("/{file_id}/download")
def download_file(
    file_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = FileService.download_file(
        db=db,
        file_id=file_id,
        owner_id=current_user.id,
    )

    if not result["success"]:
        raise HTTPException(
            status_code=404,
            detail=result["error"],
        )

    if not verify_ciphertext_checksum(
        db,
        file_id=result["file_id"],
        expected_checksum=result["checksum"],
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
        media_type=result["content_type"],
        headers={
            "Content-Disposition": (
                f'attachment; filename="{result["filename"]}"'
            )
        },
    )

# 4. DELETE FILE
@router.delete("/{file_id}")
async def delete_file(
    file_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = FileService.delete_file(db, file_id, current_user.id)
    
    if isinstance(result, dict) and not result.get("success", True):
        raise HTTPException(status_code=404, detail=result["error"])
        
    return {"message": "File successfully purged from vault"}


# get files inside folders
@router.get("/folder/{folder_id}")
def get_files_by_folder(
    folder_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = FileService.get_files_by_folder(
        db=db,
        folder_id=folder_id,
        owner_id=current_user.id,
    )
    if isinstance(result, dict) and not result.get("success", True):
        raise HTTPException(status_code=404, detail=result["error"])
    return result

