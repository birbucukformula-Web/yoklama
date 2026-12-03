import { cn } from "cn";
import type { WeeklyQrStatus } from "@/src/features/captain/qr/types/qr";

const QR_STATUS_META: Record<
  WeeklyQrStatus,
  {
    label: string;
    dotClassName: string;
    pillClassName: string;
  }
> = {
  active: {
    label: "Aktif",
    dotClassName: "bg-emerald-600 dark:bg-emerald-400",
    pillClassName:
      "border-emerald-600/20 bg-emerald-600/10 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/15 dark:text-emerald-300",
  },
  expired: {
    label: "Süresi Doldu",
    dotClassName: "bg-primary",
    pillClassName: "border-primary/25 bg-accent text-accent-foreground",
  },
  unavailable: {
    label: "Kullanılamıyor",
    dotClassName: "bg-muted-foreground",
    pillClassName: "border-border bg-muted text-muted-foreground",
  },
};

interface QrStatusLabelProps {
  status: WeeklyQrStatus;
  className?: string;
}

export function QrStatusLabel({ status, className }: QrStatusLabelProps) {
  const meta = QR_STATUS_META[status];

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
