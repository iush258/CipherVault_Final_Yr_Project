from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.services.file_service import FileService
from app.schemas.file_schema import UploadResponse

router = APIRouter(prefix="/files", tags=["Files"])


@router.post("/upload", response_model=UploadResponse)
async def upload_file(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):

    file_data = await file.read()

    uploaded = FileService.upload_file(
        db=db,
        file_data=file_data,
        filename=file.filename,
        content_type=file.content_type,
        folder_id=1,
    )

    if isinstance(uploaded, dict) and not uploaded["success"]:
        raise HTTPException(status_code=500, detail=uploaded["error"])

    return UploadResponse(
        id=uploaded.id,
        filename=uploaded.original_filename,
        object_key=uploaded.object_key,
        bucket=uploaded.bucket_name,
    )