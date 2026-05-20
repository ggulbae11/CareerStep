import uuid
from sqlalchemy.orm import Session
from app.database.mongodb import get_job_postings_collection
from app.models.recommendation import JobRecommendation
from app.models.resume import Resume
from app.utils.score_calculator import calculate_match_score, get_match_level
from app.llm.client import get_llm_client
from app.llm.prompts import MATCHING_ANALYSIS_PROMPT
import asyncio


async def run_recommendations(
    db: Session,
    user_id: int,
    resume_id: int,
    job_limit: int = 200,
    top_k: int = 20,
    use_llm: bool = True,
) -> dict:
    """이력서와 채용 공고를 비교하여 추천 결과를 생성한다."""
    resume = db.query(Resume).filter(Resume.id == resume_id).first()
    if not resume or not resume.parsed_summary:
        raise ValueError("이력서가 없거나 분석되지 않았습니다. 먼저 이력서를 분석하세요.")

    user_profile = resume.parsed_summary
    collection = get_job_postings_collection()

    # 분석된 채용 공고 조회
    cursor = collection.find({"analysis": {"$exists": True}}).limit(job_limit)
    jobs = await cursor.to_list(length=job_limit)

    if not jobs:
        # 분석 안된 공고도 포함
        cursor = collection.find({}).limit(job_limit)
        jobs = await cursor.to_list(length=job_limit)

    results = []
    llm = get_llm_client()

    for job in jobs:
        job_analysis = job.get("analysis", {})
        if not job_analysis:
            continue

        # 기본 점수 계산
        base_score = calculate_match_score(user_profile, job_analysis)

        # LLM 기반 상세 분석 (상위 후보에만 적용)
        if use_llm and base_score >= 40:
            try:
                prompt = MATCHING_ANALYSIS_PROMPT.format(
                    resume_analysis=str(user_profile),
                    job_analysis=str(job_analysis),
                )
                llm_result = await llm.complete_json(prompt)
                # LLM 점수와 기본 점수 혼합 (7:3)
                llm_score = float(llm_result.get("match_score", base_score))
                final_score = round(base_score * 0.3 + llm_score * 0.7, 2)
            except Exception:
                llm_result = {}
                final_score = base_score
        else:
            llm_result = {}
            final_score = base_score

        match_level = get_match_level(final_score)

        # 매칭/부족 기술 계산
        user_skills = set(
            [s.lower() for s in user_profile.get("core_skills", [])]
            + [s.lower() for s in user_profile.get("secondary_skills", [])]
        )
        required_skills = job_analysis.get("required_skills", [])
        matched = [s for s in required_skills if s.lower() in user_skills]
        missing = [s for s in required_skills if s.lower() not in user_skills]

        results.append({
            "job_id": str(job["_id"]),
            "company_name": job.get("company_name", ""),
            "job_title": job.get("job_title", ""),
            "location": job.get("location"),
            "career_level": job.get("career_level"),
            "deadline": job.get("deadline"),
            "url": job.get("url"),
            "match_score": final_score,
            "match_level": match_level,
            "matched_skills": llm_result.get("matched_skills", matched),
            "missing_skills": llm_result.get("missing_skills", missing),
            "strong_points": llm_result.get("strong_points", []),
            "weak_points": llm_result.get("weak_points", []),
            "reason": llm_result.get("reason", f"기술 스택 일치율 {base_score:.0f}%"),
            "improvement_advice": llm_result.get("improvement_advice", []),
            "resume_edit_advice": llm_result.get("resume_edit_advice", []),
            "recommended_project_ideas": llm_result.get("recommended_project_ideas", []),
        })

        await asyncio.sleep(0.1)

    # 점수 순으로 정렬 후 상위 top_k 선정
    results.sort(key=lambda x: x["match_score"], reverse=True)
    top_results = results[:top_k]

    # MySQL에 추천 결과 저장
    for item in top_results:
        rec = JobRecommendation(
            user_id=user_id,
            resume_id=resume_id,
            job_posting_mongo_id=item["job_id"],
            match_score=item["match_score"],
            match_level=item["match_level"],
            matched_skills=item["matched_skills"],
            missing_skills=item["missing_skills"],
            reason=item["reason"],
            improvement_advice=item["improvement_advice"],
        )
        db.add(rec)
    db.commit()

    run_id = f"run_{uuid.uuid4().hex[:8]}"
    return {
        "recommendation_run_id": run_id,
        "status": "completed",
        "results": top_results,
    }
