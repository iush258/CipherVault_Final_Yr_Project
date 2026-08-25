from pydantic import BaseModel
from uuid import UUID

class FolderCreate(BaseModel):
    name: str
    parent_id: int | None = None


class FolderResponse(BaseModel):
    id: int
    uuid: UUID
    name: str
    parent_id: int | None

    class Config:
        from_attributes = True