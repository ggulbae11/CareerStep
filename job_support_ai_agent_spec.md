# AI 채용 정보 서포트 에이전트 개발 명세서

## 1. 프로젝트 개요

이 프로젝트는 사용자의 이력서 또는 경력 정보를 입력받고, 채용 사이트에서 수집한 채용 공고를 분석하여 사용자에게 가장 적합한 채용 공고를 추천하는 AI 에이전트 시스템이다.

사용자는 자신의 이력서, 자기소개서, 포트폴리오 요약, 보유 기술, 희망 직무 등을 입력한다. 시스템은 채용 사이트에서 일정 수의 채용 공고를 크롤링한 뒤, 사용자의 역량과 채용 공고의 요구사항을 비교한다. 이후 사용자에게 적합도가 높은 채용 공고를 추천하고, 부족한 역량, 보완 방법, 지원 전략까지 제공한다.

이 시스템은 단순 채용 공고 검색기가 아니라, 사용자의 커리어 방향을 분석하고 취업 준비를 지원하는 개인 맞춤형 AI 커리어 에이전트를 목표로 한다.

---

## 2. 핵심 목표

1. 사용자의 이력서 또는 경력 정보를 구조화한다.
2. 채용 사이트에서 채용 공고를 크롤링한다.
3. 채용 공고의 요구 기술, 경력, 우대사항, 직무 설명을 분석한다.
4. 사용자 프로필과 채용 공고를 비교하여 적합도를 계산한다.
5. 적합도가 높은 채용 공고를 추천한다.
6. 사용자에게 부족한 기술과 경험을 알려준다.
7. 부족한 부분을 보완하기 위한 학습 방향, 프로젝트 아이디어, 이력서 개선 방향을 제안한다.
8. 사용자가 저장, 비교, 필터링, 재분석할 수 있는 인터페이스를 제공한다.

---

## 3. 기술 스택

### Frontend

- React
- TypeScript 권장
- Vite 권장
- Axios 또는 TanStack Query
- Tailwind CSS 권장

### Backend

- Python
- FastAPI 권장
- Pydantic
- SQLAlchemy
- Celery 또는 RQ 선택 가능
- Playwright / Selenium / BeautifulSoup / Requests

### Database

- MongoDB
  - 크롤링한 채용 공고 원문 저장
  - AI 분석 결과 저장
  - 비정형 데이터 저장

- MySQL
  - 사용자 정보
  - 사용자 이력서 메타데이터
  - 추천 결과
  - 지원 상태 관리
  - 정규화된 핵심 데이터 저장

### AI / NLP

- OpenAI API 또는 Claude API 연동 가능 구조
- 임베딩 기반 유사도 검색 권장
- 키워드 기반 점수 + 임베딩 기반 점수 + LLM 평가 점수를 조합

---

## 4. 전체 시스템 흐름

```text
사용자 이력서 입력
        ↓
이력서 텍스트 추출 및 구조화
        ↓
사용자 프로필 생성
        ↓
채용 사이트 크롤링 실행
        ↓
채용 공고 원문 저장
        ↓
채용 공고 구조화 분석
        ↓
사용자 프로필과 채용 공고 매칭
        ↓
적합도 점수 계산
        ↓
상위 추천 공고 선정
        ↓
부족 역량 및 보완 방향 생성
        ↓
프론트엔드에서 결과 시각화
```

---

## 5. 주요 기능 요구사항

## 5.1 사용자 이력서 입력 기능

사용자는 다음 방식 중 하나로 자신의 정보를 입력할 수 있어야 한다.

### 입력 방식

1. 텍스트 직접 입력
2. PDF 또는 DOCX 이력서 업로드
3. 자기소개서 텍스트 입력
4. 포트폴리오 URL 입력
5. GitHub URL 입력
6. 보유 기술 직접 입력
7. 희망 직무 선택

### 입력받을 사용자 정보

```json
{
  "name": "사용자 이름",
  "desired_roles": ["백엔드 개발자", "AI 엔지니어", "게임 서버 개발자"],
  "skills": ["Python", "React", "Spring Boot", "MySQL"],
  "experience": "프로젝트 및 경력 설명",
  "education": "학력 정보",
  "projects": [
    {
      "title": "프로젝트명",
      "description": "프로젝트 설명",
      "tech_stack": ["Python", "FastAPI", "MongoDB"],
      "role": "담당 역할"
    }
  ],
  "certifications": [],
  "portfolio_links": [],
  "github_url": ""
}
```

---

## 5.2 이력서 분석 기능

입력된 이력서 또는 경력 정보를 AI가 분석하여 구조화한다.

### 분석 항목

- 핵심 기술 스택
- 직무 경험
- 프로젝트 경험
- 도메인 경험
- 협업 경험
- 학력
- 자격증
- 사용 가능한 언어
- 강점
- 약점
- 적합한 직무군
- 경력 수준

### 출력 예시

```json
{
  "core_skills": ["Python", "React", "MySQL", "MongoDB"],
  "secondary_skills": ["Docker", "FastAPI"],
  "job_categories": ["백엔드 개발", "AI 서비스 개발", "풀스택 개발"],
  "career_level": "신입 또는 주니어",
  "strengths": [
    "Python 기반 백엔드 개발 가능",
    "React를 활용한 프론트엔드 구현 가능",
    "DB 설계와 API 서버 구현 경험 보유"
  ],
  "weaknesses": [
    "대규모 트래픽 처리 경험 부족",
    "클라우드 배포 경험 부족",
    "실무 협업 경험 부족"
  ]
}
```

---

## 5.3 채용 공고 크롤링 기능

시스템은 채용 사이트에서 지정된 개수의 채용 공고를 수집한다.

### 기본 수집 개수

- 기본값: 200개
- 사용자가 설정 가능하도록 구현
- 예: 50개, 100개, 200개, 500개

### 크롤링 대상 사이트 예시

- 원티드
- 사람인
- 잡코리아
- 인크루트
- 로켓펀치
- LinkedIn
- 회사 채용 페이지

주의: 각 사이트의 robots.txt, 이용약관, 크롤링 정책을 확인하고 준수해야 한다. 크롤링이 제한된 사이트는 공식 API 또는 수동 URL 입력 방식으로 대체한다.

### 채용 공고 수집 항목

```json
{
  "source": "wanted",
  "url": "채용공고 URL",
  "company_name": "회사명",
  "job_title": "채용 제목",
  "location": "근무 지역",
  "employment_type": "정규직/계약직/인턴",
  "career_level": "신입/경력/무관",
  "salary": "연봉 정보",
  "job_description": "직무 설명 원문",
  "requirements": "자격 요건 원문",
  "preferred": "우대 사항 원문",
  "tech_stack": ["Python", "React", "AWS"],
  "deadline": "마감일",
  "crawled_at": "수집 시간"
}
```

---

## 5.4 채용 공고 분석 기능

크롤링한 채용 공고를 AI가 분석하여 구조화한다.

### 분석 항목

- 직무 카테고리
- 필수 기술
- 우대 기술
- 요구 경력
- 학력 요구 여부
- 주요 업무
- 회사가 중요하게 보는 역량
- 신입 지원 가능 여부
- 사용자의 이력서와 비교할 핵심 키워드

### 출력 예시

```json
{
  "job_category": "백엔드 개발자",
  "required_skills": ["Python", "FastAPI", "MySQL"],
  "preferred_skills": ["AWS", "Docker", "Redis"],
  "required_experience_years": 0,
  "is_entry_level_available": true,
  "main_tasks": [
    "REST API 개발",
    "DB 설계",
    "서비스 운영 및 유지보수"
  ],
  "important_keywords": ["API", "DB", "Python", "FastAPI", "협업"]
}
```

---

## 5.5 매칭 및 추천 기능

사용자 프로필과 채용 공고를 비교하여 적합도 점수를 계산한다.

### 추천 점수 계산 기준

총점은 100점 기준으로 계산한다.

```text
총점 = 기술 스택 점수 + 직무 적합도 점수 + 경력 수준 점수 + 프로젝트 유사도 점수 + 우대사항 점수 - 부족 역량 패널티
```

### 점수 비율 예시

| 항목 | 비율 |
|---|---:|
| 기술 스택 일치도 | 35% |
| 직무 카테고리 적합도 | 20% |
| 경력 수준 적합도 | 15% |
| 프로젝트 경험 유사도 | 15% |
| 우대사항 일치도 | 10% |
| 지역/근무 형태 적합도 | 5% |

### 추천 결과 예시

```json
{
  "job_id": "job_123",
  "company_name": "ABC Tech",
  "job_title": "주니어 백엔드 개발자",
  "match_score": 87,
  "match_level": "매우 적합",
  "matched_skills": ["Python", "MySQL", "FastAPI"],
  "missing_skills": ["Docker", "AWS"],
  "reason": "사용자의 Python 백엔드 프로젝트 경험과 공고의 API 개발 업무가 잘 맞습니다.",
  "improvement_advice": [
    "Docker를 활용한 배포 경험을 포트폴리오에 추가하면 좋습니다.",
    "AWS EC2 또는 RDS를 사용한 간단한 배포 프로젝트를 진행하면 적합도가 높아집니다."
  ]
}
```

---

## 5.6 부족 역량 분석 기능

추천된 공고별로 사용자가 부족한 부분을 분석한다.

### 분석 항목

- 부족한 기술 스택
- 부족한 프로젝트 경험
- 부족한 도메인 지식
- 부족한 협업 경험
- 이력서에서 강조되지 않은 부분
- 지원 전 보완하면 좋은 내용

### 출력 예시

```json
{
  "missing_skills": ["AWS", "Docker", "Redis"],
  "resume_gaps": [
    "배포 경험이 명확하게 드러나지 않음",
    "팀 프로젝트에서 맡은 역할이 구체적이지 않음"
  ],
  "recommended_actions": [
    "Docker로 기존 프로젝트를 컨테이너화하기",
    "AWS EC2에 프로젝트 배포하기",
    "README에 아키텍처 다이어그램 추가하기",
    "이력서 프로젝트 설명에 문제 해결 과정 추가하기"
  ]
}
```

---

## 5.7 사용자 대시보드 기능

프론트엔드는 사용자가 추천 결과를 쉽게 확인할 수 있도록 구성한다.

### 주요 화면

1. 이력서 입력 화면
2. 크롤링 설정 화면
3. 분석 진행 상태 화면
4. 추천 채용 공고 목록 화면
5. 채용 공고 상세 분석 화면
6. 부족 역량 분석 화면
7. 학습 로드맵 화면
8. 저장한 공고 목록 화면
9. 지원 상태 관리 화면

### 추천 공고 목록 UI

각 공고 카드에는 다음 내용을 표시한다.

- 회사명
- 채용 제목
- 적합도 점수
- 적합도 등급
- 핵심 매칭 기술
- 부족한 기술
- 근무 지역
- 경력 조건
- 마감일
- 원문 링크

---

## 6. 데이터베이스 설계

## 6.1 MySQL 테이블 설계

### users

```sql
CREATE TABLE users (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(255) UNIQUE,
  name VARCHAR(100),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### resumes

```sql
CREATE TABLE resumes (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  title VARCHAR(255),
  original_text LONGTEXT,
  parsed_summary JSON,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### job_recommendations

```sql
CREATE TABLE job_recommendations (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  resume_id BIGINT NOT NULL,
  job_posting_mongo_id VARCHAR(255) NOT NULL,
  match_score FLOAT,
  match_level VARCHAR(50),
  matched_skills JSON,
  missing_skills JSON,
  reason TEXT,
  improvement_advice JSON,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (resume_id) REFERENCES resumes(id)
);
```

### saved_jobs

```sql
CREATE TABLE saved_jobs (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  job_posting_mongo_id VARCHAR(255) NOT NULL,
  status VARCHAR(50) DEFAULT 'saved',
  memo TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

---

## 6.2 MongoDB 컬렉션 설계

### job_postings

```json
{
  "_id": "ObjectId",
  "source": "wanted",
  "url": "https://...",
  "company_name": "회사명",
  "job_title": "채용 제목",
  "location": "서울",
  "employment_type": "정규직",
  "career_level": "신입",
  "salary": null,
  "raw_text": "공고 원문 전체",
  "job_description": "주요 업무",
  "requirements": "자격 요건",
  "preferred": "우대 사항",
  "deadline": "2026-06-30",
  "crawled_at": "2026-05-19T00:00:00Z",
  "analysis": {
    "job_category": "백엔드 개발자",
    "required_skills": ["Python", "FastAPI", "MySQL"],
    "preferred_skills": ["Docker", "AWS"],
    "main_tasks": ["API 개발", "DB 설계"],
    "required_experience_years": 0,
    "is_entry_level_available": true
  },
  "embedding": []
}
```

---

## 7. Backend API 설계

## 7.1 Resume API

### POST /api/resumes

이력서 텍스트 또는 파일을 등록한다.

Request:

```json
{
  "user_id": 1,
  "title": "백엔드 개발자 이력서",
  "resume_text": "이력서 원문"
}
```

Response:

```json
{
  "resume_id": 1,
  "message": "이력서가 저장되었습니다."
}
```

### POST /api/resumes/{resume_id}/analyze

이력서를 AI로 분석한다.

Response:

```json
{
  "resume_id": 1,
  "analysis": {
    "core_skills": ["Python", "React", "MySQL"],
    "job_categories": ["백엔드 개발", "풀스택 개발"],
    "strengths": [],
    "weaknesses": []
  }
}
```

---

## 7.2 Crawling API

### POST /api/crawling/jobs

채용 공고 크롤링을 실행한다.

Request:

```json
{
  "sources": ["wanted", "saramin"],
  "keyword": "백엔드 개발자",
  "limit": 200,
  "location": "서울",
  "career_level": "신입"
}
```

Response:

```json
{
  "task_id": "crawl_task_123",
  "status": "started"
}
```

### GET /api/crawling/tasks/{task_id}

크롤링 진행 상태를 조회한다.

Response:

```json
{
  "task_id": "crawl_task_123",
  "status": "running",
  "collected_count": 86,
  "target_count": 200
}
```

---

## 7.3 Recommendation API

### POST /api/recommendations/run

사용자 이력서와 크롤링된 채용 공고를 비교하여 추천 결과를 생성한다.

Request:

```json
{
  "user_id": 1,
  "resume_id": 1,
  "job_limit": 200,
  "top_k": 20
}
```

Response:

```json
{
  "recommendation_run_id": "run_123",
  "status": "completed",
  "results": [
    {
      "job_id": "mongo_object_id",
      "company_name": "ABC Tech",
      "job_title": "주니어 백엔드 개발자",
      "match_score": 87,
      "match_level": "매우 적합",
      "matched_skills": ["Python", "MySQL"],
      "missing_skills": ["Docker", "AWS"],
      "reason": "사용자의 백엔드 프로젝트 경험과 공고의 주요 업무가 잘 맞습니다."
    }
  ]
}
```

---

## 8. AI 에이전트 역할 정의

이 시스템의 AI 에이전트는 다음 역할을 수행한다.

### 8.1 Resume Analyzer Agent

사용자의 이력서를 읽고 구조화한다.

역할:

- 기술 스택 추출
- 프로젝트 경험 분석
- 직무 적합성 분석
- 강점/약점 도출
- 경력 수준 판단

### 8.2 Job Posting Analyzer Agent

채용 공고를 읽고 구조화한다.

역할:

- 필수 기술 추출
- 우대 기술 추출
- 주요 업무 요약
- 신입 가능 여부 판단
- 직무 카테고리 분류

### 8.3 Matching Agent

사용자 프로필과 채용 공고를 비교한다.

역할:

- 기술 스택 비교
- 경력 수준 비교
- 프로젝트 경험 유사도 판단
- 적합도 점수 계산
- 추천 순위 산정

### 8.4 Career Coach Agent

사용자가 부족한 부분을 보완할 수 있도록 조언한다.

역할:

- 부족 기술 설명
- 학습 로드맵 제안
- 프로젝트 아이디어 제안
- 이력서 개선 방향 제안
- 지원 전략 제안

---

## 9. LLM 프롬프트 설계

## 9.1 이력서 분석 프롬프트

```text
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

반드시 JSON 형식으로만 출력한다.

입력 이력서:
{{resume_text}}

출력 형식:
{
  "core_skills": [],
  "secondary_skills": [],
  "projects": [],
  "job_categories": [],
  "career_level": "",
  "strengths": [],
  "weaknesses": [],
  "unclear_points": []
}
```

---

## 9.2 채용 공고 분석 프롬프트

```text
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

반드시 JSON 형식으로만 출력한다.

채용 공고 원문:
{{job_posting_text}}

출력 형식:
{
  "job_category": "",
  "required_skills": [],
  "preferred_skills": [],
  "main_tasks": [],
  "required_experience_years": 0,
  "is_entry_level_available": true,
  "important_keywords": []
}
```

---

## 9.3 매칭 분석 프롬프트

```text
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

반드시 JSON 형식으로만 출력한다.

사용자 프로필:
{{resume_analysis}}

채용 공고 분석 결과:
{{job_analysis}}

출력 형식:
{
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
}
```

---

## 10. 매칭 알고리즘 설계

## 10.1 기본 매칭 점수 계산

```python
def calculate_match_score(user_profile, job_analysis):
    score = 0

    score += skill_match_score(user_profile, job_analysis) * 0.35
    score += job_category_score(user_profile, job_analysis) * 0.20
    score += career_level_score(user_profile, job_analysis) * 0.15
    score += project_similarity_score(user_profile, job_analysis) * 0.15
    score += preferred_skill_score(user_profile, job_analysis) * 0.10
    score += location_score(user_profile, job_analysis) * 0.05

    return round(score, 2)
```

## 10.2 기술 스택 점수

```python
def skill_match_score(user_profile, job_analysis):
    user_skills = set(user_profile["core_skills"] + user_profile["secondary_skills"])
    required_skills = set(job_analysis["required_skills"])

    if not required_skills:
        return 50

    matched = user_skills.intersection(required_skills)
    return len(matched) / len(required_skills) * 100
```

## 10.3 추천 등급

```python
def get_match_level(score):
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
```

---

## 11. 크롤링 설계

## 11.1 크롤러 구조

```text
crawlers/
  base_crawler.py
  wanted_crawler.py
  saramin_crawler.py
  jobkorea_crawler.py
  linkedin_crawler.py
```

## 11.2 BaseCrawler 인터페이스

```python
class BaseCrawler:
    def search_jobs(self, keyword: str, limit: int):
        raise NotImplementedError

    def parse_job_detail(self, url: str):
        raise NotImplementedError

    def normalize_job_data(self, raw_data: dict):
        raise NotImplementedError
```

## 11.3 크롤링 주의사항

- robots.txt 확인
- 과도한 요청 방지
- 요청 간 딜레이 추가
- User-Agent 설정
- 실패한 URL 재시도
- 중복 공고 제거
- 사이트 구조 변경에 대비한 예외 처리
- 크롤링 금지 사이트는 공식 API 또는 수동 URL 입력으로 대체

---

## 12. React 화면 구성

## 12.1 페이지 구조

```text
src/
  pages/
    ResumeInputPage.tsx
    CrawlingSettingsPage.tsx
    AnalysisProgressPage.tsx
    RecommendationListPage.tsx
    JobDetailPage.tsx
    SkillGapPage.tsx
    SavedJobsPage.tsx
  components/
    ResumeForm.tsx
    JobCard.tsx
    MatchScoreBadge.tsx
    SkillTag.tsx
    GapAnalysisPanel.tsx
    LoadingProgress.tsx
  api/
    resumeApi.ts
    crawlingApi.ts
    recommendationApi.ts
```

## 12.2 추천 결과 카드

JobCard 컴포넌트는 다음 정보를 표시한다.

```tsx
type JobCardProps = {
  companyName: string;
  jobTitle: string;
  matchScore: number;
  matchLevel: string;
  matchedSkills: string[];
  missingSkills: string[];
  location: string;
  deadline: string;
  url: string;
};
```

---

## 13. 백엔드 폴더 구조

```text
backend/
  app/
    main.py
    config.py
    database/
      mysql.py
      mongodb.py
    models/
      user.py
      resume.py
      recommendation.py
    schemas/
      resume_schema.py
      job_schema.py
      recommendation_schema.py
    routers/
      resume_router.py
      crawling_router.py
      recommendation_router.py
    services/
      resume_service.py
      crawling_service.py
      job_analysis_service.py
      matching_service.py
      career_coach_service.py
      embedding_service.py
    crawlers/
      base_crawler.py
      wanted_crawler.py
      saramin_crawler.py
      jobkorea_crawler.py
    llm/
      client.py
      prompts.py
    utils/
      text_cleaner.py
      file_parser.py
      score_calculator.py
```

---

## 14. 환경 변수

`.env` 파일 예시:

```env
APP_ENV=development

MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=password
MYSQL_DATABASE=job_agent

MONGODB_URI=mongodb://localhost:27017
MONGODB_DATABASE=job_agent

OPENAI_API_KEY=your_openai_api_key
CLAUDE_API_KEY=your_claude_api_key

CRAWLING_DELAY_SECONDS=2
DEFAULT_CRAWLING_LIMIT=200
```

---

## 15. 개발 우선순위

## Phase 1. MVP

1. 이력서 텍스트 입력
2. 이력서 AI 분석
3. 수동 채용 공고 URL 또는 샘플 공고 입력
4. 채용 공고 AI 분석
5. 사용자-공고 매칭 점수 계산
6. 추천 결과 화면 출력

## Phase 2. 크롤링 확장

1. 원티드 또는 사람인 크롤러 1개 구현
2. 200개 공고 수집
3. MongoDB 저장
4. 중복 제거
5. 크롤링 진행 상태 표시

## Phase 3. 추천 고도화

1. 임베딩 기반 유사도 검색
2. LLM 기반 정성 평가
3. 추천 이유 생성
4. 부족 역량 분석
5. 학습 로드맵 생성

## Phase 4. 사용자 관리

1. 로그인
2. 이력서 여러 개 저장
3. 추천 결과 저장
4. 지원 상태 관리
5. 관심 공고 메모 기능

---

## 16. Codex / Claude Code 개발 지시 프롬프트

아래 프롬프트를 Codex 또는 Claude Code에 입력하여 개발을 시작한다.

```text
너는 시니어 풀스택 개발자다.
Python FastAPI, React, MongoDB, MySQL을 사용해서 AI 채용 정보 서포트 에이전트를 개발해야 한다.

목표:
사용자의 이력서 또는 경력 정보를 입력받고, 채용 공고를 크롤링 또는 입력받아 사용자의 역량과 가장 잘 맞는 채용 공고를 추천하는 웹 애플리케이션을 만들어라.

핵심 기능:
1. 사용자가 이력서 텍스트를 입력할 수 있어야 한다.
2. 입력된 이력서를 AI 분석용 구조화 데이터로 변환해야 한다.
3. 채용 공고를 크롤링하거나 샘플 데이터로 입력받을 수 있어야 한다.
4. 채용 공고를 AI 분석용 구조화 데이터로 변환해야 한다.
5. 사용자 이력서와 채용 공고를 비교해서 100점 만점의 적합도 점수를 계산해야 한다.
6. 상위 추천 공고를 리스트로 보여줘야 한다.
7. 각 공고별로 매칭된 기술, 부족한 기술, 추천 이유, 보완 방법을 보여줘야 한다.
8. 추천 결과를 저장할 수 있어야 한다.

기술 스택:
- Backend: Python, FastAPI, Pydantic, SQLAlchemy
- Frontend: React, TypeScript, Vite, Axios, Tailwind CSS
- Database: MySQL, MongoDB
- AI: OpenAI API 또는 Claude API를 교체 가능하게 추상화

개발 방식:
1. 먼저 백엔드 프로젝트 구조를 생성한다.
2. FastAPI 서버를 만든다.
3. MySQL 연결 모듈과 MongoDB 연결 모듈을 만든다.
4. 이력서 등록 API를 만든다.
5. 이력서 분석 서비스를 만든다.
6. 채용 공고 저장 및 분석 서비스를 만든다.
7. 매칭 점수 계산 서비스를 만든다.
8. 추천 실행 API를 만든다.
9. React 프론트엔드를 만든다.
10. 이력서 입력 화면, 추천 결과 화면, 공고 상세 화면을 만든다.
11. 전체 실행 방법을 README.md에 정리한다.

주의사항:
- 크롤링은 사이트 정책을 준수하도록 구현한다.
- 초기 MVP에서는 실제 크롤링 대신 샘플 채용 공고 JSON으로 테스트 가능하게 만든다.
- AI API 키는 .env에서 관리한다.
- LLM 호출부는 교체 가능하도록 interface 형태로 만든다.
- 모든 주요 함수에는 주석을 작성한다.
- 에러 처리를 포함한다.
- 프론트엔드는 사용자가 바로 흐름을 이해할 수 있게 단순하고 명확하게 만든다.

결과물:
- 실행 가능한 backend 폴더
- 실행 가능한 frontend 폴더
- README.md
- .env.example
- 샘플 이력서 데이터
- 샘플 채용 공고 데이터
```

---

## 17. MVP에서 반드시 구현할 최소 기능

최초 버전에서는 다음 기능만 완성해도 된다.

1. 이력서 텍스트 입력
2. 샘플 채용 공고 20개 입력
3. 이력서 분석
4. 채용 공고 분석
5. 매칭 점수 계산
6. 추천 순위 출력
7. 부족 기술 및 개선 조언 출력

실제 채용 사이트 크롤링은 MVP 이후에 추가한다.

---

## 18. 추가 확장 아이디어

- 이력서 자동 개선 기능
- 채용 공고별 자기소개서 초안 생성
- 회사별 지원 전략 생성
- 기술 스택별 학습 로드맵 생성
- GitHub 프로필 자동 분석
- 포트폴리오 개선 피드백
- 면접 예상 질문 생성
- 지원한 회사 상태 관리
- 마감일 알림 기능
- 직무별 시장 트렌드 분석

---

## 19. 성공 기준

이 프로젝트의 성공 기준은 다음과 같다.

1. 사용자가 이력서를 입력하면 구조화된 프로필이 생성된다.
2. 최소 200개의 채용 공고를 수집하거나 저장할 수 있다.
3. 각 채용 공고에 대해 적합도 점수를 계산할 수 있다.
4. 사용자는 자신에게 가장 적합한 공고를 상위 순위로 확인할 수 있다.
5. 사용자는 왜 해당 공고가 추천되었는지 이해할 수 있다.
6. 사용자는 어떤 기술과 경험을 보완해야 하는지 알 수 있다.
7. 프론트엔드에서 추천 결과를 직관적으로 확인할 수 있다.

---

## 20. 최종 방향성

이 시스템은 단순히 채용 공고를 모아 보여주는 서비스가 아니라, 사용자의 현재 역량과 목표 직무 사이의 차이를 분석하고 실질적인 성장 방향을 제안하는 AI 커리어 코치가 되어야 한다.

따라서 추천 결과에는 항상 다음 세 가지가 포함되어야 한다.

1. 이 공고가 사용자에게 적합한 이유
2. 사용자가 부족한 부분
3. 지원 가능성을 높이기 위해 지금 해야 할 행동
