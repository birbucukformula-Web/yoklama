import { cn } from "cn";
import type { MemberRole } from "@/src/features/captain/members/types/member";
import {
  getRoleLabel,
  isCaptainRole,
} from "@/src/features/organization/data/mock-organization";

interface MemberRoleLabelProps {
  role: MemberRole;
  className?: string;
}

export function MemberRoleLabel({ role, className }: MemberRoleLabelProps) {
  const isCaptain = isCaptainRole(role);

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        isCaptain
          ? "border-primary/25 bg-accent text-accent-foreground"
          : "border-border bg-background text-foreground",
        className
      )}
    >
      {getRoleLabel(role)}
    </span>
  );
}
