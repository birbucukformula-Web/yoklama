"use client";

import { ChevronDown, Search, X } from "lucide-react";
import { cn } from "cn";
import { Input } from "@/components/ui/input";
import { AUDIT_ACTION_LABELS } from "@/src/features/captain/audit-logs/data/mock-audit-logs";
import type {
  AuditActionFilter,
  AuditActionType,
  AuditDateOption,
} from "@/src/features/captain/audit-logs/types/audit-log";

const ACTION_OPTIONS: readonly { value: AuditActionFilter; label: string }[] = [
  { value: "all", label: "Tüm İşlemler" },
  ...(Object.entries(AUDIT_ACTION_LABELS) as [AuditActionType, string][]).map(
    ([value, label]) => ({ value, label })
  ),
];

interface AuditLogsFiltersProps {
  searchQuery: string;
  actionFilter: AuditActionFilter;
  selectedDate: string;
  availableDates: readonly AuditDateOption[];
  onSearchChange: (value: string) => void;
  onActionFilterChange: (value: AuditActionFilter) => void;
  onDateChange: (dateKey: string) => void;
}

export function AuditLogsFilters({
  searchQuery,
  actionFilter,
  selectedDate,
  availableDates,
  onSearchChange,
  onActionFilterChange,
  onDateChange,
}: AuditLogsFiltersProps) {
  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Kaptan, hedef veya açıklama ara..."
            aria-label="İşlem loglarında ara"
            className="h-9 bg-card pr-8 pl-9"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Aramayı temizle"
              className="absolute top-1/2 right-2 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="relative w-full sm:w-56">
          <label htmlFor="audit-action-filter" className="sr-only">
            İşlem türüne göre filtrele
          </label>
          <select
            id="audit-action-filter"
            value={actionFilter}
            onChange={(event) =>
              onActionFilterChange(event.target.value as AuditActionFilter)
            }
            className="h-9 w-full appearance-none rounded-lg border border-border bg-card pr-8 pl-3 text-xs font-medium text-foreground transition-colors hover:border-primary/40 focus-visible:outline-2 focus-visible:outline-ring"
          >
            {ACTION_OPTIONS.map((option) => (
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
      </div>

      <div
        role="group"
        aria-label="Tarih filtresi"
        className="flex flex-wrap items-center gap-1.5"
      >
        <button
          type="button"
          aria-pressed={selectedDate === "all"}
          onClick={() => onDateChange("all")}
          className={cn(
            "inline-flex h-8 items-center rounded-lg border px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring",
            selectedDate === "all"
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-card text-foreground hover:bg-accent hover:text-accent-foreground"
          )}
        >
          Tüm Tarihler
        </button>

        {availableDates.map((date) => {
          const isActive = selectedDate === date.dateKey;

          return (
            <button
              key={date.dateKey}
              type="button"
              aria-pressed={isActive}
              onClick={() => onDateChange(date.dateKey)}
              className={cn(
                "inline-flex h-8 items-center rounded-lg border px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                isActive
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              {date.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
