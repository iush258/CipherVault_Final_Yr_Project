from fastapi import APIRouter, UploadFile, File, Depends, Form, HTTPException
from sqlalchemy.orm import Session
import io
from fastapi.responses import Response
from typing import List
from urllib.parse import quote

from app.database.session import get_db
from app.models import Folder
from app.services.file_service import FileService
from app.schemas.file_schema import UploadResponse

# RENAME the database model to avoid conflict with FastAPI's 'File'
from app.models.file import File as FileModel 
import base64

router = APIRouter(prefix="/files", tags=["Files"])


def build_content_disposition(filename: str) -> str:
    ascii_filename = filename.encode("ascii", "ignore").decode("ascii")
    ascii_filename = ascii_filename.replace('"', "'").replace("\\", "_")
    if not ascii_filename:
        ascii_filename = "download"

    encoded_filename = quote(filename, safe="")
    return (
        f'attachment; filename="{ascii_filename}"; '
        f"filename*=UTF-8''{encoded_filename}"
    )

def get_or_create_default_folder(db: Session) -> Folder:
    folder = db.query(Folder).filter(Folder.name == "root").first()

    if folder is not None:
        return folder

    new_folder = Folder(name="root")

    db.add(new_folder)
    db.commit()
    db.refresh(new_folder)
    
    return new_folder

# 1. GET ALL FILES
@router.get("/", response_model=List[UploadResponse])
def get_files(db: Session = Depends(get_db)):

    # 1. Fetch the files from the database
    db_files = db.query(FileModel).filter(FileModel.is_deleted == False).all()
    
    return [
        UploadResponse(
            id=f.id,
            filename=f.original_filename, 
            object_key=f.object_key,
            bucket=f.bucket_name,
            size=f.size,
            checksum=f.checksum,
            mime_type=f.mime_type,
            created_at=f.created_at,
            # encryption_iv=f.encryption_iv
             encryption_iv=(
                base64.b64encode(f.encryption_iv).decode()
                if f.encryption_iv
                else None
            ),
        ) for f in db_files
    ]

# 2. UPLOAD FILE
@router.post("/upload", response_model=UploadResponse)
async def upload_file(
    file: UploadFile = File(...), # This 'File' is now correctly the FastAPI one
    folder_id: int | None = Form(None),
    encryption_iv:str = Form(...),
    db: Session = Depends(get_db),
):
    file_data = await file.read()

    iv_bytes=base64.b64decode(encryption_iv)

    if len(iv_bytes) != 12:
        raise HTTPException(
            status_code=400,
            detail="Invalid encryption IV",
        )

    effective_folder_id = folder_id
    
    if effective_folder_id is None:
        default_folder = get_or_create_default_folder(db)
        effective_folder_id = default_folder.id

    uploaded = FileService.upload_file(
        db=db,
        file_data=file_data,
        filename=file.filename,
        content_type=file.content_type,
        folder_id=effective_folder_id,
        encryption_iv=iv_bytes,
    )

    if isinstance(uploaded, dict) and not uploaded.get("success", True):
        raise HTTPException(status_code=500, detail=uploaded["error"])

    return UploadResponse(
        id=uploaded.id,
        filename=uploaded.original_filename,
        object_key=uploaded.object_key,
        bucket=uploaded.bucket_name,
        size=uploaded.size,
        checksum=uploaded.checksum,
        mime_type=uploaded.mime_type,
        created_at=uploaded.created_at,
    )

# 3. UPDATE FILE
@router.put("/{file_id}", response_model=UploadResponse)
async def update_file(
    file_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    file_data = await file.read()

    updated = FileService.update_file(
        db=db,
        file_id=file_id,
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
        mime_type=updated.mime_type,
        created_at=updated.created_at,
    )


@router.get("/{file_id}/download")
def download_file(
    file_id: int,
    db: Session = Depends(get_db),
):
    result = FileService.download_file(
        db=db,
        file_id=file_id,
    )

    if not result["success"]:
        raise HTTPException(
            status_code=404,
            detail=result["error"],
        )

    return Response(
        content=result["data"],
        media_type=result["content_type"],
        headers={
            "Content-Disposition": build_content_disposition(result["filename"])
        },
    )

# 4. DELETE FILE
@router.delete("/{file_id}")
async def delete_file(file_id: int, db: Session = Depends(get_db)):
    result = FileService.delete_file(db, file_id)
    
    if isinstance(result, dict) and not result.get("success", True):
        raise HTTPException(status_code=404, detail=result["error"])
        
    return {"message": "File successfully purged from vault"}


# get files inside folders
@router.get("/folder/{folder_id}")
def get_files_by_folder(
    folder_id: int,
    db: Session = Depends(get_db),
):
    return FileService.get_files_by_folder(
        db=db,
        folder_id=folder_id,
    )

