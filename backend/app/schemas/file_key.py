from pydantic import BaseModel, Field


class FileKeyCreate(BaseModel):
    encrypted_dek: str
    key_wrap_iv: str
    # salt: str
    key_version: int = Field(default=1, ge=1)


class FileKeyResponse(BaseModel):
    file_id: int
    encrypted_dek: str
    key_wrap_iv: str
    # salt: str
    key_version: int