from fastapi import APIRouter, UploadFile, File, Depends, Form, HTTPException
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.folder import Folder
from app.services.file_service import FileService
from app.schemas.file_schema import UploadResponse

router = APIRouter(prefix="/files", tags=["Files"])


def get_or_create_default_folder(db: Session) -> Folder:
    folder = db.query(Folder).filter(Folder.name == "root").first()
    if folder is not None:
        return folder

    new_folder = Folder(name="root")
    db.add(new_folder)
    db.commit()
    db.refresh(new_folder)
    return new_folder


@router.post("/upload", response_model=UploadResponse)
async def upload_file(
    file: UploadFile = File(...),
    folder_id: int | None = Form(None),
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

    if isinstance(uploaded, dict) and not uploaded["success"]:
        raise HTTPException(status_code=500, detail=uploaded["error"])

    return UploadResponse(
        id=uploaded.id,
        filename=uploaded.original_filename,
        object_key=uploaded.object_key,
        bucket=uploaded.bucket_name,
    )