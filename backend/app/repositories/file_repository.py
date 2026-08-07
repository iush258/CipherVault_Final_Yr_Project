from sqlalchemy.orm import Session

from app.models.file import File


class FileRepository:

    @staticmethod
    def create(db: Session, file: File):
        db.add(file)
        db.commit()
        db.refresh(file)
        return file