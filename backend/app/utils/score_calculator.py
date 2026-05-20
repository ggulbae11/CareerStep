def skill_match_score(user_profile: dict, job_analysis: dict) -> float:
    """기술 스택 일치도 점수를 계산한다 (0~100)."""
    user_skills = set(
        [s.lower() for s in user_profile.get("core_skills", [])]
        + [s.lower() for s in user_profile.get("secondary_skills", [])]
    )
    required_skills = set([s.lower() for s in job_analysis.get("required_skills", [])])

    if not required_skills:
        return 50.0

    matched = user_skills.intersection(required_skills)
    return len(matched) / len(required_skills) * 100


def job_category_score(user_profile: dict, job_analysis: dict) -> float:
    """직무 카테고리 적합도 점수를 계산한다 (0~100)."""
    user_categories = [c.lower() for c in user_profile.get("job_categories", [])]
    job_category = job_analysis.get("job_category", "").lower()

    if not job_category or not user_categories:
        return 50.0

    for cat in user_categories:
        if cat in job_category or job_category in cat:
            return 100.0
        # 부분 일치 체크
        cat_words = set(cat.split())
        job_words = set(job_category.split())
        if cat_words.intersection(job_words):
            return 60.0
    return 20.0


def career_level_score(user_profile: dict, job_analysis: dict) -> float:
    """경력 수준 적합도 점수를 계산한다 (0~100)."""
    user_level = user_profile.get("career_level", "").lower()
    required_years = job_analysis.get("required_experience_years", 0)
    is_entry = job_analysis.get("is_entry_level_available", True)

    level_map = {"신입": 0, "주니어": 1, "미들": 3, "시니어": 5}
    user_years = level_map.get(user_level, 0)

    if user_years >= required_years:
        return 100.0
    if is_entry and user_level in ("신입", "주니어"):
        return 80.0
    if user_years >= required_years - 1:
        return 60.0
    return 30.0


def project_similarity_score(user_profile: dict, job_analysis: dict) -> float:
    """프로젝트 경험 유사도 점수를 계산한다 (0~100)."""
    projects = user_profile.get("projects", [])
    keywords = [k.lower() for k in job_analysis.get("important_keywords", [])]

    if not projects or not keywords:
        return 40.0

    project_texts = []
    for p in projects:
        if isinstance(p, dict):
            project_texts.append(str(p.get("description", "")).lower())
            project_texts.append(str(p.get("title", "")).lower())
    combined = " ".join(project_texts)

    matched = sum(1 for kw in keywords if kw in combined)
    if not keywords:
        return 40.0
    return min(matched / len(keywords) * 100, 100.0)


def preferred_skill_score(user_profile: dict, job_analysis: dict) -> float:
    """우대사항 일치도 점수를 계산한다 (0~100)."""
    user_skills = set(
        [s.lower() for s in user_profile.get("core_skills", [])]
        + [s.lower() for s in user_profile.get("secondary_skills", [])]
    )
    preferred = set([s.lower() for s in job_analysis.get("preferred_skills", [])])

    if not preferred:
        return 50.0

    matched = user_skills.intersection(preferred)
    return len(matched) / len(preferred) * 100


def location_score(user_profile: dict, job_analysis: dict) -> float:
    """지역/근무 형태 적합도 점수를 계산한다 (0~100)."""
    # MVP에서는 기본 점수 반환
    return 70.0


def calculate_match_score(user_profile: dict, job_analysis: dict) -> float:
    """종합 매칭 점수를 계산한다 (0~100)."""
    score = 0.0
    score += skill_match_score(user_profile, job_analysis) * 0.35
    score += job_category_score(user_profile, job_analysis) * 0.20
    score += career_level_score(user_profile, job_analysis) * 0.15
    score += project_similarity_score(user_profile, job_analysis) * 0.15
    score += preferred_skill_score(user_profile, job_analysis) * 0.10
    score += location_score(user_profile, job_analysis) * 0.05
    return round(score, 2)


def get_match_level(score: float) -> str:
    """점수에 따른 매칭 등급을 반환한다."""
    if score >= 85:
        return "매우 적합"
    elif score >= 70:
        return "적합"
    elif score >= 55:
        return "보통"
    elif score >= 40:
        return "도전 가능"
    else:
        return "부적합"
