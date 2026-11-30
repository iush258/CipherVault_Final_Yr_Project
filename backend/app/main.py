import asyncio
import logging
import os
from contextlib import asynccontextmanager, suppress

from dotenv import load_dotenv

load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.exc import SQLAlchemyError

from app.api.v1.auth import router as auth_router
from app.api.v1.ids import router as ids_router
from app.api.v1.file import router as file_router
from app.api.v1.folder import router as folder_router
from app.api.v1.shares import (mark_expired_shares_revoked,
                               router as shares_router,
)
from app.api.v1.honeypot import router as honeypot_router
from app.database.session import SessionLocal

logger = logging.getLogger(__name__)


def cleanup_expired_shares_once() -> None:
    db = SessionLocal()
    try:
        mark_expired_shares_revoked(db)
    except SQLAlchemyError:
        db.rollback()
        logger.exception("Could not mark expired file shares revoked")
    finally:
        db.close()


async def cleanup_expired_shares_periodically() -> None:
    while True:
        await asyncio.to_thread(cleanup_expired_shares_once)
        await asyncio.sleep(60)


@asynccontextmanager
async def lifespan(_: FastAPI):
    cleanup_task = asyncio.create_task(cleanup_expired_shares_periodically())
    try:
        yield
    finally:
        cleanup_task.cancel()
        with suppress(asyncio.CancelledError):
            await cleanup_task


app = FastAPI(
    title="CipherVault API",
    version="1.0.0",
    lifespan=lifespan,
)
origins=os.getenv("ALLOWED_ORIGINS","http://localhost:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(file_router)
app.include_router(folder_router)
app.include_router(auth_router)
app.include_router(ids_router)
app.include_router(shares_router)
app.include_router(honeypot_router)

@app.get('/')
def home():
    return{
        "message":"CipherVault Backend is Running!!"
    }
