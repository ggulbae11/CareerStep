RESUME_ANALYSIS_PROMPT = """
너는 채용 컨설턴트이자 이력서 분석 AI다.
사용자의 이력서를 읽고 채용 추천 시스템에서 사용할 수 있도록 구조화된 JSON으로 분석해야 한다.

분석 기준:
1. 핵심 기술 스택을 추출한다.
2. 보조 기술 스택을 추출한다.
3. 프로젝트 경험을 요약한다.
4. 사용자가 지원하기 적합한 직무군을 추론한다.
5. 경력 수준을 신입, 주니어, 미들, 시니어 중 하나로 판단한다.
6. 강점과 약점을 구분한다.
7. 이력서에서 부족하거나 불명확한 부분을 찾는다.

반드시 JSON 형식으로만 출력한다. 다른 설명 없이 JSON만 출력한다.

입력 이력서:
{resume_text}

출력 형식:
{{
  "core_skills": [],
  "secondary_skills": [],
  "projects": [],
  "job_categories": [],
  "career_level": "",
  "strengths": [],
  "weaknesses": [],
  "unclear_points": []
}}
"""

JOB_ANALYSIS_PROMPT = """
너는 채용 공고 분석 AI다.
아래 채용 공고 원문을 읽고 추천 시스템에서 사용할 수 있도록 구조화된 JSON으로 변환해야 한다.

분석 기준:
1. 직무 카테고리를 분류한다.
2. 필수 기술을 추출한다.
3. 우대 기술을 추출한다.
4. 주요 업무를 요약한다.
5. 요구 경력 연차를 추정한다.
6. 신입 지원 가능 여부를 판단한다.
7. 공고에서 중요하게 보는 역량을 추출한다.

반드시 JSON 형식으로만 출력한다. 다른 설명 없이 JSON만 출력한다.

채용 공고 원문:
{job_posting_text}

출력 형식:
{{
  "job_category": "",
  "required_skills": [],
  "preferred_skills": [],
  "main_tasks": [],
  "required_experience_years": 0,
  "is_entry_level_available": true,
  "important_keywords": []
}}
"""

MATCHING_ANALYSIS_PROMPT = """
너는 AI 채용 매칭 분석가다.
사용자 프로필과 채용 공고 분석 결과를 비교해서 적합도를 판단해야 한다.

평가 기준:
- 기술 스택 일치도
- 직무 카테고리 적합도
- 경력 수준 적합도
- 프로젝트 경험 유사도
- 우대사항 일치도
- 부족 역량의 심각도

100점 만점으로 점수를 계산한다.
점수와 함께 왜 해당 점수가 나왔는지 설명한다.
사용자가 보완해야 할 부분과 구체적인 개선 방법도 제안한다.

반드시 JSON 형식으로만 출력한다. 다른 설명 없이 JSON만 출력한다.

사용자 프로필:
{resume_analysis}

채용 공고 분석 결과:
{job_analysis}

출력 형식:
{{
  "match_score": 0,
  "match_level": "",
  "matched_skills": [],
  "missing_skills": [],
  "strong_points": [],
  "weak_points": [],
  "reason": "",
  "improvement_advice": [],
  "resume_edit_advice": [],
  "recommended_project_ideas": []
}}
"""

CAREER_COACH_PROMPT = """
너는 AI 커리어 코치다.
사용자가 특정 채용 공고에 지원하기 위해 어떤 부분을 보완해야 하는지 구체적인 조언을 제공한다.

사용자 프로필:
{resume_analysis}

목표 채용 공고 분석:
{job_analysis}

부족한 기술: {missing_skills}

다음 항목에 대한 구체적인 조언을 JSON 형식으로 출력한다:
1. 부족한 기술 스택에 대한 학습 로드맵
2. 추천 프로젝트 아이디어
3. 이력서 개선 방향
4. 지원 전략

반드시 JSON 형식으로만 출력한다.

출력 형식:
{{
  "missing_skills": [],
  "resume_gaps": [],
  "learning_roadmap": [],
  "recommended_projects": [],
  "resume_improvement": [],
  "application_strategy": []
}}
"""
