from datetime import datetime
from typing import Literal
from pydantic import BaseModel , Field

class CreateShareRequest(BaseModel):
    recipient_id : str = Field(min_length=1, max_length=255)
    permission : Literal['view','download']
    expires_at: datetime

    wrapped_file_key: str = Field(min_length=1, max_length=128)
    ephemeral_public_key: str = Field(min_length=1, max_length=1024)
    wrapping_salt: str = Field(min_length=1, max_length=128)
    wrapping_iv: str = Field(min_length=1, max_length=128)