from fastapi import Depends , HTTPException , status , Request
from fastapi.security import OAuth2PasswordBearer
from jose import jwt , JWTError
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.user import User
from app.core.security import JWT_SECRET , ALGORITHM
from app.services.ids_services import enforce_ids_throttle

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

def get_current_user(request : Request, token: str = Depends(oauth2_scheme) ,db:Session = Depends(get_db), ) -> User:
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

    enforce_ids_throttle(
        db,
        source_ip=request.client.host if request.client else None,
        user_id=user.id,
    )
    return user

