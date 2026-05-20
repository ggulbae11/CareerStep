import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { crawlingApi } from "../api/crawlingApi";
import LoadingProgress from "../components/LoadingProgress";

export default function AnalysisProgressPage() {
  const { taskId } = useParams<{ taskId: string }>();
  const navigate = useNavigate();
  const [status, setStatus] = useState<{
    status: string; collected_count: number; target_count: number;
  } | null>(null);

  useEffect(() => {
    if (!taskId) return;
    const interval = setInterval(async () => {
      try {
        const s = await crawlingApi.getTaskStatus(taskId);
        setStatus(s);
        if (s.status === "completed") clearInterval(interval);
      } catch {
        clearInterval(interval);
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [taskId]);

  return (
    <div className="max-w-lg mx-auto mt-12">
      <div className="card text-center">
        <h1 className="text-xl font-bold text-gray-900 mb-6">분석 진행 중</h1>
        {!status || status.status !== "completed" ? (
          <LoadingProgress
            message="채용 공고를 수집하고 분석하고 있습니다..."
            current={status?.collected_count}
            total={status?.target_count}
          />
        ) : (
          <div className="py-6 space-y-4">
            <div className="text-5xl">완료</div>
            <p className="text-gray-600">{status.collected_count}개 공고 수집 완료</p>
            <button className="btn-primary" onClick={() => navigate("/recommendations")}>
              추천 결과 보기
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
