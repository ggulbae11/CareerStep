import asyncio
import random
from abc import ABC, abstractmethod
from typing import Optional
from app.config import get_settings

settings = get_settings()


class BaseCrawler(ABC):
    DEFAULT_HEADERS = {
        "User-Agent": (
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
            "AppleWebKit/537.36 (KHTML, like Gecko) "
            "Chrome/120.0.0.0 Safari/537.36"
        ),
        "Accept-Language": "ko-KR,ko;q=0.9,en-US;q=0.8",
    }

    async def _delay(self):
        """요청 간 딜레이를 추가하여 서버 부하를 방지한다."""
        delay = settings.CRAWLING_DELAY_SECONDS + random.uniform(0, 1)
        await asyncio.sleep(delay)

    @abstractmethod
    async def search_jobs(
        self,
        keyword: str,
        limit: int,
        location: Optional[str] = None,
        career_level: Optional[str] = None,
    ) -> list[dict]:
        """키워드로 채용 공고를 검색하고 목록을 반환한다."""
        raise NotImplementedError

    @abstractmethod
    async def parse_job_detail(self, url: str) -> dict:
        """채용 공고 상세 페이지를 파싱한다."""
        raise NotImplementedError

    def normalize_job_data(self, raw_data: dict) -> dict:
        """채용 공고 데이터를 표준 형식으로 정규화한다."""
        return {
            "source": raw_data.get("source", "unknown"),
            "url": raw_data.get("url"),
            "company_name": raw_data.get("company_name", ""),
            "job_title": raw_data.get("job_title", ""),
            "location": raw_data.get("location"),
            "employment_type": raw_data.get("employment_type"),
            "career_level": raw_data.get("career_level"),
            "salary": raw_data.get("salary"),
            "raw_text": raw_data.get("raw_text", ""),
            "job_description": raw_data.get("job_description"),
            "requirements": raw_data.get("requirements"),
            "preferred": raw_data.get("preferred"),
            "tech_stack": raw_data.get("tech_stack", []),
            "deadline": raw_data.get("deadline"),
        }
