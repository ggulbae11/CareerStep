# CareerStep — AI 채용 서포트 에이전트

사용자의 이력서를 AI로 분석하고, 채용 공고와 매칭하여 가장 적합한 채용 공고를 추천하는 풀스택 웹 애플리케이션입니다.

---

## 기술 스택

| 영역 | 기술 |
|---|---|
| 백엔드 | Python 3.11+, FastAPI, Pydantic, SQLAlchemy |
| 프론트엔드 | React 18, TypeScript, Vite, Tailwind CSS, TanStack Query |
| 데이터베이스 | MySQL (사용자/추천 데이터), MongoDB (공고 원문/분석) |
| AI | OpenAI API / Claude API (교체 가능 추상화) |
| 크롤링 | httpx, BeautifulSoup4, Playwright (선택) |

---

## 프로젝트 구조

```
CareerStep/
├── backend/
│   ├── app/
│   │   ├── main.py               # FastAPI 진입점
│   │   ├── config.py             # 환경 변수 설정
│   │   ├── database/
│   │   │   ├── mysql.py          # MySQL 연결
│   │   │   └── mongodb.py        # MongoDB 연결
│   │   ├── models/               # SQLAlchemy ORM 모델
│   │   ├── schemas/              # Pydantic 스키마
│   │   ├── routers/              # API 라우터
│   │   ├── services/             # 비즈니스 로직
│   │   ├── crawlers/             # 채용 사이트 크롤러
│   │   ├── llm/                  # LLM 클라이언트 & 프롬프트
│   │   └── utils/                # 유틸리티 함수
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── pages/                # 페이지 컴포넌트
│   │   ├── components/           # 재사용 컴포넌트
│   │   └── api/                  # API 클라이언트
│   ├── public/
│   │   └── sample_jobs.json      # 샘플 채용 공고 데이터
│   └── package.json
└── data/
    ├── sample_resume.json        # 샘플 이력서
    └── sample_jobs.json          # 샘플 채용 공고 20개
```

---

## 빠른 시작

### 1. 사전 요구사항

- Python 3.11+
- Node.js 18+
- MySQL 8.0+
- MongoDB 6.0+

### 2. 백엔드 설정

```bash
cd backend

# 가상환경 생성 및 활성화
python -m venv venv
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# 패키지 설치
pip install -r requirements.txt

# 환경 변수 설정
cp .env.example .env
# .env 파일을 열어 DB 정보와 API 키를 입력하세요
```

**.env 주요 설정:**
```env
MYSQL_HOST=localhost
MYSQL_PASSWORD=your_mysql_password
OPENAI_API_KEY=your_openai_api_key   # 또는 비워두면 Mock LLM 사용
CLAUDE_API_KEY=your_claude_api_key
LLM_PROVIDER=openai                  # openai 또는 claude
```

> API 키 없이도 Mock LLM으로 테스트 가능합니다. (기능 확인용)

```bash
# MySQL 데이터베이스 생성
mysql -u root -p -e "CREATE DATABASE job_agent CHARACTER SET utf8mb4;"

# 서버 실행
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

백엔드 API 문서: http://localhost:8000/docs

### 3. 프론트엔드 설정

```bash
cd frontend

# 패키지 설치
npm install

# 개발 서버 실행
npm run dev
```

프론트엔드: http://localhost:5173

---

## MVP 사용 가이드 (API 키 없이 테스트)

1. **이력서 입력** — `http://localhost:5173` 접속 후 "샘플 불러오기" 클릭
2. **이력서 저장 및 분석** — "이력서 저장 및 AI 분석 시작" 버튼 클릭
3. **샘플 공고 로드** — "채용공고 수집" 탭에서 "샘플 공고 20개 불러오기" 클릭
4. **추천 분석** — "추천 결과" 탭에서 "추천 분석 시작" 클릭
5. **결과 확인** — 공고별 적합도 점수, 매칭 기술, 부족 기술, 개선 조언 확인

---

## API 엔드포인트

### 이력서

| 메서드 | 경로 | 설명 |
|---|---|---|
| POST | `/api/resumes` | 이력서 텍스트 저장 |
| POST | `/api/resumes/upload` | PDF/DOCX 파일 업로드 |
| POST | `/api/resumes/{id}/analyze` | AI 이력서 분석 |
| GET | `/api/resumes/{id}` | 이력서 조회 |
| GET | `/api/resumes/user/{user_id}` | 사용자 이력서 목록 |

### 채용 공고 크롤링

| 메서드 | 경로 | 설명 |
|---|---|---|
| POST | `/api/crawling/jobs` | 크롤링 시작 |
| GET | `/api/crawling/tasks/{task_id}` | 크롤링 진행 상태 |
| POST | `/api/crawling/jobs/sample` | 샘플 공고 저장 |
| GET | `/api/crawling/jobs` | 저장된 공고 목록 |

### 추천

| 메서드 | 경로 | 설명 |
|---|---|---|
| POST | `/api/recommendations/run` | 추천 분석 실행 |
| GET | `/api/recommendations/skill-gap` | 부족 역량 분석 |
| POST | `/api/recommendations/saved` | 공고 저장 |
| GET | `/api/recommendations/saved/user/{user_id}` | 저장한 공고 목록 |
| PATCH | `/api/recommendations/saved/{id}` | 지원 상태 업데이트 |

---

## AI 에이전트 구조

```
Resume Analyzer Agent    → 이력서 구조화 (기술, 경력, 강약점)
Job Posting Analyzer     → 공고 구조화 (필수기술, 주요업무)
Matching Agent           → 적합도 점수 계산 (기술 35% + 직무 20% + 경력 15% + 프로젝트 15% + 우대 10% + 지역 5%)
Career Coach Agent       → 부족 역량 분석, 학습 로드맵, 지원 전략 제안
```

---

## 개발 로드맵

| Phase | 상태 | 내용 |
|---|---|---|
| Phase 1 (MVP) | ✅ 구현 | 이력서 입력, AI 분석, 샘플 공고 매칭, 추천 결과 |
| Phase 2 | 🔜 예정 | 원티드/사람인 실제 크롤러 구현 |
| Phase 3 | 🔜 예정 | 임베딩 기반 유사도 검색, LLM 정성 평가 고도화 |
| Phase 4 | 🔜 예정 | 로그인/회원 관리, 다중 이력서, 마감 알림 |

---

## 환경 변수 전체 목록

| 변수 | 기본값 | 설명 |
|---|---|---|
| `MYSQL_HOST` | localhost | MySQL 호스트 |
| `MYSQL_PORT` | 3306 | MySQL 포트 |
| `MYSQL_USER` | root | MySQL 사용자 |
| `MYSQL_PASSWORD` | password | MySQL 비밀번호 |
| `MYSQL_DATABASE` | job_agent | 데이터베이스명 |
| `MONGODB_URI` | mongodb://localhost:27017 | MongoDB 연결 URI |
| `MONGODB_DATABASE` | job_agent | MongoDB 데이터베이스명 |
| `OPENAI_API_KEY` | — | OpenAI API 키 (선택) |
| `CLAUDE_API_KEY` | — | Claude API 키 (선택) |
| `LLM_PROVIDER` | openai | LLM 제공자 (openai/claude) |
| `CRAWLING_DELAY_SECONDS` | 2 | 크롤링 요청 간격 (초) |
| `DEFAULT_CRAWLING_LIMIT` | 200 | 기본 크롤링 개수 |

---

## 크롤링 주의사항

각 채용 사이트의 `robots.txt` 및 이용약관을 반드시 확인하세요.
- **원티드**: 파트너 API 사용 권장
- **사람인**: [공식 API](https://www.saramin.co.kr/zf_user/help/api) 사용 권장
- **잡코리아**: 크롤링 정책 확인 후 진행

MVP 단계에서는 실제 크롤링 대신 `sample_jobs.json`으로 테스트하세요.
