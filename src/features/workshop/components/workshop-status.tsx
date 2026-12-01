import { cn } from "cn";
import type { WorkshopStatus } from "@/src/features/workshop/types/workshop";

const STATUS_META: Record<
  WorkshopStatus,
  {
    label: string;
    shortLabel: string;
    dotClassName: string;
    pillClassName: string;
  }
> = {
  active: {
    label: "Atölye Aktif",
    shortLabel: "Aktif",
    dotClassName: "bg-emerald-600 dark:bg-emerald-400",
    pillClassName:
      "border-emerald-600/20 bg-emerald-600/10 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/15 dark:text-emerald-300",
  },
  planned: {
    label: "Atölye Planlandı",
    shortLabel: "Planlandı",
    dotClassName: "bg-amber-500 dark:bg-amber-400",
    pillClassName:
      "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:border-amber-400/25 dark:bg-amber-400/15 dark:text-amber-300",
  },
  closed: {
    label: "Atölye Kapalı",
    shortLabel: "Kapalı",
    dotClassName: "bg-primary",
    pillClassName:
      "border-primary/25 bg-accent text-accent-foreground",
  },
};

interface WorkshopStatusBadgeProps {
  status: WorkshopStatus;
  compact?: boolean;
  className?: string;
}

export function WorkshopStatusBadge({
  status,
  compact = false,
  className,
}: WorkshopStatusBadgeProps) {
  const meta = STATUS_META[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        meta.pillClassName,
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn("size-2 shrink-0 rounded-full", meta.dotClassName)}
      />
      <span>{compact ? meta.shortLabel : meta.label}</span>
    </span>
  );
}
