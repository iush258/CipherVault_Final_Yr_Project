import os
from datetime import datetime , timedelta
from jose import jwt
from argon2 import PasswordHasher


ph = PasswordHasher()
JWT_SECRET = os.getenv("JWT_SECRET_KEY","your-secure-unbreakable-secret-key-goes-here")
ALGORITHM = "HS256"


# passwrd hashing utils
def hash_client_hash(client_hash:str) -> str:
    return ph.hash(client_hash)

def verify_client_hash(hashed_db_value:str,plain_client_hash:str) -> bool:
    try:
        return ph.verify(hashed_db_value,plain_client_hash)
    except Exception:
        return False

def create_access_token(email:str , expires_delta: timedelta = None)-> str:
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=60)

    to_encode = {"sub":email,"exp":expire}
    return jwt.encode(to_encode , JWT_SECRET, algorithm=ALGORITHM)

    