from datetime import datetime

from pydantic import BaseModel

class UploadResponse(BaseModel):
    id: int
    filename: str
    object_key: str
    bucket: str
    size: int
    checksum: str
    created_at: datetime