from fastapi import Depends , HTTPException , status
from fastapi.security import OAuth2PasswordBearer
from jose import jwt , JWTError
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.user import User
from app.core.security import JWT_SECRET , ALGORITHM

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

def get_current_user(token: str = Depends(oauth2_scheme) , db:Session = Depends(get_db)) -> User:
    credentials_exceptions = HTTPException(
        status_code= status.HTTP_401_UNAUTHORIZED,
        detail="could not validate credentials",
        headers={"WWW-Authenticate":"Bearer"},
    )
    try:
        payload = jwt.decode(token, JWT_SECRET , algorithms=[ALGORITHM])
        email = payload.get("sub")
        if email is None:
            raise credentials_exceptions
    except JWTError:
        raise  credentials_exceptions

    user = db.query(User).filter(User.email == email).first()
    if user is None or not user.is_verified:
        raise credentials_exceptions
    return user

