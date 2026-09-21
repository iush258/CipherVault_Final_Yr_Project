from pydantic import BaseModel

class UploadResponse(BaseModel):
    id: int
    filename: str
    object_key: str
    bucket: str
    encryption_iv: str | None = None