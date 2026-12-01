"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Clock } from "lucide-react";
import { AttendancePreviewControls } from "@/src/features/attendance/components/attendance-preview-controls";
import { AttendanceProcessing } from "@/src/features/attendance/components/attendance-processing";
import { AttendanceResult } from "@/src/features/attendance/components/attendance-result";
import { QrScannerFrame } from "@/src/features/attendance/components/qr-scanner-frame";
import { MOCK_ATTENDANCE_RESULTS } from "@/src/features/attendance/data/mock-attendance";
import type { AttendanceScannerViewState } from "@/src/features/attendance/types/attendance";
import { WorkshopStatusBadge } from "@/src/features/workshop/components/workshop-status";
import { MOCK_WORKSHOP_SESSIONS } from "@/src/features/workshop/data/mock-workshop";

export function QrScannerView() {
  const [viewState, setViewState] =
    useState<AttendanceScannerViewState>("scanner");

  const session =
    viewState === "workshop_closed"
      ? MOCK_WORKSHOP_SESSIONS.closed
      : MOCK_WORKSHOP_SESSIONS.active;

  const handleResetToScanner = () => {
    setViewState("scanner");
  };

  return (
    <div className="mx-auto w-full max-w-md space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/dashboard"
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>Geri Dön</span>
        </Link>

        <WorkshopStatusBadge status={session.status} />
      </div>

      <div className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          Atölye Yoklaması
        </h1>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
          <span>{session.title}</span>
          {session.timeRange && (
            <span className="inline-flex items-center gap-1 text-xs font-medium">
              <Clock className="size-3.5" aria-hidden="true" />
              {session.timeRange}
            </span>
          )}
        </div>
      </div>

      {viewState === "scanner" && <QrScannerFrame />}

      {viewState === "processing" && <AttendanceProcessing />}

      {viewState !== "scanner" && viewState !== "processing" && (
        <AttendanceResult
          result={MOCK_ATTENDANCE_RESULTS[viewState]}
          onRetry={handleResetToScanner}
        />
      )}

      <AttendancePreviewControls
        activeState={viewState}
        onSelectState={setViewState}
      />
    </div>
  );
}
