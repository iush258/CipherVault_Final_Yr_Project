from pydantic import field_validator
from pydantic_settings import BaseSettings

class Settings(BaseSettings):

    SECRET_KEY: str = "ciphervault-dev-secret-key"
    DATABASE_URL: str

    MINIO_ENDPOINT: str
    MINIO_ACCESS_KEY: str
    MINIO_SECRET_KEY: str
    MINIO_BUCKET: str
    MINIO_SECURE: bool = False

    @field_validator("DATABASE_URL", mode="before")
    @classmethod
    def use_psycopg_driver(cls, value: str) -> str:
        """Use psycopg v3, the PostgreSQL driver installed by this project."""
        if value.startswith("postgresql://"):
            return value.replace("postgresql://", "postgresql+psycopg://", 1)
        if value.startswith("postgres://"):
            return value.replace("postgres://", "postgresql+psycopg://", 1)
        return value

    class Config:
        env_file=".env",
        extra="ignore"

settings = Settings()
