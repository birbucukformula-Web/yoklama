import { cn } from "cn";
import type { MemberAccountStatus } from "@/src/features/captain/members/types/member";

interface MemberStatusLabelProps {
  status: MemberAccountStatus;
  className?: string;
}

export function MemberStatusLabel({
  status,
  className,
}: MemberStatusLabelProps) {
  const isActive = status === "active";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        isActive
          ? "border-emerald-600/20 bg-emerald-600/10 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/15 dark:text-emerald-300"
          : "border-border bg-muted text-muted-foreground",
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-1.5 shrink-0 rounded-full",
          isActive
            ? "bg-emerald-600 dark:bg-emerald-400"
            : "bg-muted-foreground"
        )}
      />
      <span>{isActive ? "Aktif" : "Pasif"}</span>
    </span>
  );
}
