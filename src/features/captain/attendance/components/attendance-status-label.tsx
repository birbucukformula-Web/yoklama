import { cn } from "cn";
import type { AttendanceRecordStatus } from "@/src/features/captain/attendance/types/attendance-record";

const STATUS_META: Record<
  AttendanceRecordStatus,
  {
    label: string;
    dotClassName: string;
    pillClassName: string;
  }
> = {
  active: {
    label: "Atölyede",
    dotClassName: "bg-emerald-600 dark:bg-emerald-400",
    pillClassName:
      "border-emerald-600/20 bg-emerald-600/10 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/15 dark:text-emerald-300",
  },
  completed: {
    label: "Tamamlandı",
    dotClassName: "bg-muted-foreground",
    pillClassName: "border-border bg-muted text-muted-foreground",
  },
  needs_review: {
    label: "Çıkış Eksik",
    dotClassName: "bg-primary",
    pillClassName: "border-primary/25 bg-accent text-accent-foreground",
  },
};

interface AttendanceStatusLabelProps {
  status: AttendanceRecordStatus;
  className?: string;
}

export function AttendanceStatusLabel({
  status,
  className,
}: AttendanceStatusLabelProps) {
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
        className={cn("size-1.5 shrink-0 rounded-full", meta.dotClassName)}
      />
      <span>{meta.label}</span>
    </span>
  );
}
