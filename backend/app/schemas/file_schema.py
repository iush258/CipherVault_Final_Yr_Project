from pydantic import BaseModel
from datetime import datetime

class UploadResponse(BaseModel):
    id: int
    filename: str
    object_key: str
    bucket: str
    encryption_iv: str | None = None
    size: int
    checksum: str
    mime_type: str
    created_at: datetime