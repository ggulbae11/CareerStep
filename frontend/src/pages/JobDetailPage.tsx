import { useLocation, useNavigate, useParams } from "react-router-dom";
import MatchScoreBadge from "../components/MatchScoreBadge";
import SkillTag from "../components/SkillTag";
import type { RecommendationItem } from "../api/recommendationApi";

export default function JobDetailPage() {
  const { jobId } = useParams<{ jobId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(location.search);
  const resumeId = searchParams.get("resumeId");

  // 이전 페이지(추천 목록)에서 state로 전달한 item 활용
  const item: RecommendationItem | undefined = location.state?.item;

  if (!item) {
    return (
      <div className="max-w-2xl mx-auto card text-center py-12">
        <p className="text-gray-500 mb-4">공고 상세 정보를 찾을 수 없습니다.</p>
        <button className="btn-secondary" onClick={() => navigate(-1)}>
          돌아가기
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="text-sm text-blue-600 hover:underline flex items-center gap-1"
      >
        ← 추천 목록으로
      </button>

      {/* 헤더 카드 */}
      <div className="card">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <p className="text-sm text-gray-500">{item.company_name}</p>
            <h1 className="text-xl font-bold text-gray-900 mt-1">{item.job_title}</h1>
            <div className="flex flex-wrap gap-2 mt-2 text-sm text-gray-500">
              {item.location && <span>{item.location}</span>}
              {item.career_level && <span>· {item.career_level}</span>}
              {item.deadline && <span>· 마감 {item.deadline}</span>}
            </div>
          </div>
          <MatchScoreBadge score={item.match_score} level={item.match_level} size="lg" />
        </div>

        {item.url && (
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary text-sm inline-block"
          >
            원문 공고 보기 →
          </a>
        )}
      </div>

      {/* 추천 이유 */}
      <div className="card">
        <h2 className="font-semibold text-gray-900 mb-3">추천 이유</h2>
        <p className="text-gray-700 leading-relaxed">{item.reason}</p>
      </div>

      {/* 기술 분석 */}
      <div className="card space-y-4">
        <h2 className="font-semibold text-gray-900">기술 스택 분석</h2>
        <div>
          <p className="text-sm font-medium text-gray-500 mb-2">매칭된 기술</p>
          <div className="flex flex-wrap gap-1">
            {item.matched_skills.length
              ? item.matched_skills.map((s) => <SkillTag key={s} skill={s} variant="matched" />)
              : <span className="text-sm text-gray-400">없음</span>}
          </div>
        </div>
        <div>
          <p className="text-sm font-medium text-gray-500 mb-2">부족한 기술</p>
          <div className="flex flex-wrap gap-1">
            {item.missing_skills.length
              ? item.missing_skills.map((s) => <SkillTag key={s} skill={s} variant="missing" />)
              : <span className="text-sm text-gray-400">없음</span>}
          </div>
        </div>
      </div>

      {/* 강점/약점 */}
      {(item.strong_points.length > 0 || item.weak_points.length > 0) && (
        <div className="card grid grid-cols-2 gap-6">
          <div>
            <h2 className="font-semibold text-gray-900 mb-3">강점</h2>
            <ul className="space-y-1">
              {item.strong_points.map((p, i) => (
                <li key={i} className="text-sm text-gray-700 flex gap-2">
                  <span className="text-green-500">+</span>{p}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-semibold text-gray-900 mb-3">약점</h2>
            <ul className="space-y-1">
              {item.weak_points.map((p, i) => (
                <li key={i} className="text-sm text-gray-700 flex gap-2">
                  <span className="text-orange-400">△</span>{p}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* 개선 조언 */}
      {item.improvement_advice.length > 0 && (
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-3">개선 조언</h2>
          <ol className="space-y-2">
            {item.improvement_advice.map((advice, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-gray-700">
                <span className="bg-blue-100 text-blue-700 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  {i + 1}
                </span>
                {advice}
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* 액션 버튼 */}
      <div className="flex gap-3">
        <button
          className="btn-primary flex-1"
          onClick={() => navigate(`/skill-gap/${jobId}?resumeId=${resumeId}`, { state: { item } })}
        >
          상세 역량 분석 보기
        </button>
        <button className="btn-secondary flex-1" onClick={() => navigate(-1)}>
          목록으로
        </button>
      </div>
    </div>
  );
}
