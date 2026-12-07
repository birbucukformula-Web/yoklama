"use client";

import { ChevronDown } from "lucide-react";
import { cn } from "cn";
import type {
  MemberRoleFilter,
  MemberStatusFilter,
} from "@/src/features/captain/members/types/member";

const ROLE_OPTIONS: { value: MemberRoleFilter; label: string }[] = [
  { value: "all", label: "Tüm Roller" },
  { value: "member", label: "Üye" },
  { value: "unit_captain", label: "Birim Kaptanı" },
  { value: "department_captain", label: "Departman Kaptanı" },
  { value: "team_captain", label: "Takım Kaptanı" },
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
      <div className="relative w-full sm:w-44">
        <label htmlFor="member-role-filter" className="sr-only">
          Role göre filtrele
        </label>
        <select
          id="member-role-filter"
          value={roleFilter}
          onChange={(event) =>
            onRoleFilterChange(event.target.value as MemberRoleFilter)
          }
          className="h-9 w-full appearance-none rounded-lg border border-border bg-card pr-8 pl-3 text-xs font-medium text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          {ROLE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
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
