import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { crawlingApi } from "../api/crawlingApi";
import LoadingProgress from "../components/LoadingProgress";

const SOURCES = [
  { id: "wanted", label: "원티드", note: "크롤러 구현 필요" },
  { id: "saramin", label: "사람인", note: "API 키 필요" },
  { id: "jobkorea", label: "잡코리아", note: "크롤러 구현 필요" },
];

const LIMITS = [50, 100, 200, 500];

export default function CrawlingSettingsPage() {
  const navigate = useNavigate();
  const [sources, setSources] = useState<string[]>(["wanted"]);
  const [keyword, setKeyword] = useState("백엔드 개발자");
  const [limit, setLimit] = useState(200);
  const [location, setLocation] = useState("");
  const [careerLevel, setCareerLevel] = useState("");
  const [taskId, setTaskId] = useState("");
  const [taskStatus, setTaskStatus] = useState<{
    status: string; collected_count: number; target_count: number;
  } | null>(null);
  const [error, setError] = useState("");
  const [jobCount, setJobCount] = useState<number | null>(null);
  const [sampleLoading, setSampleLoading] = useState(false);

  useEffect(() => {
    crawlingApi.getJobCount().then(({ count }) => setJobCount(count)).catch(() => {});
  }, []);

  // 크롤링 상태 폴링
  useEffect(() => {
    if (!taskId) return;
    const interval = setInterval(async () => {
      try {
        const status = await crawlingApi.getTaskStatus(taskId);
        setTaskStatus(status);
        if (status.status === "completed") {
          clearInterval(interval);
          crawlingApi.getJobCount().then(({ count }) => setJobCount(count)).catch(() => {});
        }
      } catch {
        clearInterval(interval);
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [taskId]);

  const toggleSource = (id: string) => {
    setSources((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handleStartCrawling = async () => {
    if (!sources.length) return;
    setError("");
    try {
      const result = await crawlingApi.startCrawling({
        sources,
        keyword,
        limit,
        location: location || undefined,
        career_level: careerLevel || undefined,
      });
      setTaskId(result.task_id);
      setTaskStatus({ status: "started", collected_count: 0, target_count: limit });
    } catch {
      setError("크롤링 시작에 실패했습니다. 백엔드 서버를 확인하세요.");
    }
  };

  const handleLoadSample = async () => {
    setSampleLoading(true);
    try {
      const res = await fetch("/sample_jobs.json");
      const jobs = await res.json();
      await crawlingApi.uploadSampleJobs(jobs);
      const { count } = await crawlingApi.getJobCount();
      setJobCount(count);
      alert(`샘플 채용 공고 ${jobs.length}개가 로드되었습니다.`);
    } catch {
      setError("샘플 데이터 로드에 실패했습니다.");
    } finally {
      setSampleLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">채용 공고 수집</h1>
        <p className="text-gray-500 mt-1">
          채용 사이트에서 공고를 수집하거나 샘플 데이터로 테스트하세요.
        </p>
        {jobCount !== null && (
          <div className="mt-2 inline-flex items-center gap-1 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm">
            현재 저장된 공고: <strong>{jobCount}개</strong>
          </div>
        )}
      </div>

      {/* 샘플 데이터 로드 */}
      <div className="card bg-yellow-50 border-yellow-200">
        <h2 className="font-semibold text-yellow-800 mb-2">MVP 빠른 시작 — 샘플 데이터 사용</h2>
        <p className="text-sm text-yellow-700 mb-3">
          실제 크롤링 없이 준비된 샘플 채용 공고 20개를 불러와 바로 테스트할 수 있습니다.
        </p>
        <button
          className="btn-primary text-sm"
          onClick={handleLoadSample}
          disabled={sampleLoading}
        >
          {sampleLoading ? "로드 중..." : "샘플 공고 20개 불러오기"}
        </button>
      </div>

      {/* 크롤링 설정 */}
      <div className="card space-y-5">
        <h2 className="font-semibold text-gray-900">크롤링 설정</h2>

        <div>
          <label className="label">검색 키워드</label>
          <input
            className="input"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="백엔드 개발자"
          />
        </div>

        <div>
          <label className="label">수집 사이트</label>
          <div className="flex flex-wrap gap-2">
            {SOURCES.map((s) => (
              <button
                key={s.id}
                onClick={() => toggleSource(s.id)}
                className={`px-3 py-2 rounded-lg border text-sm transition-colors ${
                  sources.includes(s.id)
                    ? "bg-blue-50 border-blue-400 text-blue-700"
                    : "border-gray-200 text-gray-600"
                }`}
              >
                {s.label}
                <span className="text-xs ml-1 opacity-60">({s.note})</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">수집 개수</label>
            <select
              className="input"
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
            >
              {LIMITS.map((l) => (
                <option key={l} value={l}>{l}개</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">지역 (선택)</label>
            <input
              className="input"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="서울"
            />
          </div>
        </div>

        <div>
          <label className="label">경력 조건 (선택)</label>
          <select
            className="input"
            value={careerLevel}
            onChange={(e) => setCareerLevel(e.target.value)}
          >
            <option value="">전체</option>
            <option value="신입">신입</option>
            <option value="경력">경력</option>
            <option value="무관">무관</option>
          </select>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
            {error}
          </div>
        )}

        <button
          className="btn-primary w-full"
          onClick={handleStartCrawling}
          disabled={!sources.length || !!taskId}
        >
          {taskId ? "크롤링 실행 중..." : "크롤링 시작"}
        </button>
      </div>

      {/* 크롤링 진행 상황 */}
      {taskStatus && (
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">수집 현황</h2>
          {taskStatus.status !== "completed" ? (
            <LoadingProgress
              message={`채용 공고 수집 중... (${taskStatus.collected_count}개 완료)`}
              current={taskStatus.collected_count}
              total={taskStatus.target_count}
            />
          ) : (
            <div className="text-center py-6">
              <div className="text-4xl mb-2">완료</div>
              <p className="text-gray-700 font-medium">
                {taskStatus.collected_count}개의 채용 공고를 수집했습니다.
              </p>
              <button
                className="btn-primary mt-4"
                onClick={() => navigate("/recommendations")}
              >
                추천 결과 보기
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
