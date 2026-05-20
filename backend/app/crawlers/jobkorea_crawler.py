"""
잡코리아 채용 공고 크롤러.
주의: 잡코리아의 robots.txt 및 이용약관을 반드시 확인하세요.
크롤링이 제한된 경우 수동 URL 입력 방식으로 대체합니다.
"""
from typing import Optional
from app.crawlers.base_crawler import BaseCrawler


class JobkoreaCrawler(BaseCrawler):
    async def search_jobs(
        self,
        keyword: str,
        limit: int,
        location: Optional[str] = None,
        career_level: Optional[str] = None,
    ) -> list[dict]:
        # 잡코리아는 크롤링 정책 확인 후 구현
        # 현재 MVP에서는 빈 결과 반환
        return []

    async def parse_job_detail(self, url: str) -> dict:
        return {}
