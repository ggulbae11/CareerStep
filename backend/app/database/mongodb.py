from motor.motor_asyncio import AsyncIOMotorClient
from app.config import get_settings

settings = get_settings()

_client: AsyncIOMotorClient = None


def get_mongo_client() -> AsyncIOMotorClient:
    global _client
    if _client is None:
        _client = AsyncIOMotorClient(settings.MONGODB_URI)
    return _client


def get_mongo_db():
    client = get_mongo_client()
    return client[settings.MONGODB_DATABASE]


def get_job_postings_collection():
    db = get_mongo_db()
    return db["job_postings"]


async def close_mongo_connection():
    global _client
    if _client is not None:
        _client.close()
        _client = None
