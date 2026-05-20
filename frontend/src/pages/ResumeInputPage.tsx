import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ResumeForm from "../components/ResumeForm";
import SkillTag from "../components/SkillTag";
import { resumeApi, type ResumeAnalysis } from "../api/resumeApi";

const USER_ID = 1; // MVP: 고정 사용자 ID

export default function ResumeInputPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resumeId, setResumeId] = useState<number | null>(null);
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);

  const handleSubmit = async (text: string, title: string) => {
    if (!text.trim()) return;
    setLoading(true);
    setError("");
    try {
      // 1. 이력서 저장
      const { resume_id } = await resumeApi.create({ user_id: USER_ID, title, resume_text: text });
      setResumeId(resume_id);

      // 2. AI 분석
      const result = await resumeApi.analyze(resume_id);
      setAnalysis(result.analysis);

      // resumeId를 로컬 스토리지에 저장 (다른 페이지에서 활용)
      localStorage.setItem("resumeId", String(resume_id));
    } catch (e: unknown) {
      setError("오류가 발생했습니다. 백엔드 서버가 실행 중인지 확인하세요.");
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">이력서 입력</h1>
        <p className="text-gray-500 mt-1">
          이력서를 입력하면 AI가 분석하여 가장 적합한 채용 공고를 추천합니다.
        </p>
      </div>

      <div className="card">
        <ResumeForm onSubmit={handleSubmit} loading={loading} />
        {error && (
          <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
            {error}
          </div>
        )}
      </div>

      {/* 분석 결과 */}
      {analysis && resumeId && (
        <div className="card space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">AI 분석 결과</h2>
            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
              이력서 #{resumeId}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-2">경력 수준</p>
              <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold">
                {analysis.career_level || "미확인"}
              </span>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 mb-2">적합 직무</p>
              <div className="flex flex-wrap gap-1">
                {analysis.job_categories.map((c) => (
                  <span key={c} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-gray-500 mb-2">핵심 기술</p>
            <div className="flex flex-wrap gap-1">
              {analysis.core_skills.map((s) => (
                <SkillTag key={s} skill={s} variant="matched" />
              ))}
              {analysis.secondary_skills.map((s) => (
                <SkillTag key={s} skill={s} />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-2">강점</p>
              <ul className="space-y-1">
                {analysis.strengths.map((s, i) => (
                  <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                    <span className="text-green-500 mt-0.5">+</span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 mb-2">보완 필요</p>
              <ul className="space-y-1">
                {analysis.weaknesses.map((w, i) => (
                  <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                    <span className="text-orange-400 mt-0.5">△</span>
                    {w}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex gap-3 pt-2 flex-wrap">
            <button
              className="btn-primary flex-1"
              onClick={() => navigate("/recommendations")}
            >
              채용 공고 추천 받기
            </button>
            <button
              className="btn-secondary flex-1"
              onClick={() => navigate("/resumes")}
            >
              이력서 관리 보기
            </button>
            <button
              className="btn-secondary flex-1"
              onClick={() => navigate("/crawling")}
            >
              채용 공고 수집하기
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
