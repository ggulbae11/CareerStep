import uuid
import asyncio
from datetime import datetime
from app.database.mongodb import get_job_postings_collection
from app.services.job_analysis_service import analyze_job_posting

# 크롤링 작업 상태를 메모리에 저장 (프로덕션에서는 Redis 사용 권장)
_task_store: dict[str, dict] = {}


async def start_crawling_task(
    sources: list[str],
    keyword: str,
    limit: int,
    location: str | None = None,
    career_level: str | None = None,
) -> str:
    """크롤링 작업을 시작하고 task_id를 반환한다."""
    task_id = f"crawl_{uuid.uuid4().hex[:8]}"
    _task_store[task_id] = {
        "status": "started",
        "collected_count": 0,
        "target_count": limit,
    }
    # 비동기로 크롤링 실행
    asyncio.create_task(
        _run_crawling(task_id, sources, keyword, limit, location, career_level)
    )
    return task_id


async def _run_crawling(
    task_id: str,
    sources: list[str],
    keyword: str,
    limit: int,
    location: str | None,
    career_level: str | None,
):
    """실제 크롤링 작업을 수행한다."""
    _task_store[task_id]["status"] = "running"
    collection = get_job_postings_collection()

    per_source = max(1, limit // len(sources)) if sources else limit

    for source in sources:
        try:
            crawler = _get_crawler(source)
            if crawler is None:
                continue
            jobs = await crawler.search_jobs(
                keyword=keyword,
                limit=per_source,
                location=location,
                career_level=career_level,
            )
            for job in jobs:
                # 중복 공고 제거 (URL 기준)
                if job.get("url"):
                    existing = await collection.find_one({"url": job["url"]})
                    if existing:
                        continue

                job["crawled_at"] = datetime.utcnow().isoformat() + "Z"
                job["source"] = source

                # AI 분석
                try:
                    raw_text = job.get("raw_text") or (
                        f"{job.get('job_title', '')} {job.get('job_description', '')} "
                        f"{job.get('requirements', '')} {job.get('preferred', '')}"
                    )
                    job["analysis"] = await analyze_job_posting(raw_text)
                except Exception:
                    pass

                await collection.insert_one(job)
                _task_store[task_id]["collected_count"] += 1

        except Exception as e:
            _task_store[task_id]["error"] = str(e)

    _task_store[task_id]["status"] = "completed"


def get_task_status(task_id: str) -> dict | None:
    return _task_store.get(task_id)


def _get_crawler(source: str):
    """소스에 맞는 크롤러를 반환한다."""
    try:
        if source == "wanted":
            from app.crawlers.wanted_crawler import WantedCrawler
            return WantedCrawler()
        elif source == "saramin":
            from app.crawlers.saramin_crawler import SaraminCrawler
            return SaraminCrawler()
        elif source == "jobkorea":
            from app.crawlers.jobkorea_crawler import JobkoreaCrawler
            return JobkoreaCrawler()
    except Exception:
        return None
    return None


async def save_sample_jobs(jobs: list[dict]) -> int:
    """샘플 채용 공고 데이터를 MongoDB에 저장한다."""
    collection = get_job_postings_collection()
    count = 0
    for job in jobs:
        if job.get("url"):
            existing = await collection.find_one({"url": job["url"]})
            if existing:
                continue
        job["crawled_at"] = datetime.utcnow().isoformat() + "Z"
        # AI 분석
        try:
            raw_text = job.get("raw_text") or (
                f"{job.get('job_title', '')} {job.get('job_description', '')} "
                f"{job.get('requirements', '')} {job.get('preferred', '')}"
            )
            job["analysis"] = await analyze_job_posting(raw_text)
        except Exception:
            pass
        await collection.insert_one(job)
        count += 1
    return count
