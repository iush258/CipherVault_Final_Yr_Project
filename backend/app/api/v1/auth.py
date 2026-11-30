import uuid
import secrets
from datetime import datetime , timedelta, timezone
from fastapi import APIRouter , Depends , HTTPException , status , Request
from sqlalchemy.orm import Session


from app.database.session import get_db
from app.models.user import User
from app.schemas.user_schema import UserRegister , UserLogin, UserResponse , Token , VerifyEmailRequest , ResendOtpRequest
from app.core.security import hash_client_hash , verify_client_hash , create_access_token
from app.api.v1.deps import get_current_user
from app.core.email_service import send_otp_email
from app.services.ids_services import record_ids_event
from app.services.ids_services import enforce_ids_throttle

RESEND_COOLDOWN = timedelta(minutes=1)


router = APIRouter(prefix="/auth", tags=['auth'])


# enpoint for client to get unique salt to derive their keys during login
@router.get('/salt')
def get_user_salt(email:str, db:Session = Depends(get_db)):
    user = db.query(User).filter(User.email==email).first()
    if not user:
        raise HTTPException (status_code=404, detail="Email not found")
    return {"salt":user.salt}

# Registration Route

@router.post("/register" , response_model= UserResponse)
def register_user(payload: UserRegister , db:Session = Depends(get_db)):
    if db.query(User).filter(User.email == payload.email).first():
        raise HTTPException(status_code=400 , detail="Email Already Registered")

    otp_code = f"{secrets.randbelow(1000000):06d}"
    otp_sent_at = datetime.now(timezone.utc)
    otp_expires_at = otp_sent_at + timedelta(minutes=10)

    db_user = User(
        id=f"usr - {uuid.uuid4().hex[:8]}",
        name=payload.name,
        email=payload.email,
        hashed_auth_hash=hash_client_hash(payload.auth_hash),
        public_key=payload.public_key,
        encrypted_private_key= payload.encrypted_private_key,
        salt=payload.salt,
        private_key_iv=payload.private_key_iv,
        role="User",
        is_verified=False, 
        otp_code=otp_code,
        otp_expires_at=otp_expires_at,
        otp_sent_at=otp_sent_at
    )

    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    send_otp_email(payload.email, otp_code)
    return db_user

# registration  verification route

@router.post("/verify-email")

def verify_email(
    payload: VerifyEmailRequest, 
    request : Request,
    db:Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()

    enforce_ids_throttle(
        db,
        source_ip=request.client.host if request.client else None,
        user_id=user.id if user else None,
    )

    if not user:
        raise HTTPException (status_code=400, detail= "User not Found")

    if user.is_verified:
        return {"message":"Email already Verified"}

    if not user.otp_code or not user.otp_expires_at:
        raise HTTPException(status_code=400,detail="No OTP Found. Please Register Again")

    if datetime.now(timezone.utc) > user.otp_expires_at:
        user.otp_code=None
        user.otp_expires_at = None
        user.otp_sent_at = None
        db.commit()
        raise HTTPException(status_code=400,detail="OTP expired. Please request a new one")

    if payload.otp_code.strip() != user.otp_code:
        record_ids_event(
        db,
        event_type="otp_verification_failed",
        severity="medium",
        source_ip=request.client.host if request.client else None,
        path=request.url.path,
        method=request.method,
        details="Email verification rejected an incorrect OTP",
        attempted_email=user.email,
        user_id=user.id,
        context={"reason": "invalid_otp"},
        )
        raise HTTPException(status_code=400, detail="Invalid OTP")

    user.is_verified = True
    user.otp_code = None
    user.otp_expires_at = None
    user.otp_sent_at = None
    db.commit()
    return{ "message":"Email Verified Successfully"}

@router.get("/verification-status")
def verification_status(email: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if user.is_verified or not user.otp_sent_at:
        return {"is_verified": user.is_verified, "resend_available_in": 0}

    remaining = RESEND_COOLDOWN - (datetime.now(timezone.utc) - user.otp_sent_at)
    remaining_seconds = max(0, int(remaining.total_seconds()) + 1)
    return {
        "is_verified": user.is_verified,
        "resend_available_in": remaining_seconds,
    }

@router.post("/resend-otp")
def resend_otp(payload : ResendOtpRequest,
               request:Request,
               db:Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()

    enforce_ids_throttle(
        db,
        source_ip=request.client.host if request.client else None,
        user_id=user.id if user else None,
    )

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if user.is_verified:
        return {"message": "User is already verified"}

    now = datetime.now(timezone.utc)

    if user.otp_sent_at and now - user.otp_sent_at < RESEND_COOLDOWN:
        remaining_seconds = int((RESEND_COOLDOWN - (now - user.otp_sent_at)).total_seconds()) + 1

        record_ids_event(
        db,
        event_type="otp_resend_cooldown",
        severity="low",
        source_ip=request.client.host if request.client else None,
        path=request.url.path,
        method=request.method,
        details="OTP resend rejected during the cooldown period",
        attempted_email=user.email,
        user_id=user.id,
        context={"retry_after_seconds": remaining_seconds},
    )

        raise HTTPException(
            status_code=429,
            detail=f"Please wait {remaining_seconds} seconds before requesting another OTP",
            headers={"Retry-After": str(remaining_seconds)},
        )

    otp_code = f"{secrets.randbelow(1000000):06d}"
    user.otp_code = otp_code
    user.otp_sent_at = now
    user.otp_expires_at = now + timedelta(minutes=10)
    db.commit()

    send_otp_email(payload.email, otp_code)

    return {"message": "New OTP sent to email"}





# login Route

@router.post("/login", response_model=Token)

def login_user(payload: UserLogin, 
               request: Request,
               db:Session = Depends(get_db)):
    
    user = db.query(User).filter(User.email== payload.email).first()

    enforce_ids_throttle(
        db,
        source_ip=request.client.host if request.client else None,
        user_id=user.id if user else None,
    )

    if not user or not verify_client_hash(user.hashed_auth_hash,
                                          payload.auth_hash,
                                          ):
        record_ids_event(
            db,
            event_type="failed_login",
            severity='medium',
            source_ip=request.client.host if request.client else None,
            path=request.url.path,
            method=request.method,
            details=" Login rejectd because credentials were invalid",
            attempted_email=str(payload.email),
            user_id=user.id if user else None,
            context={"reason": "invalid_credentials"},
        )
        raise HTTPException(status_code=401 , detail="Invalid Credentials")

    if not user.is_verified:
        raise HTTPException(status_code=403, detail="Email is not verified")


    # generate JWT TOKEN
    token = create_access_token(email=user.email)
    return {"access_token": token, "token_type":"bearer"}


@router.get("/me", response_model=UserResponse)
def get_current_user_profile(current_user: User = Depends(get_current_user)):
    return current_user