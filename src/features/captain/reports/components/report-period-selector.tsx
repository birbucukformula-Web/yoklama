"use client";

import { cn } from "cn";
import type { MonthlyAttendanceReport } from "@/src/features/captain/reports/types/report";

interface ReportPeriodSelectorProps {
  reports: MonthlyAttendanceReport[];
  selectedPeriodKey: string;
  onSelectPeriod: (periodKey: string) => void;
}

export function ReportPeriodSelector({
  reports,
  selectedPeriodKey,
  onSelectPeriod,
}: ReportPeriodSelectorProps) {
  return (
    <div
      role="tablist"
      aria-label="Rapor dönemi seçimi"
      className="flex flex-wrap gap-1.5"
    >
      {reports.map((report) => {
        const isSelected = report.periodKey === selectedPeriodKey;

        return (
          <button
            key={report.periodKey}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => onSelectPeriod(report.periodKey)}
            className={cn(
              "inline-flex h-9 items-center rounded-lg border px-3.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring",
              isSelected
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-foreground hover:bg-accent hover:text-accent-foreground"
            )}
          >
            {report.periodLabel}
          </button>
        );
      })}
    </div>
  );
}
