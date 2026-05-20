"""
원티드 채용 공고 크롤러.
주의: 원티드의 robots.txt 및 이용약관을 반드시 확인하세요.
실제 배포 시 공식 파트너 API 사용을 권장합니다.
"""
import httpx
from typing import Optional
from app.crawlers.base_crawler import BaseCrawler
from app.utils.text_cleaner import clean_text


class WantedCrawler(BaseCrawler):
    BASE_URL = "https://www.wanted.co.kr"
    API_URL = "https://www.wanted.co.kr/api/v4/jobs"

    async def search_jobs(
        self,
        keyword: str,
        limit: int,
        location: Optional[str] = None,
        career_level: Optional[str] = None,
    ) -> list[dict]:
        jobs = []
        offset = 0
        async with httpx.AsyncClient(headers=self.DEFAULT_HEADERS, timeout=30) as client:
            while len(jobs) < limit:
                try:
                    params = {
                        "limit": min(20, limit - len(jobs)),
                        "offset": offset,
                        "query": keyword,
                    }
                    if location:
                        params["country"] = "kr"
                    resp = await client.get(self.API_URL, params=params)
                    resp.raise_for_status()
                    data = resp.json()
                    items = data.get("data", [])
                    if not items:
                        break
                    for item in items:
                        job = await self._parse_list_item(item)
                        jobs.append(self.normalize_job_data(job))
                    offset += len(items)
                    await self._delay()
                except Exception:
                    break
        return jobs[:limit]

    async def _parse_list_item(self, item: dict) -> dict:
        return {
            "source": "wanted",
            "url": f"{self.BASE_URL}/wd/{item.get('id', '')}",
            "company_name": item.get("company", {}).get("name", ""),
            "job_title": item.get("position", ""),
            "location": item.get("address", {}).get("location", ""),
            "employment_type": None,
            "career_level": item.get("experience_level", {}).get("name", ""),
            "salary": None,
            "job_description": clean_text(item.get("description", "")),
            "requirements": None,
            "preferred": None,
            "tech_stack": [t.get("keyword", "") for t in item.get("skill_tags", [])],
            "deadline": None,
            "raw_text": clean_text(item.get("description", "")),
        }

    async def parse_job_detail(self, url: str) -> dict:
        async with httpx.AsyncClient(headers=self.DEFAULT_HEADERS, timeout=30) as client:
            try:
                resp = await client.get(url)
                resp.raise_for_status()
                # 실제 파싱 로직은 사이트 구조에 따라 구현
                return {}
            except Exception:
                return {}
