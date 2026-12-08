"use client";

import { Search, X } from "lucide-react";
import { cn } from "cn";
import { Input } from "@/components/ui/input";
import type { AttendanceStatusFilter } from "@/src/features/captain/attendance/types/attendance-record";

const STATUS_FILTER_OPTIONS: {
  value: AttendanceStatusFilter;
  label: string;
}[] = [
  { value: "all", label: "Tüm Durumlar" },
  { value: "active", label: "Atölyede" },
  { value: "completed", label: "Tamamlandı" },
  { value: "needs_review", label: "Çıkış Eksik" },
];

interface AttendanceRecordsFiltersProps {
  searchQuery: string;
  selectedDate: string;
  statusFilter: AttendanceStatusFilter;
  availableDates: { dateKey: string; label: string }[];
  onSearchChange: (value: string) => void;
  onDateChange: (dateKey: string) => void;
  onStatusChange: (status: AttendanceStatusFilter) => void;
}

export function AttendanceRecordsFilters({
  searchQuery,
  selectedDate,
  statusFilter,
  availableDates,
  onSearchChange,
  onDateChange,
  onStatusChange,
}: AttendanceRecordsFiltersProps) {
  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Üye adı ara..."
            aria-label="Üye adına göre yoklama kayıtlarında ara"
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

        <div
          role="group"
          aria-label="Yoklama durumu filtresi"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-border bg-card p-1"
        >
          {STATUS_FILTER_OPTIONS.map((option) => {
            const isActive = option.value === statusFilter;

            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => onStatusChange(option.value)}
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
