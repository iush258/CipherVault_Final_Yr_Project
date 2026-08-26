from fastapi import FastAPI
from app.api.v1.auth import router as auth_router
from app.api.v1.file import router as file_router
from app.api.v1.folder import router as folder_router
from app.database.base import Base
from app.database.session import engine
from fastapi.middleware.cors import CORSMiddleware
import os 
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(
    title="CipherVault API",
    version="1.0.0"
)

Base.metadata.create_all(bind=engine)

origins=os.getenv("ALLOWED_ORIGINS","http://localhost:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(auth_router)
app.include_router(file_router)
app.include_router(folder_router)

@app.get('/')
def home():
    return{
        "message":"CipherVault Backend is Running!!"
    }
