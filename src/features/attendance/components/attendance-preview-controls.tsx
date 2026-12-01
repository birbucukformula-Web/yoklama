"use client";

import { Button } from "@/components/ui/button";
import { ATTENDANCE_PREVIEW_STATES } from "@/src/features/attendance/data/mock-attendance";
import type { AttendanceScannerViewState } from "@/src/features/attendance/types/attendance";

const IS_DEVELOPMENT = process.env.NODE_ENV === "development";

interface AttendancePreviewControlsProps {
  activeState: AttendanceScannerViewState;
  onSelectState: (state: AttendanceScannerViewState) => void;
}

export function AttendancePreviewControls({
  activeState,
  onSelectState,
}: AttendancePreviewControlsProps) {
  if (!IS_DEVELOPMENT) {
    return null;
  }

  return (
    <div
      aria-label="Geliştirme QR durum önizleme kontrolleri"
      className="space-y-3 rounded-xl border border-dashed border-border bg-card p-4 text-xs"
    >
      <div className="space-y-0.5">
        <p className="font-semibold text-foreground">
          Geliştirme Önizleme (Yalnızca Development)
        </p>
        <p className="text-muted-foreground">
          Yalnızca arayüz durumlarını test etmek içindir; gerçek yoklama kaydı
          oluşturmaz veya bakiye değiştirmez.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {ATTENDANCE_PREVIEW_STATES.map((item) => (
          <Button
            key={item.value}
            type="button"
            size="sm"
            variant={activeState === item.value ? "secondary" : "outline"}
            onClick={() => onSelectState(item.value)}
          >
            {item.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
