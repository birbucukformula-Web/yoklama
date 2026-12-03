"use client";

import { cn } from "cn";
import type {
  MemberRoleFilter,
  MemberStatusFilter,
} from "@/src/features/captain/members/types/member";

const ROLE_OPTIONS: { value: MemberRoleFilter; label: string }[] = [
  { value: "all", label: "Tüm Roller" },
  { value: "member", label: "Üye" },
  { value: "captain", label: "Kaptan" },
];

const STATUS_OPTIONS: { value: MemberStatusFilter; label: string }[] = [
  { value: "all", label: "Tüm Durumlar" },
  { value: "active", label: "Aktif" },
  { value: "inactive", label: "Pasif" },
];

interface MemberFiltersProps {
  roleFilter: MemberRoleFilter;
  statusFilter: MemberStatusFilter;
  onRoleFilterChange: (role: MemberRoleFilter) => void;
  onStatusFilterChange: (status: MemberStatusFilter) => void;
}

export function MemberFilters({
  roleFilter,
  statusFilter,
  onRoleFilterChange,
  onStatusFilterChange,
}: MemberFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div
        role="group"
        aria-label="Rol filtresi"
        className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-border bg-card p-1"
      >
        {ROLE_OPTIONS.map((option) => {
          const isActive = option.value === roleFilter;

          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isActive}
              onClick={() => onRoleFilterChange(option.value)}
              className={cn(
                "h-7 rounded-md px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      <div
        role="group"
        aria-label="Hesap durumu filtresi"
        className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-border bg-card p-1"
      >
        {STATUS_OPTIONS.map((option) => {
          const isActive = option.value === statusFilter;

          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isActive}
              onClick={() => onStatusFilterChange(option.value)}
              className={cn(
                "h-7 rounded-md px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
