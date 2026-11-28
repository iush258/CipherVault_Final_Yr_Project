from sqlalchemy.orm import Session

from app.models.folder import Folder


class FolderRepository:

    @staticmethod
    def create(db: Session, folder: Folder):
        db.add(folder)
        db.commit()
        db.refresh(folder)
        return folder

    @staticmethod
    def get_by_id(db: Session, folder_id: int, owner_id: str):
        return (
            db.query(Folder)
            .filter(
                Folder.id == folder_id,
                Folder.owner_id == owner_id,
            )
            .first()
        )

    @staticmethod
    def get_children(
        db: Session,
        parent_id: int | None,
        owner_id: str,
    ):
        return (
            db.query(Folder)
            .filter(
                Folder.parent_id == parent_id,
                Folder.owner_id == owner_id,
            )
            .all()
        )

    @staticmethod
    def delete(db: Session, folder: Folder):
        db.delete(folder)
        db.commit()