from io import BytesIO
from uuid import uuid4

from minio.error import S3Error
from app.core.config import settings
from app.storage.minio_client import client

class StorageService:

    @staticmethod
    def upload_file(
        file_data: bytes,
        filename: str,
        content_type: str,
    ):

        # Generate unique object name
        extension = filename.split(".")[-1]
        object_key = f"{uuid4()}.{extension}"

        try:

            client.put_object(
                bucket_name=settings.MINIO_BUCKET,
                object_name=object_key,
                data=BytesIO(file_data),
                length=len(file_data),
                content_type=content_type,
            )

            return {
                "success": True,
                "object_key": object_key,
                "bucket": settings.MINIO_BUCKET,
            }

        except S3Error as e:

            return {
                "success": False,
                "error": str(e),
            }

    # Inside StorageService class
    @staticmethod
    def delete_file(object_key: str):
        try:
            client.remove_object(settings.MINIO_BUCKET, object_key)
            return {"success": True}
        except Exception as e:
            return {"success": False, "error": str(e)}    
        