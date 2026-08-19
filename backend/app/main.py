from fastapi import FastAPI
from app.api.v1.file import router as file_router
from fastapi.middleware.cors import CORSMiddleware
import os 
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(
    title="CipherVault API",
    version="1.0.0"
)
origins=os.getenv("ALLOWED_ORIGINS","http://localhost:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(file_router)

@app.get('/')
def home():
    return{
        "message":"CipherVault Backend is Running!!"
    }
