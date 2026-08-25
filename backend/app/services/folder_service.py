from sqlalchemy.orm import Session

from app.models.folder import Folder
from app.repositories.folder_repository import FolderRepository


class FolderService:

    @staticmethod
    def create_folder(
        db: Session,
        name: str,
        parent_id: int | None = None,
    ):
        if parent_id is not None:
            parent = FolderRepository.get_by_id(db, parent_id)

            if not parent:
                return {
                    "success": False,
                    "error": "Parent folder not found",
                }

        folder = Folder(
            name=name,
            parent_id=parent_id,
        )

        return FolderRepository.create(db, folder)

    @staticmethod
    def get_folder(
        db: Session,
        folder_id: int,
    ):
        return FolderRepository.get_by_id(db, folder_id)

    @staticmethod
    def get_children(
        db: Session,
        parent_id: int | None = None,
    ):
        return FolderRepository.get_children(db, parent_id)

    @staticmethod
    def delete_folder(
        db: Session,
        folder_id: int,
    ):
        folder = FolderRepository.get_by_id(db, folder_id)

        if not folder:
            return {
                "success": False,
                "error": "Folder not found",
            }

        FolderRepository.delete(db, folder)

        return {
            "success": True,
        }