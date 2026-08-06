import type { LucideIcon } from "lucide-react";

type MetricCardProps = {
  label: string;
  value: string;
  note: string;
  icon: LucideIcon;
  tone?: "ink" | "green" | "rust" | "blue";
};

export function MetricCard({
  label,
  value,
  note,
  icon: Icon,
  tone = "ink",
}: MetricCardProps) {
  return (
    <article className={`metric-card metric-${tone}`}>
      <div className="metric-topline">
        <span>{label}</span>
        <Icon size={17} strokeWidth={1.7} aria-hidden="true" />
      </div>
      <strong>{value}</strong>
      <p>{note}</p>
    </article>
  );
}
