import { Link } from "react-router-dom";
import MatchScoreBadge from "./MatchScoreBadge";
import SkillTag from "./SkillTag";
import type { RecommendationItem } from "../api/recommendationApi";

interface Props {
  item: RecommendationItem;
  resumeId: number;
  onSave?: (jobId: string) => void;
}

export default function JobCard({ item, resumeId, onSave }: Props) {
  return (
    <div className="card hover:shadow-md transition-shadow">
      {/* 헤더 */}
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex-1 min-w-0">
          <p className="text-xs text-gray-500 mb-0.5">{item.company_name}</p>
          <h3 className="font-semibold text-gray-900 text-lg leading-snug truncate">
            {item.job_title}
          </h3>
          <div className="flex flex-wrap gap-2 mt-1 text-xs text-gray-500">
            {item.location && <span>{item.location}</span>}
            {item.career_level && <span>· {item.career_level}</span>}
            {item.deadline && <span>· 마감 {item.deadline}</span>}
          </div>
        </div>
        <MatchScoreBadge score={item.match_score} level={item.match_level} />
      </div>

      {/* 추천 이유 */}
      {item.reason && (
        <p className="text-sm text-gray-600 mb-4 leading-relaxed border-l-2 border-blue-200 pl-3">
          {item.reason}
        </p>
      )}

      {/* 기술 태그 */}
      <div className="mb-4">
        <p className="text-xs font-medium text-gray-500 mb-2">매칭 기술</p>
        <div className="flex flex-wrap gap-1">
          {item.matched_skills.map((s) => (
            <SkillTag key={s} skill={s} variant="matched" />
          ))}
          {item.missing_skills.slice(0, 4).map((s) => (
            <SkillTag key={s} skill={s} variant="missing" />
          ))}
          {item.missing_skills.length > 4 && (
            <span className="text-xs text-gray-400">+{item.missing_skills.length - 4}개 부족</span>
          )}
        </div>
      </div>

      {/* 액션 버튼 */}
      <div className="flex gap-2 pt-3 border-t border-gray-100">
        <Link
          to={`/jobs/${item.job_id}?resumeId=${resumeId}`}
          className="btn-primary text-sm flex-1 text-center"
        >
          상세 분석 보기
        </Link>
        <Link
          to={`/skill-gap/${item.job_id}?resumeId=${resumeId}`}
          className="btn-secondary text-sm flex-1 text-center"
        >
          역량 분석
        </Link>
        {item.url && (
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary text-sm px-3"
          >
            원문
          </a>
        )}
        {onSave && (
          <button
            onClick={() => onSave(item.job_id)}
            className="btn-secondary text-sm px-3"
            title="저장"
          >
            ★
          </button>
        )}
      </div>
    </div>
  );
}
