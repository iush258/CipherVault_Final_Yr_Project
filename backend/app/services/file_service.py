from sqlalchemy.orm import Session

from app.models.file import File
from app.repositories.file_repository import FileRepository
from app.services.storage_service import StorageService
from app.services.hash_service import HashService

class FileService:

    @staticmethod
    def upload_file(
        db: Session,
        file_data: bytes,
        filename: str,
        content_type: str,
        folder_id: int,
    ):

        # Upload to MinIO
        result = StorageService.upload_file(
            file_data=file_data,
            filename=filename,
            content_type=content_type,
        )

        if not result["success"]:
            return result
        
        checksum=HashService.sha256(file_data)

        # Create database object
        file = File(
            original_filename=filename,
            object_key=result["object_key"],
            bucket_name=result["bucket"],
            mime_type=content_type,
            size=len(file_data),
            checksum=checksum,
            folder_id=folder_id,
        )

        # Save metadata
        FileRepository.create(db, file)

        return file