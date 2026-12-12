const TONES = {
  neutral: "text-[#1A1A1A]",
  green: "text-green-700",
  red: "text-red-600",
  amber: "text-amber-700",
};

export default function StatTile({
  label,
  value,
  tone = "neutral",
  active = false,
  onClick,
}: {
  label: string;
  value: number | string;
  tone?: keyof typeof TONES;
  active?: boolean;
  onClick?: () => void;
}) {
  const border = active ? "border-[#B8932E] ring-2 ring-[#B8932E]/20" : "border-neutral-200";
  const content = (
    <>
      <p className="text-xs text-neutral-500">{label}</p>
      <p className={`text-2xl font-bold mt-1 ${TONES[tone]}`}>{value}</p>
    </>
  );

  if (onClick) {
    return (
      <button
        onClick={onClick}
        className={`text-left bg-white rounded-xl border p-4 transition-colors hover:border-[#B8932E] ${border}`}
      >
        {content}
      </button>
    );
  }
  return <div className={`bg-white rounded-xl border p-4 ${border}`}>{content}</div>;
}