from fastapi import APIRouter, UploadFile, File, Depends, Form, HTTPException
from sqlalchemy.orm import Session
import io
from fastapi.responses import Response
from typing import List

from app.database.session import get_db
from app.models import Folder
from app.services.file_service import FileService
from app.schemas.file_schema import UploadResponse

# RENAME the database model to avoid conflict with FastAPI's 'File'
from app.models.file import File as FileModel 

router = APIRouter(prefix="/files", tags=["Files"])


def serialize_file(file: FileModel) -> UploadResponse:
    """Keep the API response independent from SQLAlchemy column names."""
    return UploadResponse(
        id=file.id,
        filename=file.original_filename,
        object_key=file.object_key,
        bucket=file.bucket_name,
        folder_id=file.folder_id,
        size=file.size,
        checksum=file.checksum,
        mime_type=file.mime_type,
        created_at=file.created_at,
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
    
    return [serialize_file(file) for file in db_files]

# 2. UPLOAD FILE
@router.post("/upload", response_model=UploadResponse)
async def upload_file(
    file: UploadFile = File(...), # This 'File' is now correctly the FastAPI one
    folder_id: int = None,
    db: Session = Depends(get_db),
):
    file_data = await file.read()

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
    )

    if isinstance(uploaded, dict) and not uploaded.get("success", True):
        raise HTTPException(status_code=500, detail=uploaded["error"])

    return serialize_file(uploaded)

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

    return serialize_file(updated)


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
            "Content-Disposition": (
                f'attachment; filename="{result["filename"]}"'
            )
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
@router.get("/folder/{folder_id}", response_model=List[UploadResponse])
def get_files_by_folder(
    folder_id: int,
    db: Session = Depends(get_db),
):
    files = FileService.get_files_by_folder(
        db=db,
        folder_id=folder_id,
    )
    return [serialize_file(file) for file in files]

