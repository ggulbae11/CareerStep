"""
사람인 채용 공고 크롤러.
주의: 사람인의 robots.txt 및 이용약관을 반드시 확인하세요.
실제 배포 시 사람인 공식 API(https://www.saramin.co.kr/zf_user/help/api) 사용을 권장합니다.
"""
import httpx
from typing import Optional
from app.crawlers.base_crawler import BaseCrawler
from app.utils.text_cleaner import clean_text, extract_skills_from_text


class SaraminCrawler(BaseCrawler):
    # 사람인 공식 API를 사용하는 구현 (API 키 필요)
    API_BASE = "https://oapi.saramin.co.kr/job-search"

    def __init__(self, api_key: str = ""):
        self.api_key = api_key

    async def search_jobs(
        self,
        keyword: str,
        limit: int,
        location: Optional[str] = None,
        career_level: Optional[str] = None,
    ) -> list[dict]:
        if not self.api_key:
            # API 키 없으면 샘플 데이터 반환
            return []

        jobs = []
        start = 1
        count = min(110, limit)

        async with httpx.AsyncClient(timeout=30) as client:
            while len(jobs) < limit:
                try:
                    params = {
                        "access-key": self.api_key,
                        "keywords": keyword,
                        "count": min(count, limit - len(jobs)),
                        "start": start,
                        "fields": "position,company,salary,close-type,experience-level,job-type,location",
                    }
                    if location:
                        params["loc_mcd"] = "101000"  # 서울 코드 예시
                    resp = await client.get(self.API_BASE, params=params)
                    resp.raise_for_status()
                    data = resp.json()
                    items = data.get("jobs", {}).get("job", [])
                    if not items:
                        break
                    for item in items:
                        job = self._parse_item(item)
                        jobs.append(self.normalize_job_data(job))
                    start += len(items)
                    await self._delay()
                except Exception:
                    break
        return jobs[:limit]

    def _parse_item(self, item: dict) -> dict:
        position = item.get("position", {})
        company = item.get("company", {}).get("detail", {})
        raw_text = f"{position.get('title', '')} {position.get('job-type', {}).get('string', '')}"
        return {
            "source": "saramin",
            "url": item.get("url", ""),
            "company_name": company.get("name", ""),
            "job_title": position.get("title", ""),
            "location": position.get("location", {}).get("name", ""),
            "employment_type": position.get("job-type", {}).get("string", ""),
            "career_level": position.get("experience-level", {}).get("name", ""),
            "salary": item.get("salary", {}).get("string", ""),
            "job_description": position.get("title", ""),
            "requirements": None,
            "preferred": None,
            "tech_stack": extract_skills_from_text(raw_text),
            "deadline": item.get("expiration-date", ""),
            "raw_text": raw_text,
        }

    async def parse_job_detail(self, url: str) -> dict:
        async with httpx.AsyncClient(headers=self.DEFAULT_HEADERS, timeout=30) as client:
            try:
                resp = await client.get(url)
                resp.raise_for_status()
                return {}
            except Exception:
                return {}
