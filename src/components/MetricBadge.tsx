import { cn } from "@/lib/utils";

interface Props {
  value: string;
  label: string;
  className?: string;
}

/** Small pill: a number plus what it measures, e.g. "320ms · p95 latency". */
export function MetricBadge({ value, label, className }: Props) {
  return (
    <span
      className={cn(
        "inline-flex items-baseline gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs",
        className,
      )}
    >
      <strong className="font-mono font-medium text-accent">{value}</strong>
      <span className="text-muted">{label}</span>
    </span>
  );
}
