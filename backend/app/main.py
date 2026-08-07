from fastapi import FastAPI
from app.api.v1.file import router as file_router

app = FastAPI(
    title="CipherVault API",
    version="1.0.0"
)

app.include_router(file_router)

@app.get('/')
def home():
    return{
        "message":"CipherVault Backend is Running!!"
    }
