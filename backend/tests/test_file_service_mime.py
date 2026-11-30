import os
import unittest
from unittest.mock import MagicMock, patch

from minio import Minio

# Importing the storage module checks the bucket at module load time. Keep the
# unit test isolated from a live MinIO service.
os.environ.setdefault(
    "JWT_SECRET_KEY",
    "unit-test-only-jwt-secret-not-for-production-0123456789",
)
with patch.object(Minio, "bucket_exists", return_value=True):
    from app.services.file_service import FileService

from app.repositories.file_repository import FileRepository
from app.repositories.folder_repository import FolderRepository
from app.services.hash_service import HashService
from app.services.storage_service import StorageService


class FileServiceMimeTests(unittest.TestCase):
    def upload_and_check_mime(self, filename, original_mime_type, expected_mime_type):
        db = MagicMock()
        stored_object = {
            "success": True,
            "object_key": "encrypted-object",
            "bucket": "vault",
        }

        with (
            patch.object(FolderRepository, "get_by_id", return_value=object()),
            patch.object(StorageService, "upload_file", return_value=stored_object) as upload,
            patch.object(HashService, "sha256", return_value="checksum"),
            patch.object(
                FileRepository,
                "create",
                side_effect=lambda _db, file_record: file_record,
            ),
        ):
            file_record = FileService.upload_file(
                db=db,
                file_data=b"encrypted bytes",
                filename=filename,
                original_mime_type=original_mime_type,
                folder_id=1,
                owner_id="owner-1",
                encryption_iv=b"0123456789ab",
            )

        self.assertEqual(file_record.mime_type, expected_mime_type)
        self.assertEqual(upload.call_args.kwargs["content_type"], "application/octet-stream")

    def test_preserves_original_mime_type(self):
        self.upload_and_check_mime(
            "photo.png",
            " IMAGE/PNG; charset=binary ",
            "image/png",
        )

    def test_guesses_mime_type_when_original_is_octet_stream(self):
        self.upload_and_check_mime(
            "notes.txt",
            "application/octet-stream",
            "text/plain",
        )

    def test_unknown_extension_falls_back_to_octet_stream(self):
        self.upload_and_check_mime(
            "data.unknownextension",
            "application/octet-stream",
            "application/octet-stream",
        )


if __name__ == "__main__":
    unittest.main()
