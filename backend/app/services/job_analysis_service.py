from app.llm.client import get_llm_client
from app.llm.prompts import JOB_ANALYSIS_PROMPT
from app.database.mongodb import get_job_postings_collection
from bson import ObjectId
import asyncio


async def analyze_job_posting(job_text: str) -> dict:
    """채용 공고 텍스트를 AI로 분석하여 구조화된 데이터를 반환한다."""
    llm = get_llm_client()
    prompt = JOB_ANALYSIS_PROMPT.format(job_posting_text=job_text)
    return await llm.complete_json(prompt)


async def analyze_and_save_job(mongo_id: str) -> dict:
    """MongoDB의 채용 공고를 분석하고 결과를 저장한다."""
    collection = get_job_postings_collection()
    job = await collection.find_one({"_id": ObjectId(mongo_id)})
    if not job:
        raise ValueError(f"채용 공고 {mongo_id}를 찾을 수 없습니다.")

    raw_text = job.get("raw_text") or (
        f"{job.get('job_title', '')} {job.get('job_description', '')} "
        f"{job.get('requirements', '')} {job.get('preferred', '')}"
    )
    analysis = await analyze_job_posting(raw_text)

    await collection.update_one(
        {"_id": ObjectId(mongo_id)},
        {"$set": {"analysis": analysis}}
    )
    return analysis


async def batch_analyze_jobs(limit: int = 50) -> int:
    """분석되지 않은 채용 공고를 일괄 분석한다."""
    collection = get_job_postings_collection()
    cursor = collection.find({"analysis": {"$exists": False}}).limit(limit)
    jobs = await cursor.to_list(length=limit)

    count = 0
    for job in jobs:
        try:
            raw_text = job.get("raw_text") or (
                f"{job.get('job_title', '')} {job.get('job_description', '')} "
                f"{job.get('requirements', '')} {job.get('preferred', '')}"
            )
            analysis = await analyze_job_posting(raw_text)
            await collection.update_one(
                {"_id": job["_id"]},
                {"$set": {"analysis": analysis}}
            )
            count += 1
            # API 요청 간 딜레이
            await asyncio.sleep(0.5)
        except Exception:
            continue
    return count
