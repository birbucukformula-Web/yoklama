import { cn } from "cn";
import { AUDIT_ACTION_LABELS } from "@/src/features/captain/audit-logs/data/mock-audit-logs";
import type { AuditActionType } from "@/src/features/captain/audit-logs/types/audit-log";

const ACTION_BADGE_STYLES: Record<AuditActionType, string> = {
  member_created:
    "border-emerald-600/20 bg-emerald-600/10 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/15 dark:text-emerald-300",
  member_role_updated:
    "border-primary/25 bg-accent text-accent-foreground dark:border-primary/35 dark:bg-primary/15 dark:text-red-300",
  member_units_updated:
    "border-border bg-muted text-foreground",
  member_status_updated:
    "border-amber-600/25 bg-amber-500/10 text-amber-800 dark:border-amber-400/30 dark:bg-amber-400/15 dark:text-amber-300",
  attendance_detail_accessed:
    "border-primary/25 bg-accent text-accent-foreground dark:border-primary/35 dark:bg-primary/15 dark:text-red-300",
  attendance_corrected:
    "border-amber-600/25 bg-amber-500/10 text-amber-800 dark:border-amber-400/30 dark:bg-amber-400/15 dark:text-amber-300",
  attendance_request_resolved:
    "border-border bg-muted text-foreground",
  qr_renewed:
    "border-primary/25 bg-accent text-accent-foreground dark:border-primary/35 dark:bg-primary/15 dark:text-red-300",
  monthly_report_generated:
    "border-border bg-muted text-foreground",
  report_archived:
    "border-emerald-600/20 bg-emerald-600/10 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/15 dark:text-emerald-300",
  captain_settings_updated:
    "border-border bg-muted text-foreground",
};

interface AuditActionLabelProps {
  actionType: AuditActionType;
}

export function AuditActionLabel({ actionType }: AuditActionLabelProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap",
        ACTION_BADGE_STYLES[actionType]
      )}
    >
      {AUDIT_ACTION_LABELS[actionType]}
    </span>
  );
}
