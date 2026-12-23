from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Settings come from environment variables prefixed SHEPHERD_, or from api/.env locally."""

    model_config = SettingsConfigDict(env_prefix="SHEPHERD_", env_file=".env", extra="ignore")

    environment: str = "local"
    version: str = "dev"
    meshcentral_url: str = "http://localhost:8080"


@lru_cache
def get_settings() -> Settings:
    return Settings()
