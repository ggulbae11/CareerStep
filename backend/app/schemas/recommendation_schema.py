from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class RecommendationRequest(BaseModel):
    user_id: int
    resume_id: int
    job_limit: int = 200
    top_k: int = 20


class RecommendationItem(BaseModel):
    job_id: str
    company_name: str
    job_title: str
    location: Optional[str] = None
    career_level: Optional[str] = None
    deadline: Optional[str] = None
    url: Optional[str] = None
    match_score: float
    match_level: str
    matched_skills: List[str] = []
    missing_skills: List[str] = []
    strong_points: List[str] = []
    weak_points: List[str] = []
    reason: str = ""
    improvement_advice: List[str] = []
    resume_edit_advice: List[str] = []
    recommended_project_ideas: List[str] = []


class RecommendationResponse(BaseModel):
    recommendation_run_id: str
    status: str
    results: List[RecommendationItem] = []


class SavedJobCreate(BaseModel):
    user_id: int
    job_posting_mongo_id: str
    memo: Optional[str] = None


class SavedJobUpdate(BaseModel):
    status: Optional[str] = None
    memo: Optional[str] = None


class SkillGapAnalysis(BaseModel):
    missing_skills: List[str] = []
    resume_gaps: List[str] = []
    recommended_actions: List[str] = []
