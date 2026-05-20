interface Props {
  skill: string;
  variant?: "matched" | "missing" | "default";
}

const VARIANT_STYLES = {
  matched: "bg-green-50 text-green-700 border border-green-200",
  missing: "bg-red-50 text-red-600 border border-red-200",
  default: "bg-gray-100 text-gray-700 border border-gray-200",
};

export default function SkillTag({ skill, variant = "default" }: Props) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${VARIANT_STYLES[variant]}`}>
      {variant === "missing" && <span className="mr-1">-</span>}
      {variant === "matched" && <span className="mr-1">✓</span>}
      {skill}
    </span>
  );
}
