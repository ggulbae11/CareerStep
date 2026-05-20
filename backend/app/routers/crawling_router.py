from fastapi import APIRouter, HTTPException
from app.schemas.job_schema import CrawlingRequest, CrawlingTaskResponse, CrawlingStatusResponse, JobPostingCreate
from app.services import crawling_service
from app.database.mongodb import get_job_postings_collection
from bson import ObjectId
import json

router = APIRouter(prefix="/api/crawling", tags=["crawling"])


@router.post("/jobs", response_model=CrawlingTaskResponse)
async def start_crawling(payload: CrawlingRequest):
    """채용 공고 크롤링 작업을 시작한다."""
    task_id = await crawling_service.start_crawling_task(
        sources=payload.sources,
        keyword=payload.keyword,
        limit=payload.limit,
        location=payload.location,
        career_level=payload.career_level,
    )
    return CrawlingTaskResponse(task_id=task_id, status="started")


@router.get("/tasks/{task_id}", response_model=CrawlingStatusResponse)
def get_task_status(task_id: str):
    """크롤링 작업 진행 상태를 조회한다."""
    task = crawling_service.get_task_status(task_id)
    if not task:
        raise HTTPException(status_code=404, detail="작업을 찾을 수 없습니다.")
    return CrawlingStatusResponse(
        task_id=task_id,
        status=task["status"],
        collected_count=task["collected_count"],
        target_count=task["target_count"],
    )


@router.post("/jobs/sample")
async def upload_sample_jobs(jobs: list[JobPostingCreate]):
    """샘플 채용 공고 데이터를 저장한다 (크롤링 없이 테스트용)."""
    job_dicts = [j.model_dump() for j in jobs]
    count = await crawling_service.save_sample_jobs(job_dicts)
    return {"message": f"{count}개의 채용 공고가 저장되었습니다."}


@router.get("/jobs")
async def list_jobs(limit: int = 50, skip: int = 0):
    """저장된 채용 공고 목록을 조회한다."""
    collection = get_job_postings_collection()
    cursor = collection.find({}).skip(skip).limit(limit)
    jobs = await cursor.to_list(length=limit)
    result = []
    for job in jobs:
        job["_id"] = str(job["_id"])
        result.append(job)
    return {"total": await collection.count_documents({}), "jobs": result}


@router.get("/jobs/count")
async def get_job_count():
    """저장된 채용 공고 수를 반환한다."""
    collection = get_job_postings_collection()
    count = await collection.count_documents({})
    return {"count": count}
