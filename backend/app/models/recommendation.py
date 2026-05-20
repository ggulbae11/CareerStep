from sqlalchemy import Column, BigInteger, String, Text, DateTime, ForeignKey, JSON, Float
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database.mysql import Base


class JobRecommendation(Base):
    __tablename__ = "job_recommendations"

    id = Column(BigInteger, primary_key=True, autoincrement=True)
    user_id = Column(BigInteger, ForeignKey("users.id"), nullable=False)
    resume_id = Column(BigInteger, ForeignKey("resumes.id"), nullable=False)
    job_posting_mongo_id = Column(String(255), nullable=False)
    match_score = Column(Float, nullable=True)
    match_level = Column(String(50), nullable=True)
    matched_skills = Column(JSON, nullable=True)
    missing_skills = Column(JSON, nullable=True)
    reason = Column(Text, nullable=True)
    improvement_advice = Column(JSON, nullable=True)
    created_at = Column(DateTime, server_default=func.now())

    user = relationship("User")
    resume = relationship("Resume", back_populates="recommendations")


class SavedJob(Base):
    __tablename__ = "saved_jobs"

    id = Column(BigInteger, primary_key=True, autoincrement=True)
    user_id = Column(BigInteger, ForeignKey("users.id"), nullable=False)
    job_posting_mongo_id = Column(String(255), nullable=False)
    status = Column(String(50), default="saved")
    memo = Column(Text, nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    user = relationship("User")
