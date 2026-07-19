from fastapi import FastAPI

app=FastAPI(
    title="CipherVault API",
    version="1.0.0"
)

@app.get("/")
def root():
    return{
        "message":"CipherVault Backend Running!"
    }
