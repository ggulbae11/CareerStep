from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class JobPostingCreate(BaseModel):
    source: str = "manual"
    url: Optional[str] = None
    company_name: str
    job_title: str
    location: Optional[str] = None
    employment_type: Optional[str] = None
    career_level: Optional[str] = None
    salary: Optional[str] = None
    job_description: Optional[str] = None
    requirements: Optional[str] = None
    preferred: Optional[str] = None
    tech_stack: List[str] = []
    deadline: Optional[str] = None


class JobPostingAnalysis(BaseModel):
    job_category: str = ""
    required_skills: List[str] = []
    preferred_skills: List[str] = []
    main_tasks: List[str] = []
    required_experience_years: int = 0
    is_entry_level_available: bool = True
    important_keywords: List[str] = []


class CrawlingRequest(BaseModel):
    sources: List[str] = ["wanted", "saramin"]
    keyword: str = "백엔드 개발자"
    limit: int = 200
    location: Optional[str] = None
    career_level: Optional[str] = None


class CrawlingTaskResponse(BaseModel):
    task_id: str
    status: str


class CrawlingStatusResponse(BaseModel):
    task_id: str
    status: str
    collected_count: int
    target_count: int
    message: Optional[str] = None
