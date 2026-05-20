from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class ResumeCreate(BaseModel):
    user_id: int
    title: Optional[str] = "내 이력서"
    resume_text: str


class ResumeResponse(BaseModel):
    resume_id: int
    message: str


class ResumeAnalysis(BaseModel):
    core_skills: List[str] = []
    secondary_skills: List[str] = []
    projects: List[dict] = []
    job_categories: List[str] = []
    career_level: str = ""
    strengths: List[str] = []
    weaknesses: List[str] = []
    unclear_points: List[str] = []


class ResumeAnalysisResponse(BaseModel):
    resume_id: int
    analysis: ResumeAnalysis


class ResumeDetail(BaseModel):
    id: int
    user_id: int
    title: Optional[str]
    original_text: Optional[str]
    parsed_summary: Optional[dict]
    created_at: datetime

    class Config:
        from_attributes = True
