import re


def clean_text(text: str) -> str:
    """HTML 태그 및 불필요한 공백을 제거한다."""
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def normalize_skill(skill: str) -> str:
    """기술 스택 이름을 정규화한다."""
    skill = skill.strip()
    mappings = {
        "js": "JavaScript",
        "ts": "TypeScript",
        "py": "Python",
        "react.js": "React",
        "reactjs": "React",
        "node.js": "Node.js",
        "nodejs": "Node.js",
        "springboot": "Spring Boot",
        "spring-boot": "Spring Boot",
        "mysql": "MySQL",
        "mongodb": "MongoDB",
        "postgresql": "PostgreSQL",
        "postgres": "PostgreSQL",
    }
    return mappings.get(skill.lower(), skill)


def extract_skills_from_text(text: str) -> list[str]:
    """텍스트에서 기술 스택 키워드를 추출한다."""
    skill_keywords = [
        "Python", "Java", "JavaScript", "TypeScript", "Go", "Rust", "C++", "C#",
        "React", "Vue", "Angular", "Next.js", "Nuxt.js",
        "Node.js", "FastAPI", "Django", "Flask", "Spring Boot",
        "MySQL", "PostgreSQL", "MongoDB", "Redis", "Elasticsearch",
        "Docker", "Kubernetes", "AWS", "GCP", "Azure",
        "Git", "CI/CD", "Linux", "REST API", "GraphQL",
        "Kafka", "RabbitMQ", "Celery", "Nginx",
    ]
    found = []
    text_lower = text.lower()
    for skill in skill_keywords:
        if skill.lower() in text_lower:
            found.append(skill)
    return list(set(found))
