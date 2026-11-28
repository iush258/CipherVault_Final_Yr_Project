from sqlalchemy.orm import Session

from app.models.file import File


class FileRepository:

    @staticmethod
    def get_by_owner(db: Session, owner_id: str):
        return (
            db.query(File)
            .filter(
                File.owner_id == owner_id,
                File.is_deleted == False,
            )
            .order_by(File.created_at.desc())
            .all()
        )

    @staticmethod
    def get_by_folder(db: Session, folder_id: int, owner_id: str):
        return (
            db.query(File)
            .filter(
                File.folder_id == folder_id,
                File.owner_id == owner_id,
                File.is_deleted == False,
            )
            .all()
        )

    @staticmethod
    def create(db: Session, file: File):
        db.add(file)
        db.commit()
        db.refresh(file)
        return file
     # NEW: Find a file so we can update it
    @staticmethod
    def get_by_id(db: Session, file_id: int, owner_id: str):
        return (
            db.query(File)
            .filter(
                File.id == file_id,
                File.owner_id == owner_id,
                File.is_deleted == False,
            )
            .first()
        )

    # NEW: Commit changes to an existing file
    @staticmethod
    def update(db: Session):
        db.commit()

    @staticmethod
    def soft_delete(db: Session, file: File):
        file.is_deleted = True
        db.commit()
        return True