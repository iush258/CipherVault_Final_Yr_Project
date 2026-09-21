import uuid
from sqlalchemy import Column , String , Text , DateTime , Boolean
from sqlalchemy.sql import func
from app.database.base import Base
from sqlalchemy import Column, LargeBinary

class User(Base):
    __tablename__="users"

    id = Column(String , primary_key=True , index=True)
    name = Column(String ,nullable=False)
    email = Column(String , unique=True , nullable=False,index=True)
    hashed_auth_hash = Column(String , nullable=False)
    public_key = Column(Text , nullable=False)
    encrypted_private_key = Column(Text , nullable=False )
    salt = Column(String , nullable=False)
    private_key_iv = Column(String , nullable=False)
    role = Column(String , default="User")
    created_at = Column(DateTime(timezone=True) , server_default=func.now())
    is_verified = Column(Boolean , default=False , nullable=False)
    otp_code = Column(String , nullable=True)
    otp_expires_at = Column (DateTime(timezone=True), nullable=True)
    otp_sent_at = Column (DateTime(timezone=True), nullable=True)
    vault_salt = Column(LargeBinary, nullable=True)
