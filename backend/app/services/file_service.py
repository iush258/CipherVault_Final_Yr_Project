from mimetypes import guess_type

from sqlalchemy.orm import Session

from app.models.file import File
from app.repositories.file_repository import FileRepository
from app.services.storage_service import StorageService
from app.services.hash_service import HashService
from app.repositories.folder_repository import FolderRepository

class FileService:

    @staticmethod
    def delete_file(db: Session, file_id: int, owner_id: str):
        # 1. Find the file
        db_file = FileRepository.get_by_id(db, file_id, owner_id)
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
        original_mime_type: str,
        folder_id: int,
        owner_id: str,
        encryption_iv:bytes,
    ):

        if not FolderRepository.get_by_id(db, folder_id, owner_id):
            return {
                "success": False,
                "error": "Folder not found",
            }

        mime_type = (original_mime_type or "").split(";", 1)[0].strip().lower()
        if (
            not mime_type
            or "/" not in mime_type
            or mime_type == "application/octet-stream"
        ):
            mime_type = guess_type(filename)[0] or "application/octet-stream"

        # Upload to MinIO
        result = StorageService.upload_file(
            file_data=file_data,
            filename=filename,
            content_type="application/octet-stream",
        )

        if not result["success"]:
            return result
        
        checksum=HashService.sha256(file_data)

        # Create database object
        file = File(
            original_filename=filename,
            object_key=result["object_key"],
            bucket_name=result["bucket"],
            mime_type=mime_type,
            size=len(file_data),
            checksum=checksum,
            encryption_iv=encryption_iv,
            folder_id=folder_id,
            owner_id=owner_id,
        )

        # Save metadata
        FileRepository.create(db, file)

        return file

    
    @staticmethod
    def update_file(
        db: Session,
        file_id: int,
        owner_id: str,
        file_data: bytes,
        filename: str,
        content_type: str,
    ):
        # 1. Retrieve existing file metadata from DB
        db_file = FileRepository.get_by_id(db, file_id, owner_id)
        if not db_file:
            return {"success": False, "error": "File not found"}

        # 2. Upload new data to MinIO 
        # We pass the existing object_key to OVERWRITE the old file
        result = StorageService.upload_file(
        file_data=file_data,
        filename=filename,
        content_type=content_type,
        object_key=db_file.object_key,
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
    
    @staticmethod
    def get_files_by_folder(
        db: Session,
        folder_id: int,
        owner_id: str,
    ):
        if not FolderRepository.get_by_id(db, folder_id, owner_id):
            return {
                "success": False,
                "error": "Folder not found",
            }

        return FileRepository.get_by_folder(
            db,
            folder_id,
            owner_id,
        )

    @staticmethod
    def download_file(
        db: Session,
        file_id: int,
        owner_id: str,
    ):
        db_file = FileRepository.get_by_id(db, file_id, owner_id)

        if not db_file:
            return {
                "success": False,
                "error": "File not found",
            }

        result = StorageService.download_file(
            db_file.object_key
        )

        if not result["success"]:
            return result

        return {
            "success": True,
            "data": result["data"],
            "filename": db_file.original_filename,
            "content_type": db_file.mime_type,
            "file_id": db_file.id,
            "checksum": db_file.checksum,

        }
            