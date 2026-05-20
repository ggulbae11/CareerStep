"""
임베딩 기반 유사도 검색 서비스.
Phase 3에서 구현 예정이며, 현재는 기본 구조만 제공한다.
"""
from typing import List


async def get_embedding(text: str) -> List[float]:
    """텍스트의 임베딩 벡터를 반환한다."""
    from app.config import get_settings
    settings = get_settings()

    if settings.OPENAI_API_KEY:
        from openai import AsyncOpenAI
        client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
        response = await client.embeddings.create(
            model="text-embedding-3-small",
            input=text,
        )
        return response.data[0].embedding
    # API 키가 없으면 빈 벡터 반환
    return []


def cosine_similarity(vec_a: List[float], vec_b: List[float]) -> float:
    """두 벡터 간의 코사인 유사도를 계산한다."""
    if not vec_a or not vec_b:
        return 0.0
    dot = sum(a * b for a, b in zip(vec_a, vec_b))
    mag_a = sum(a ** 2 for a in vec_a) ** 0.5
    mag_b = sum(b ** 2 for b in vec_b) ** 0.5
    if mag_a == 0 or mag_b == 0:
        return 0.0
    return dot / (mag_a * mag_b)
