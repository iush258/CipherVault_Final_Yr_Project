from pydantic import BaseModel , EmailStr, Field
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


class UserLogin(BaseModel):
    email:EmailStr
    auth_hash:str 

class VerifyEmailRequest(BaseModel):
    email:EmailStr
    otp_code:str = Field(min_length=6, max_length=6, pattern=r"^\d{6}$")

class ResendOtpRequest(BaseModel):
    email:EmailStr

class UserResponse (BaseModel):
    id:str
    name:str
    email:EmailStr
    public_key:str
    encrypted_private_key:str
    salt:str
    private_key_iv:str
    role:str
    is_verified:bool
    created_at:datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token : str
    token_type :str

    