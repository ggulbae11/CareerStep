from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    APP_ENV: str = "development"

    MYSQL_HOST: str = "localhost"
    MYSQL_PORT: int = 3306
    MYSQL_USER: str = "root"
    MYSQL_PASSWORD: str = "password"
    MYSQL_DATABASE: str = "job_agent"

    MONGODB_URI: str = "mongodb://localhost:27017"
    MONGODB_DATABASE: str = "job_agent"

    OPENAI_API_KEY: str = ""
    CLAUDE_API_KEY: str = ""

    CRAWLING_DELAY_SECONDS: int = 2
    DEFAULT_CRAWLING_LIMIT: int = 200

    LLM_PROVIDER: str = "openai"  # "openai" 또는 "claude"

    class Config:
        env_file = ".env"


@lru_cache()
def get_settings() -> Settings:
    return Settings()
