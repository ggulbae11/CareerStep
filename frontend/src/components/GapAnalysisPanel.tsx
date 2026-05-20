import type { SkillGapAnalysis } from "../api/recommendationApi";
import SkillTag from "./SkillTag";

interface Props {
  analysis: SkillGapAnalysis;
}

export default function GapAnalysisPanel({ analysis }: Props) {
  return (
    <div className="space-y-6">
      {/* 부족 기술 */}
      {analysis.missing_skills.length > 0 && (
        <div>
          <h3 className="font-semibold text-gray-800 mb-2">부족한 기술 스택</h3>
          <div className="flex flex-wrap gap-2">
            {analysis.missing_skills.map((s) => (
              <SkillTag key={s} skill={s} variant="missing" />
            ))}
          </div>
        </div>
      )}

      {/* 이력서 갭 */}
      {analysis.resume_gaps.length > 0 && (
        <div>
          <h3 className="font-semibold text-gray-800 mb-2">이력서에서 보완이 필요한 부분</h3>
          <ul className="space-y-1">
            {analysis.resume_gaps.map((gap, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                <span className="text-orange-400 mt-0.5">•</span>
                {gap}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 학습 로드맵 */}
      {analysis.learning_roadmap.length > 0 && (
        <div>
          <h3 className="font-semibold text-gray-800 mb-2">학습 로드맵</h3>
          <ol className="space-y-2">
            {analysis.learning_roadmap.map((step, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-gray-700">
                <span className="bg-blue-100 text-blue-700 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* 추천 프로젝트 */}
      {analysis.recommended_projects.length > 0 && (
        <div>
          <h3 className="font-semibold text-gray-800 mb-2">추천 프로젝트 아이디어</h3>
          <ul className="space-y-1">
            {analysis.recommended_projects.map((p, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                <span className="text-green-500 mt-0.5">→</span>
                {p}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 이력서 개선 방향 */}
      {analysis.resume_improvement.length > 0 && (
        <div>
          <h3 className="font-semibold text-gray-800 mb-2">이력서 개선 방향</h3>
          <ul className="space-y-1">
            {analysis.resume_improvement.map((tip, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                <span className="text-blue-400 mt-0.5">✏</span>
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 지원 전략 */}
      {analysis.application_strategy.length > 0 && (
        <div>
          <h3 className="font-semibold text-gray-800 mb-2">지원 전략</h3>
          <ul className="space-y-1">
            {analysis.application_strategy.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                <span className="text-purple-400 mt-0.5">★</span>
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
