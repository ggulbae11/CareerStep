from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from app.database.mysql import get_db
from app.schemas.resume_schema import ResumeCreate, ResumeResponse, ResumeAnalysisResponse, ResumeDetail
from app.services import resume_service
from app.utils.file_parser import parse_file
from typing import Optional

router = APIRouter(prefix="/api/resumes", tags=["resumes"])


@router.post("", response_model=ResumeResponse)
async def create_resume(payload: ResumeCreate, db: Session = Depends(get_db)):
    resume = await resume_service.create_resume(
        db=db,
        user_id=payload.user_id,
        title=payload.title or "내 이력서",
        resume_text=payload.resume_text,
    )
    return ResumeResponse(resume_id=resume.id, message="이력서가 저장되었습니다.")


@router.post("/upload", response_model=ResumeResponse)
async def upload_resume(
    user_id: int = Form(...),
    title: Optional[str] = Form("내 이력서"),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    """PDF 또는 DOCX 이력서 파일을 업로드하여 저장한다."""
    content = await file.read()
    text = parse_file(content, file.filename or "")
    if not text:
        raise HTTPException(status_code=400, detail="지원하지 않는 파일 형식입니다. PDF 또는 DOCX를 사용하세요.")

    resume = await resume_service.create_resume(
        db=db, user_id=user_id, title=title or "내 이력서", resume_text=text
    )
    return ResumeResponse(resume_id=resume.id, message="이력서 파일이 업로드되어 저장되었습니다.")


@router.post("/{resume_id}/analyze", response_model=ResumeAnalysisResponse)
async def analyze_resume(resume_id: int, db: Session = Depends(get_db)):
    """이력서를 AI로 분석한다."""
    try:
        analysis = await resume_service.analyze_resume(db=db, resume_id=resume_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    return ResumeAnalysisResponse(resume_id=resume_id, analysis=analysis)


@router.get("/{resume_id}", response_model=ResumeDetail)
def get_resume(resume_id: int, db: Session = Depends(get_db)):
    resume = resume_service.get_resume(db=db, resume_id=resume_id)
    if not resume:
        raise HTTPException(status_code=404, detail="이력서를 찾을 수 없습니다.")
    return resume


@router.get("/user/{user_id}", response_model=list[ResumeDetail])
def list_resumes(user_id: int, db: Session = Depends(get_db)):
    return resume_service.list_resumes(db=db, user_id=user_id)


@router.delete("/{resume_id}")
def delete_resume(resume_id: int, db: Session = Depends(get_db)):
    """이력서를 삭제한다. 연결된 추천 결과도 함께 삭제된다."""
    success = resume_service.delete_resume(db=db, resume_id=resume_id)
    if not success:
        raise HTTPException(status_code=404, detail="이력서를 찾을 수 없습니다.")
    return {"message": "이력서가 삭제되었습니다."}
