import json
from sqlalchemy.orm import Session
from app.models.resume import Resume
from app.llm.client import get_llm_client
from app.llm.prompts import RESUME_ANALYSIS_PROMPT


async def create_resume(db: Session, user_id: int, title: str, resume_text: str) -> Resume:
    resume = Resume(user_id=user_id, title=title, original_text=resume_text)
    db.add(resume)
    db.commit()
    db.refresh(resume)
    return resume


async def analyze_resume(db: Session, resume_id: int) -> dict:
    resume = db.query(Resume).filter(Resume.id == resume_id).first()
    if not resume:
        raise ValueError(f"이력서 ID {resume_id}를 찾을 수 없습니다.")

    llm = get_llm_client()
    prompt = RESUME_ANALYSIS_PROMPT.format(resume_text=resume.original_text)
    analysis = await llm.complete_json(prompt)

    resume.parsed_summary = analysis
    db.commit()
    db.refresh(resume)
    return analysis


def get_resume(db: Session, resume_id: int) -> Resume | None:
    return db.query(Resume).filter(Resume.id == resume_id).first()


def list_resumes(db: Session, user_id: int) -> list[Resume]:
    return (
        db.query(Resume)
        .filter(Resume.user_id == user_id)
        .order_by(Resume.created_at.desc())
        .all()
    )


def delete_resume(db: Session, resume_id: int) -> bool:
    """이력서와 연결된 추천 결과를 함께 삭제한다."""
    from app.models.recommendation import JobRecommendation
    resume = db.query(Resume).filter(Resume.id == resume_id).first()
    if not resume:
        return False
    # 연결된 추천 결과 먼저 삭제 (외래키 제약)
    db.query(JobRecommendation).filter(JobRecommendation.resume_id == resume_id).delete()
    db.delete(resume)
    db.commit()
    return True
