from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Settings come from environment variables prefixed SHEPHERD_, or from api/.env locally."""

    model_config = SettingsConfigDict(env_prefix="SHEPHERD_", env_file=".env", extra="ignore")

    environment: str = "local"
    version: str = "dev"
    database_url: str = "postgresql+psycopg://shepherd:shepherd@localhost:5432/shepherd"
    policy_version: str = "0.1-draft"


@lru_cache
def get_settings() -> Settings:
    return Settings()
