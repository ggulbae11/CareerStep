import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import JobCard from "../components/JobCard";
import LoadingProgress from "../components/LoadingProgress";
import { recommendationApi, type RecommendationItem } from "../api/recommendationApi";
import { resumeApi, type Resume } from "../api/resumeApi";

const USER_ID = 1;
const MATCH_LEVELS = ["전체", "매우 적합", "적합", "보통", "도전 가능"];

export default function RecommendationListPage() {
  const navigate = useNavigate();

  // 이력서 목록
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState<number | null>(
    Number(localStorage.getItem("resumeId")) || null
  );
  const [resumeLoading, setResumeLoading] = useState(true);

  // 추천 결과
  const [results, setResults] = useState<RecommendationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [topK, setTopK] = useState(20);
  const [filterLevel, setFilterLevel] = useState("전체");
  const [runId, setRunId] = useState("");

  // 이력서 목록 로드
  useEffect(() => {
    resumeApi.listByUser(USER_ID)
      .then((data) => {
        setResumes(data);
        // 저장된 선택이 없으면 가장 최근 이력서를 기본 선택
        if (!selectedResumeId && data.length > 0) {
          setSelectedResumeId(data[0].id);
          localStorage.setItem("resumeId", String(data[0].id));
        }
      })
      .catch(() => setResumes([]))
      .finally(() => setResumeLoading(false));
  }, []);

  // 이력서 선택 변경 시 localStorage 동기화
  const handleResumeChange = (id: number) => {
    setSelectedResumeId(id);
    localStorage.setItem("resumeId", String(id));
    setResults([]); // 이전 결과 초기화
    setRunId("");
  };

  const selectedResume = resumes.find((r) => r.id === selectedResumeId);

  const handleRun = async () => {
    if (!selectedResumeId) {
      setError("먼저 이력서를 선택하세요.");
      return;
    }
    // 분석 안 된 이력서 경고
    if (selectedResume && !selectedResume.parsed_summary) {
      setError("선택한 이력서가 아직 AI 분석되지 않았습니다. 이력서 관리에서 분석 후 시도하세요.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const result = await recommendationApi.run({
        user_id: USER_ID,
        resume_id: selectedResumeId,
        top_k: topK,
      });
      setResults(result.results);
      setRunId(result.recommendation_run_id);
    } catch {
      setError("추천 분석에 실패했습니다. 채용 공고가 충분히 수집되어 있는지 확인하세요.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (jobId: string) => {
    try {
      await recommendationApi.saveJob(USER_ID, jobId);
      alert("공고가 저장되었습니다.");
    } catch {
      alert("저장에 실패했습니다.");
    }
  };

  const filtered = filterLevel === "전체"
    ? results
    : results.filter((r) => r.match_level === filterLevel);

  return (
    <div className="space-y-6">
      {/* 페이지 헤더 */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">추천 채용 공고</h1>
          <p className="text-gray-500 mt-1">내 이력서와 가장 잘 맞는 채용 공고를 AI가 분석합니다.</p>
        </div>
        <button
          className="btn-secondary text-sm"
          onClick={() => navigate("/resumes")}
        >
          이력서 관리
        </button>
      </div>

      {/* ── 이력서 선택 + 실행 컨트롤 ── */}
      <div className="card space-y-4">
        <h2 className="font-semibold text-gray-800">분석 설정</h2>

        {/* 이력서 선택 */}
        <div>
          <label className="label">매칭할 이력서 선택</label>
          {resumeLoading ? (
            <div className="text-sm text-gray-400">이력서 불러오는 중...</div>
          ) : resumes.length === 0 ? (
            <div className="flex items-center gap-3">
              <span className="text-sm text-red-500">저장된 이력서가 없습니다.</span>
              <button className="btn-primary text-sm" onClick={() => navigate("/")}>
                이력서 작성하기
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="grid gap-2">
                {resumes.map((resume) => {
                  const isSelected = selectedResumeId === resume.id;
                  const hasAnalysis = !!resume.parsed_summary;
                  return (
                    <label
                      key={resume.id}
                      className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                        isSelected
                          ? "border-blue-400 bg-blue-50"
                          : "border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="resume"
                        value={resume.id}
                        checked={isSelected}
                        onChange={() => handleResumeChange(resume.id)}
                        className="accent-blue-600"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm text-gray-800 truncate">
                            {resume.title || "제목 없음"}
                          </span>
                          {hasAnalysis ? (
                            <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded">
                              분석됨
                            </span>
                          ) : (
                            <span className="text-xs bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded">
                              미분석
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-400 mt-0.5">
                          #{resume.id} · {new Date(resume.created_at).toLocaleDateString("ko-KR")}
                          {hasAnalysis && resume.parsed_summary?.career_level
                            ? ` · ${resume.parsed_summary.career_level}`
                            : ""}
                        </p>
                        {/* 핵심 기술 */}
                        {hasAnalysis && resume.parsed_summary?.core_skills?.length > 0 && (
                          <p className="text-xs text-gray-500 mt-0.5 truncate">
                            {resume.parsed_summary.core_skills.slice(0, 5).join(" · ")}
                            {resume.parsed_summary.core_skills.length > 5 && " ..."}
                          </p>
                        )}
                      </div>
                    </label>
                  );
                })}
              </div>
              <button
                className="text-xs text-blue-600 hover:underline"
                onClick={() => navigate("/resumes")}
              >
                + 이력서 추가 / 관리하기
              </button>
            </div>
          )}
        </div>

        {/* 추천 개수 + 실행 */}
        <div className="flex items-center gap-4 pt-2 border-t border-gray-100">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700">상위</label>
            <select
              className="input w-20"
              value={topK}
              onChange={(e) => setTopK(Number(e.target.value))}
            >
              {[10, 20, 30, 50].map((n) => (
                <option key={n} value={n}>{n}개</option>
              ))}
            </select>
          </div>
          <button
            className="btn-primary"
            onClick={handleRun}
            disabled={loading || !selectedResumeId || resumes.length === 0}
          >
            {loading ? "분석 중..." : results.length ? "재분석" : "추천 분석 시작"}
          </button>
          {runId && <span className="text-xs text-gray-400">Run: {runId}</span>}
        </div>

        {error && (
          <p className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
        )}
      </div>

      {/* 로딩 */}
      {loading && (
        <div className="card">
          <LoadingProgress message="채용 공고와 이력서를 비교 분석 중입니다..." />
        </div>
      )}

      {/* 결과 */}
      {results.length > 0 && !loading && (
        <>
          {/* 선택된 이력서 요약 */}
          {selectedResume && (
            <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 px-4 py-2 rounded-lg border border-gray-200">
              <span className="font-medium text-gray-800">{selectedResume.title}</span>
              <span className="text-gray-400">이력서 기준 분석 결과</span>
              <span className="ml-auto text-xs text-gray-400">{results.length}개 공고 분석됨</span>
            </div>
          )}

          {/* 등급 필터 */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm text-gray-500">필터:</span>
            {MATCH_LEVELS.map((level) => (
              <button
                key={level}
                onClick={() => setFilterLevel(level)}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                  filterLevel === level
                    ? "bg-blue-100 text-blue-700 border-blue-300"
                    : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                }`}
              >
                {level}
                {level !== "전체" && (
                  <span className="ml-1 opacity-70">
                    ({results.filter((r) => r.match_level === level).length})
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* 공고 카드 목록 */}
          <div className="grid gap-4 md:grid-cols-2">
            {filtered.map((item) => (
              <JobCard
                key={item.job_id}
                item={item}
                resumeId={selectedResumeId!}
                onSave={handleSave}
              />
            ))}
          </div>
          {filtered.length === 0 && (
            <p className="text-center text-gray-400 py-8">해당 등급의 공고가 없습니다.</p>
          )}
        </>
      )}

      {/* 빈 상태 */}
      {!loading && results.length === 0 && resumes.length > 0 && (
        <div className="card text-center py-12 text-gray-400">
          <p className="text-lg mb-1">아직 추천 결과가 없습니다</p>
          <p className="text-sm mb-4">이력서를 선택하고 분석을 시작하세요.</p>
          <button className="btn-secondary text-sm" onClick={() => navigate("/crawling")}>
            채용 공고 먼저 수집하기
          </button>
        </div>
      )}
    </div>
  );
}
