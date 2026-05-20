import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { resumeApi, type Resume, type ResumeAnalysis } from "../api/resumeApi";
import SkillTag from "../components/SkillTag";

const USER_ID = 1;

const LEVEL_COLOR: Record<string, string> = {
  신입: "bg-green-100 text-green-700",
  주니어: "bg-blue-100 text-blue-700",
  미들: "bg-yellow-100 text-yellow-700",
  시니어: "bg-red-100 text-red-700",
};

export default function ResumeManagePage() {
  const navigate = useNavigate();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [activeResumeId, setActiveResumeId] = useState<number | null>(
    Number(localStorage.getItem("resumeId")) || null
  );

  const load = async () => {
    setLoading(true);
    try {
      const data = await resumeApi.listByUser(USER_ID);
      setResumes(data);
    } catch {
      setResumes([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm("이력서를 삭제하시겠습니까? 연결된 추천 결과도 함께 삭제됩니다.")) return;
    setDeletingId(id);
    try {
      await resumeApi.delete(id);
      setResumes((prev) => prev.filter((r) => r.id !== id));
      // 삭제한 게 현재 활성 이력서라면 초기화
      if (activeResumeId === id) {
        localStorage.removeItem("resumeId");
        setActiveResumeId(null);
      }
    } catch {
      alert("삭제에 실패했습니다.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleSelect = (id: number) => {
    localStorage.setItem("resumeId", String(id));
    setActiveResumeId(id);
  };

  const handleGoMatch = (id: number) => {
    localStorage.setItem("resumeId", String(id));
    setActiveResumeId(id);
    navigate("/recommendations");
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">이력서 관리</h1>
          <p className="text-gray-500 mt-1">저장된 이력서를 조회하고 채용 공고 매칭에 사용할 이력서를 선택하세요.</p>
        </div>
        <button
          className="btn-primary text-sm"
          onClick={() => navigate("/")}
        >
          + 새 이력서 작성
        </button>
      </div>

      {/* 활성 이력서 안내 */}
      {activeResumeId && (
        <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700">
          <span className="font-semibold">현재 매칭에 사용 중인 이력서:</span>
          <span>이력서 #{activeResumeId}</span>
          <button
            className="ml-auto text-blue-500 hover:underline text-xs"
            onClick={() => navigate("/recommendations")}
          >
            추천 받으러 가기 →
          </button>
        </div>
      )}

      {/* 이력서 목록 */}
      {loading ? (
        <div className="card text-center py-10 text-gray-400">불러오는 중...</div>
      ) : resumes.length === 0 ? (
        <div className="card text-center py-14 space-y-3">
          <p className="text-gray-400 text-lg">저장된 이력서가 없습니다</p>
          <button className="btn-primary text-sm" onClick={() => navigate("/")}>
            이력서 작성하기
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {resumes.map((resume) => {
            const isActive = activeResumeId === resume.id;
            const isExpanded = expandedId === resume.id;
            const analysis = resume.parsed_summary as ResumeAnalysis | null;

            return (
              <div
                key={resume.id}
                className={`card transition-all ${isActive ? "border-blue-400 ring-1 ring-blue-300" : ""}`}
              >
                {/* 카드 헤더 */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-gray-900 text-base">
                        {resume.title || "제목 없음"}
                      </h3>
                      {isActive && (
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">
                          매칭 중
                        </span>
                      )}
                      {analysis?.career_level && (
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${LEVEL_COLOR[analysis.career_level] ?? "bg-gray-100 text-gray-600"}`}>
                          {analysis.career_level}
                        </span>
                      )}
                      {analysis ? (
                        <span className="text-xs bg-green-50 text-green-600 px-2 py-0.5 rounded-full">AI 분석 완료</span>
                      ) : (
                        <span className="text-xs bg-yellow-50 text-yellow-600 px-2 py-0.5 rounded-full">미분석</span>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                      #{resume.id} · {new Date(resume.created_at).toLocaleDateString("ko-KR", {
                        year: "numeric", month: "long", day: "numeric",
                      })}
                    </p>
                    {/* 핵심 기술 미리보기 */}
                    {analysis?.core_skills && analysis.core_skills.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {analysis.core_skills.slice(0, 6).map((s) => (
                          <SkillTag key={s} skill={s} variant="matched" />
                        ))}
                        {analysis.core_skills.length > 6 && (
                          <span className="text-xs text-gray-400">+{analysis.core_skills.length - 6}</span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* 액션 버튼 */}
                  <div className="flex flex-col gap-2 shrink-0">
                    {!isActive ? (
                      <button
                        className="btn-primary text-xs px-3 py-1.5"
                        onClick={() => handleSelect(resume.id)}
                      >
                        매칭에 사용
                      </button>
                    ) : (
                      <button
                        className="btn-secondary text-xs px-3 py-1.5 border-blue-300 text-blue-600"
                        onClick={() => handleGoMatch(resume.id)}
                      >
                        추천 받기 →
                      </button>
                    )}
                    <button
                      className="text-xs text-gray-400 hover:text-gray-600 text-center"
                      onClick={() => setExpandedId(isExpanded ? null : resume.id)}
                    >
                      {isExpanded ? "접기 ▲" : "상세 보기 ▼"}
                    </button>
                    <button
                      className="text-xs text-red-400 hover:text-red-600 text-center"
                      onClick={() => handleDelete(resume.id)}
                      disabled={deletingId === resume.id}
                    >
                      {deletingId === resume.id ? "삭제 중..." : "삭제"}
                    </button>
                  </div>
                </div>

                {/* 펼쳐진 상세 내용 */}
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-gray-100 space-y-4">
                    {analysis ? (
                      <>
                        {/* 직무 카테고리 */}
                        {analysis.job_categories?.length > 0 && (
                          <div>
                            <p className="text-xs font-semibold text-gray-500 mb-1">적합 직무</p>
                            <div className="flex flex-wrap gap-1">
                              {analysis.job_categories.map((c) => (
                                <span key={c} className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded">
                                  {c}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* 기술 스택 전체 */}
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs font-semibold text-gray-500 mb-1">핵심 기술</p>
                            <div className="flex flex-wrap gap-1">
                              {analysis.core_skills?.map((s) => (
                                <SkillTag key={s} skill={s} variant="matched" />
                              ))}
                            </div>
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-gray-500 mb-1">보조 기술</p>
                            <div className="flex flex-wrap gap-1">
                              {analysis.secondary_skills?.map((s) => (
                                <SkillTag key={s} skill={s} />
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* 강점 / 약점 */}
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs font-semibold text-gray-500 mb-1">강점</p>
                            <ul className="space-y-0.5">
                              {analysis.strengths?.map((s, i) => (
                                <li key={i} className="text-xs text-gray-600 flex gap-1">
                                  <span className="text-green-500">+</span>{s}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-gray-500 mb-1">보완 필요</p>
                            <ul className="space-y-0.5">
                              {analysis.weaknesses?.map((w, i) => (
                                <li key={i} className="text-xs text-gray-600 flex gap-1">
                                  <span className="text-orange-400">△</span>{w}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        {/* 원문 미리보기 */}
                        {resume.original_text && (
                          <details className="group">
                            <summary className="text-xs text-gray-400 cursor-pointer hover:text-gray-600 select-none">
                              원문 이력서 보기 ▼
                            </summary>
                            <pre className="mt-2 text-xs text-gray-500 bg-gray-50 rounded p-3 whitespace-pre-wrap max-h-48 overflow-y-auto">
                              {resume.original_text}
                            </pre>
                          </details>
                        )}
                      </>
                    ) : (
                      <div className="text-center py-4 text-gray-400 text-sm">
                        <p>AI 분석 결과가 없습니다.</p>
                        <button
                          className="btn-secondary text-xs mt-2"
                          onClick={() => navigate(`/?resumeId=${resume.id}`)}
                        >
                          분석하러 가기
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
