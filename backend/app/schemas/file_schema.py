from datetime import datetime

from pydantic import BaseModel

class UploadResponse(BaseModel):
    id: int
    filename: str
    object_key: str
    bucket: str
    folder_id: int
    size: int
    checksum: str
    mime_type: str
    created_at: datetime
