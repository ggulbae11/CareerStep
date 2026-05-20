import { useState, useEffect } from "react";
import { recommendationApi } from "../api/recommendationApi";

const USER_ID = 1;

const STATUS_OPTIONS = ["saved", "applied", "interview", "rejected", "offer"];
const STATUS_LABELS: Record<string, string> = {
  saved: "저장됨",
  applied: "지원 완료",
  interview: "면접 진행",
  rejected: "불합격",
  offer: "합격",
};
const STATUS_COLORS: Record<string, string> = {
  saved: "bg-gray-100 text-gray-700",
  applied: "bg-blue-100 text-blue-700",
  interview: "bg-yellow-100 text-yellow-700",
  rejected: "bg-red-100 text-red-600",
  offer: "bg-green-100 text-green-700",
};

interface SavedJob {
  id: number;
  user_id: number;
  job_posting_mongo_id: string;
  status: string;
  memo: string | null;
  created_at: string;
}

export default function SavedJobsPage() {
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingMemo, setEditingMemo] = useState<{ id: number; memo: string } | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await recommendationApi.getSavedJobs(USER_ID);
      setSavedJobs(data);
    } catch {
      setSavedJobs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleStatusChange = async (id: number, status: string) => {
    await recommendationApi.updateSavedJob(id, { status });
    setSavedJobs((prev) => prev.map((j) => (j.id === id ? { ...j, status } : j)));
  };

  const handleMemoSave = async (id: number, memo: string) => {
    await recommendationApi.updateSavedJob(id, { memo });
    setSavedJobs((prev) => prev.map((j) => (j.id === id ? { ...j, memo } : j)));
    setEditingMemo(null);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("저장된 공고를 삭제하시겠습니까?")) return;
    await recommendationApi.deleteSavedJob(id);
    setSavedJobs((prev) => prev.filter((j) => j.id !== id));
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">저장한 공고</h1>
        <p className="text-gray-500 mt-1">관심 공고와 지원 상태를 관리하세요.</p>
      </div>

      {loading ? (
        <div className="card text-center py-8 text-gray-400">불러오는 중...</div>
      ) : savedJobs.length === 0 ? (
        <div className="card text-center py-12 text-gray-400">
          <p className="text-lg mb-2">저장된 공고가 없습니다</p>
          <p className="text-sm">추천 결과에서 공고를 저장해보세요.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {savedJobs.map((job) => (
            <div key={job.id} className="card space-y-3">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">공고 ID: {job.job_posting_mongo_id}</p>
                  <p className="text-xs text-gray-400">
                    저장일: {new Date(job.created_at).toLocaleDateString("ko-KR")}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    className={`text-xs px-2 py-1 rounded-full font-medium border-0 ${STATUS_COLORS[job.status] ?? "bg-gray-100 text-gray-700"}`}
                    value={job.status}
                    onChange={(e) => handleStatusChange(job.id, e.target.value)}
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => handleDelete(job.id)}
                    className="text-xs text-red-400 hover:text-red-600"
                  >
                    삭제
                  </button>
                </div>
              </div>

              {/* 메모 */}
              {editingMemo?.id === job.id ? (
                <div className="flex gap-2">
                  <input
                    className="input flex-1 text-sm"
                    value={editingMemo.memo}
                    onChange={(e) => setEditingMemo({ id: job.id, memo: e.target.value })}
                    placeholder="메모를 입력하세요"
                  />
                  <button
                    className="btn-primary text-sm px-3"
                    onClick={() => handleMemoSave(job.id, editingMemo.memo)}
                  >
                    저장
                  </button>
                  <button
                    className="btn-secondary text-sm px-3"
                    onClick={() => setEditingMemo(null)}
                  >
                    취소
                  </button>
                </div>
              ) : (
                <div
                  className="text-sm text-gray-500 cursor-pointer hover:text-gray-700"
                  onClick={() => setEditingMemo({ id: job.id, memo: job.memo ?? "" })}
                >
                  {job.memo ? `메모: ${job.memo}` : "+ 메모 추가"}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
