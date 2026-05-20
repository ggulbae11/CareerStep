from app.llm.client import get_llm_client
from app.llm.prompts import CAREER_COACH_PROMPT
from app.database.mongodb import get_job_postings_collection
from bson import ObjectId


async def get_skill_gap_analysis(
    user_profile: dict,
    job_mongo_id: str,
) -> dict:
    """특정 채용 공고에 대한 부족 역량을 분석하고 개선 방향을 제안한다."""
    collection = get_job_postings_collection()
    job = await collection.find_one({"_id": ObjectId(job_mongo_id)})
    if not job:
        raise ValueError(f"채용 공고 {job_mongo_id}를 찾을 수 없습니다.")

    job_analysis = job.get("analysis", {})

    user_skills = set(
        [s.lower() for s in user_profile.get("core_skills", [])]
        + [s.lower() for s in user_profile.get("secondary_skills", [])]
    )
    required_skills = job_analysis.get("required_skills", [])
    preferred_skills = job_analysis.get("preferred_skills", [])
    missing_required = [s for s in required_skills if s.lower() not in user_skills]
    missing_preferred = [s for s in preferred_skills if s.lower() not in user_skills]
    missing_all = list(set(missing_required + missing_preferred))

    llm = get_llm_client()
    prompt = CAREER_COACH_PROMPT.format(
        resume_analysis=str(user_profile),
        job_analysis=str(job_analysis),
        missing_skills=", ".join(missing_all),
    )
    result = await llm.complete_json(prompt)

    return {
        "missing_skills": result.get("missing_skills", missing_all),
        "resume_gaps": result.get("resume_gaps", []),
        "learning_roadmap": result.get("learning_roadmap", []),
        "recommended_projects": result.get("recommended_projects", []),
        "resume_improvement": result.get("resume_improvement", []),
        "application_strategy": result.get("application_strategy", []),
    }
