from sqlalchemy.orm import Session

from app.models.file import File
from app.repositories.file_repository import FileRepository
from app.services.storage_service import StorageService
from app.services.hash_service import HashService

class FileService:

    @staticmethod
    def delete_file(db: Session, file_id: int):
        # 1. Find the file
        db_file = FileRepository.get_by_id(db, file_id)
        if not db_file:
            return {"success": False, "error": "File not found"}

        # 2. Remove from MinIO (Physical storage)
        storage_result = StorageService.delete_file(db_file.object_key)
        
        if not storage_result["success"]:
            return storage_result

        # 3. Mark as deleted in Postgres (Database)
        FileRepository.soft_delete(db, db_file)

        return {"success": True}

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

    
    @staticmethod
    def update_file(
        db: Session,
        file_id: int,
        file_data: bytes,
        filename: str,
        content_type: str,
    ):
        # 1. Retrieve existing file metadata from DB
        db_file = FileRepository.get_by_id(db, file_id)
        if not db_file:
            return {"success": False, "error": "File not found"}

        # 2. Upload new data to MinIO 
        # We pass the existing object_key to OVERWRITE the old file
        result = StorageService.upload_file(
            file_data=file_data,
            filename=db_file.object_key, 
            content_type=content_type,
        )

        if not result["success"]:
            return result

        # 3. Calculate new metadata
        new_checksum = HashService.sha256(file_data)
        new_size = len(file_data)

        # 4. Update the object properties
        db_file.original_filename = filename
        db_file.mime_type = content_type
        db_file.size = new_size
        db_file.checksum = new_checksum
        # updated_at will update automatically via SQLAlchemy 'onupdate'

        # 5. Save changes
        FileRepository.update(db)
        db.refresh(db_file)

        return db_file

    