import { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import GapAnalysisPanel from "../components/GapAnalysisPanel";
import LoadingProgress from "../components/LoadingProgress";
import { recommendationApi, type SkillGapAnalysis } from "../api/recommendationApi";

export default function SkillGapPage() {
  const { jobId } = useParams<{ jobId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const resumeId = new URLSearchParams(location.search).get("resumeId");

  const [analysis, setAnalysis] = useState<SkillGapAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!jobId || !resumeId) return;
    setLoading(true);
    recommendationApi
      .getSkillGap(Number(resumeId), jobId)
      .then(setAnalysis)
      .catch(() => setError("역량 분석에 실패했습니다."))
      .finally(() => setLoading(false));
  }, [jobId, resumeId]);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="text-sm text-blue-600 hover:underline flex items-center gap-1"
      >
        ← 돌아가기
      </button>

      <div>
        <h1 className="text-2xl font-bold text-gray-900">부족 역량 분석</h1>
        <p className="text-gray-500 mt-1">
          이 공고에 지원하기 위해 지금 해야 할 일을 알려드립니다.
        </p>
      </div>

      <div className="card">
        {loading && <LoadingProgress message="AI가 역량 차이를 분석하고 있습니다..." />}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
            {error}
          </div>
        )}
        {analysis && !loading && <GapAnalysisPanel analysis={analysis} />}
      </div>
    </div>
  );
}
