from pydantic import BaseModel , EmailStr
from typing import Optional
from datetime import datetime


class UserRegister(BaseModel):
    name:str
    email:EmailStr
    auth_hash:str
    public_key:str
    encrypted_private_key:str
    salt:str
    private_key_iv:str


class UserResponse (BaseModel):
    id:str
    name:str
    email:EmailStr
    public_key:str
    encrypted_private_key:str
    salt:str
    private_key_iv:str
    role:str
    created_at:datetime

    class Config:
        form_attributes = True

class Token(BaseModel):
    access_token : str
    token_type :str

    