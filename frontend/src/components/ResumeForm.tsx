import { useState } from "react";

interface Props {
  onSubmit: (text: string, title: string) => void;
  loading?: boolean;
}

const SAMPLE_RESUME = `이름: 김개발
희망 직무: 백엔드 개발자, AI 엔지니어

기술 스택:
- 언어: Python, JavaScript, TypeScript
- 프레임워크: FastAPI, React, Node.js
- 데이터베이스: MySQL, MongoDB, Redis
- 기타: Git, Docker (기초), Linux

프로젝트 경험:
1. AI 채용 매칭 플랫폼 (2024.01 ~ 2024.06)
   - FastAPI + React + MongoDB 기반 풀스택 웹 서비스 개발
   - OpenAI API를 활용한 이력서 분석 기능 구현
   - 담당: 백엔드 API 설계 및 구현, DB 설계

2. 온라인 쇼핑몰 백엔드 (2023.09 ~ 2023.12)
   - Python FastAPI 기반 REST API 개발
   - MySQL 데이터베이스 설계 및 최적화
   - 담당: API 개발, 데이터베이스 설계

학력: 컴퓨터공학과 졸업 (2024년)

자격증: 정보처리기사`;

export default function ResumeForm({ onSubmit, loading }: Props) {
  const [text, setText] = useState("");
  const [title, setTitle] = useState("내 이력서");

  const handleSample = () => setText(SAMPLE_RESUME);

  return (
    <div className="space-y-4">
      <div>
        <label className="label">이력서 제목</label>
        <input
          className="input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="백엔드 개발자 이력서"
        />
      </div>
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="label">이력서 내용</label>
          <button
            type="button"
            onClick={handleSample}
            className="text-xs text-blue-600 hover:underline"
          >
            샘플 불러오기
          </button>
        </div>
        <textarea
          className="input resize-none"
          rows={16}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="이력서 텍스트를 붙여넣으세요. 기술 스택, 프로젝트 경험, 학력, 자격증 등을 포함하면 더 정확한 분석이 가능합니다."
        />
        <p className="text-xs text-gray-400 mt-1">{text.length}자</p>
      </div>
      <button
        className="btn-primary w-full"
        onClick={() => onSubmit(text, title)}
        disabled={loading || !text.trim()}
      >
        {loading ? "저장 중..." : "이력서 저장 및 AI 분석 시작"}
      </button>
    </div>
  );
}
