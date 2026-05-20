from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.mysql import get_db
from app.schemas.recommendation_schema import (
    RecommendationRequest,
    RecommendationResponse,
    SavedJobCreate,
    SavedJobUpdate,
    SkillGapAnalysis,
)
from app.services import matching_service
from app.services.career_coach_service import get_skill_gap_analysis
from app.models.recommendation import SavedJob, JobRecommendation
from app.models.resume import Resume

router = APIRouter(prefix="/api/recommendations", tags=["recommendations"])


@router.post("/run", response_model=RecommendationResponse)
async def run_recommendations(payload: RecommendationRequest, db: Session = Depends(get_db)):
    """이력서와 채용 공고를 비교하여 추천 결과를 생성한다."""
    try:
        result = await matching_service.run_recommendations(
            db=db,
            user_id=payload.user_id,
            resume_id=payload.resume_id,
            job_limit=payload.job_limit,
            top_k=payload.top_k,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return result


@router.get("/user/{user_id}")
def get_user_recommendations(user_id: int, db: Session = Depends(get_db)):
    """사용자의 추천 결과 이력을 조회한다."""
    recs = db.query(JobRecommendation).filter(
        JobRecommendation.user_id == user_id
    ).order_by(JobRecommendation.created_at.desc()).all()
    return recs


@router.get("/skill-gap")
async def get_skill_gap(user_resume_id: int, job_mongo_id: str, db: Session = Depends(get_db)):
    """특정 채용 공고에 대한 부족 역량 분석을 반환한다."""
    resume = db.query(Resume).filter(Resume.id == user_resume_id).first()
    if not resume or not resume.parsed_summary:
        raise HTTPException(status_code=404, detail="분석된 이력서를 찾을 수 없습니다.")
    try:
        result = await get_skill_gap_analysis(
            user_profile=resume.parsed_summary,
            job_mongo_id=job_mongo_id,
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    return result


@router.post("/saved")
async def save_job(payload: SavedJobCreate, db: Session = Depends(get_db)):
    """채용 공고를 저장한다."""
    existing = db.query(SavedJob).filter(
        SavedJob.user_id == payload.user_id,
        SavedJob.job_posting_mongo_id == payload.job_posting_mongo_id,
    ).first()
    if existing:
        return {"message": "이미 저장된 공고입니다.", "saved_id": existing.id}
    saved = SavedJob(
        user_id=payload.user_id,
        job_posting_mongo_id=payload.job_posting_mongo_id,
        memo=payload.memo,
    )
    db.add(saved)
    db.commit()
    db.refresh(saved)
    return {"message": "공고가 저장되었습니다.", "saved_id": saved.id}


@router.get("/saved/user/{user_id}")
def get_saved_jobs(user_id: int, db: Session = Depends(get_db)):
    """사용자가 저장한 공고 목록을 반환한다."""
    return db.query(SavedJob).filter(SavedJob.user_id == user_id).all()


@router.patch("/saved/{saved_id}")
def update_saved_job(saved_id: int, payload: SavedJobUpdate, db: Session = Depends(get_db)):
    """저장된 공고의 상태나 메모를 업데이트한다."""
    saved = db.query(SavedJob).filter(SavedJob.id == saved_id).first()
    if not saved:
        raise HTTPException(status_code=404, detail="저장된 공고를 찾을 수 없습니다.")
    if payload.status is not None:
        saved.status = payload.status
    if payload.memo is not None:
        saved.memo = payload.memo
    db.commit()
    return {"message": "업데이트되었습니다."}


@router.delete("/saved/{saved_id}")
def delete_saved_job(saved_id: int, db: Session = Depends(get_db)):
    """저장된 공고를 삭제한다."""
    saved = db.query(SavedJob).filter(SavedJob.id == saved_id).first()
    if not saved:
        raise HTTPException(status_code=404, detail="저장된 공고를 찾을 수 없습니다.")
    db.delete(saved)
    db.commit()
    return {"message": "삭제되었습니다."}
