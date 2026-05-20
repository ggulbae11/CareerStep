from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.database.mysql import create_tables, SessionLocal
from app.database.mongodb import close_mongo_connection
from app.routers import resume_router, crawling_router, recommendation_router


def create_default_user():
    """MVP용 기본 유저(id=1)를 생성한다. 이미 존재하면 스킵."""
    from app.models.user import User
    db = SessionLocal()
    try:
        exists = db.query(User).filter(User.id == 1).first()
        if not exists:
            user = User(id=1, email="default@careerstep.ai", name="기본 사용자")
            db.add(user)
            db.commit()
            print("기본 유저(id=1) 생성 완료")
    except Exception as e:
        db.rollback()
        print(f"기본 유저 생성 실패: {e}")
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # 시작 시 MySQL 테이블 생성 + 기본 유저 생성
    try:
        create_tables()
        create_default_user()
    except Exception as e:
        print(f"MySQL 초기화 실패 (계속 진행): {e}")
    yield
    # 종료 시 MongoDB 연결 해제
    await close_mongo_connection()


app = FastAPI(
    title="CareerStep AI 채용 서포트 에이전트",
    description="사용자 이력서를 분석하고 최적의 채용 공고를 추천하는 AI 에이전트",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(resume_router.router)
app.include_router(crawling_router.router)
app.include_router(recommendation_router.router)


@app.get("/")
def root():
    return {
        "service": "CareerStep API",
        "version": "1.0.0",
        "docs": "/docs",
    }


@app.get("/health")
def health_check():
    return {"status": "ok"}
