interface Props {
  score: number;
  level: string;
  size?: "sm" | "md" | "lg";
}

const LEVEL_COLORS: Record<string, string> = {
  "매우 적합": "bg-green-100 text-green-800 border-green-200",
  적합: "bg-blue-100 text-blue-800 border-blue-200",
  보통: "bg-yellow-100 text-yellow-800 border-yellow-200",
  "도전 가능": "bg-orange-100 text-orange-800 border-orange-200",
  부적합: "bg-red-100 text-red-800 border-red-200",
};

const SCORE_RING: Record<string, string> = {
  "매우 적합": "text-green-600",
  적합: "text-blue-600",
  보통: "text-yellow-600",
  "도전 가능": "text-orange-600",
  부적합: "text-red-500",
};

export default function MatchScoreBadge({ score, level, size = "md" }: Props) {
  const colorClass = LEVEL_COLORS[level] ?? "bg-gray-100 text-gray-700 border-gray-200";
  const scoreColor = SCORE_RING[level] ?? "text-gray-600";

  if (size === "lg") {
    return (
      <div className="flex flex-col items-center gap-1">
        <span className={`text-5xl font-bold ${scoreColor}`}>{score}</span>
        <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${colorClass}`}>
          {level}
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <span className={`text-xl font-bold ${scoreColor}`}>{score}점</span>
      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${colorClass}`}>
        {level}
      </span>
    </div>
  );
}
