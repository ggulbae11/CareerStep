interface Props {
  message?: string;
  current?: number;
  total?: number;
}

export default function LoadingProgress({ message = "처리 중...", current, total }: Props) {
  const percent = current != null && total ? Math.round((current / total) * 100) : null;

  return (
    <div className="flex flex-col items-center gap-4 py-12">
      <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
      <p className="text-gray-600 font-medium">{message}</p>
      {percent !== null && (
        <div className="w-64">
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span>{current} / {total}</span>
            <span>{percent}%</span>
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full transition-all duration-300"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
