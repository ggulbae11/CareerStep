import json
import re
from abc import ABC, abstractmethod
from typing import Optional

from app.config import get_settings

settings = get_settings()


class LLMClient(ABC):
    @abstractmethod
    async def complete(self, prompt: str) -> str:
        pass

    async def complete_json(self, prompt: str) -> dict:
        """LLM 응답에서 JSON을 파싱하여 반환한다."""
        response = await self.complete(prompt)
        return self._extract_json(response)

    def _extract_json(self, text: str) -> dict:
        """응답 텍스트에서 JSON 부분을 추출한다."""
        text = text.strip()
        # 마크다운 코드블록 제거
        text = re.sub(r"```json\s*", "", text)
        text = re.sub(r"```\s*", "", text)
        text = text.strip()
        try:
            return json.loads(text)
        except json.JSONDecodeError:
            # JSON 구간만 추출 시도
            match = re.search(r"\{.*\}", text, re.DOTALL)
            if match:
                return json.loads(match.group())
            return {}


class OpenAIClient(LLMClient):
    def __init__(self):
        try:
            from openai import AsyncOpenAI
            self._client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
        except ImportError:
            raise RuntimeError("openai 패키지를 설치하세요: pip install openai")

    async def complete(self, prompt: str) -> str:
        response = await self._client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.2,
        )
        return response.choices[0].message.content or ""


class ClaudeClient(LLMClient):
    def __init__(self):
        try:
            import anthropic
            self._client = anthropic.AsyncAnthropic(api_key=settings.CLAUDE_API_KEY)
        except ImportError:
            raise RuntimeError("anthropic 패키지를 설치하세요: pip install anthropic")

    async def complete(self, prompt: str) -> str:
        message = await self._client.messages.create(
            model="claude-sonnet-4-6",
            max_tokens=4096,
            messages=[{"role": "user", "content": prompt}],
        )
        return message.content[0].text


class MockLLMClient(LLMClient):
    """개발/테스트용 Mock LLM 클라이언트 (API 키 없이 사용 가능)."""

    async def complete(self, prompt: str) -> str:
        if "이력서" in prompt and "분석" in prompt:
            return json.dumps({
                "core_skills": ["Python", "React", "MySQL"],
                "secondary_skills": ["Docker", "FastAPI"],
                "projects": [{"title": "샘플 프로젝트", "description": "웹 애플리케이션 개발"}],
                "job_categories": ["백엔드 개발", "풀스택 개발"],
                "career_level": "주니어",
                "strengths": ["Python 기반 백엔드 개발 가능", "React를 활용한 프론트엔드 구현 가능"],
                "weaknesses": ["대규모 트래픽 처리 경험 부족", "클라우드 배포 경험 부족"],
                "unclear_points": ["팀 프로젝트 역할이 불명확"]
            }, ensure_ascii=False)
        elif "채용 공고" in prompt:
            return json.dumps({
                "job_category": "백엔드 개발자",
                "required_skills": ["Python", "FastAPI", "MySQL"],
                "preferred_skills": ["Docker", "AWS"],
                "main_tasks": ["REST API 개발", "DB 설계", "서비스 운영"],
                "required_experience_years": 0,
                "is_entry_level_available": True,
                "important_keywords": ["API", "DB", "Python"]
            }, ensure_ascii=False)
        else:
            return json.dumps({
                "match_score": 72,
                "match_level": "적합",
                "matched_skills": ["Python", "MySQL"],
                "missing_skills": ["Docker", "AWS"],
                "strong_points": ["Python 백엔드 경험 보유"],
                "weak_points": ["클라우드 경험 부족"],
                "reason": "Python 백엔드 경험이 공고 요구사항과 잘 맞습니다.",
                "improvement_advice": ["Docker를 활용한 배포 경험 추가", "AWS EC2 간단한 배포 프로젝트 진행"],
                "resume_edit_advice": ["배포 경험을 구체적으로 기술"],
                "recommended_project_ideas": ["Docker로 기존 프로젝트 컨테이너화"]
            }, ensure_ascii=False)


def get_llm_client() -> LLMClient:
    """설정에 따라 적절한 LLM 클라이언트를 반환한다."""
    if not settings.OPENAI_API_KEY and not settings.CLAUDE_API_KEY:
        return MockLLMClient()
    if settings.LLM_PROVIDER == "claude" and settings.CLAUDE_API_KEY:
        return ClaudeClient()
    if settings.OPENAI_API_KEY:
        return OpenAIClient()
    return MockLLMClient()
