"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Clock, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { IS_DEMO_MODE } from "@/src/config/demo-mode";
import { AttendancePreviewControls } from "@/src/features/attendance/components/attendance-preview-controls";
import { AttendanceProcessing } from "@/src/features/attendance/components/attendance-processing";
import { AttendanceResult } from "@/src/features/attendance/components/attendance-result";
import { QrScannerFrame } from "@/src/features/attendance/components/qr-scanner-frame";
import { MOCK_ATTENDANCE_RESULTS } from "@/src/features/attendance/data/mock-attendance";
import type { AttendanceScannerViewState } from "@/src/features/attendance/types/attendance";
import { useMemberAvatar } from "@/src/features/avatar/providers/member-avatar-provider";
import { WorkshopStatusBadge } from "@/src/features/workshop/components/workshop-status";
import { MOCK_WORKSHOP_SESSIONS } from "@/src/features/workshop/data/mock-workshop";

const DEMO_SCAN_DELAY_MS = 450;

export function QrScannerView() {
  const {
    activeAccount,
    isCurrentUserCheckedIn,
    performDemoCheckIn,
    performDemoCheckOut,
  } = useMemberAvatar();
  const [viewState, setViewState] =
    useState<AttendanceScannerViewState>("scanner");
  const isProcessingRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      isProcessingRef.current = false;
      setViewState("scanner");
    };
  }, []);

  const session =
    viewState === "workshop_closed"
      ? MOCK_WORKSHOP_SESSIONS.closed
      : MOCK_WORKSHOP_SESSIONS.active;

  const handleResetToScanner = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    isProcessingRef.current = false;
    setViewState("scanner");
  };

  /**
   * Side-effect-free UI state preview selector (error & state previews
   * never mutate shared attendance records or workshop membership).
   */
  const handleSelectPreviewState = (nextState: AttendanceScannerViewState) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    isProcessingRef.current = false;
    setViewState(nextState);
  };

  /**
   * Executes a single demo check-in or check-out based on the active account's
   * current attendance status, preventing duplicate submissions while processing.
   */
  const handleDemoScan = () => {
    if (!IS_DEMO_MODE || isProcessingRef.current || viewState === "processing") {
      return;
    }

    isProcessingRef.current = true;
    const actionToRun: "check_in" | "check_out" = isCurrentUserCheckedIn
      ? "check_out"
      : "check_in";

    setViewState("processing");

    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      const result =
        actionToRun === "check_out"
          ? performDemoCheckOut()
          : performDemoCheckIn();

      isProcessingRef.current = false;

      if (result.ok) {
        setViewState(
          result.action === "check_out"
            ? "check_out_success"
            : "check_in_success"
        );
      } else {
        setViewState("scanner");
      }
    }, DEMO_SCAN_DELAY_MS);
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

      {viewState === "scanner" && (
        <>
          <QrScannerFrame />

          {IS_DEMO_MODE && activeAccount && (
            <Card className="border border-dashed border-primary/35 bg-card py-0 ring-0">
              <CardContent className="space-y-3 p-4">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-foreground">
                    Demo Yoklama Simülasyonu — {activeAccount.fullName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {isCurrentUserCheckedIn
                      ? "Şu anda atölyede aktif oturumun görünüyor. Demo QR taraması çıkış işlemi gerçekleştirecektir."
                      : "Şu anda aktif oturumun bulunmuyor. Demo QR taraması atölyeye giriş işlemi gerçekleştirecektir."}
                  </p>
                </div>

                <Button
                  type="button"
                  onClick={handleDemoScan}
                  disabled={viewState !== "scanner"}
                  className="h-10 w-full gap-2 text-sm font-medium"
                >
                  <QrCode className="size-4" aria-hidden="true" />
                  <span>
                    {isCurrentUserCheckedIn
                      ? "Demo QR Taraması Yap (Çıkış)"
                      : "Demo QR Taraması Yap (Giriş)"}
                  </span>
                </Button>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {viewState === "processing" && <AttendanceProcessing />}

      {viewState !== "scanner" && viewState !== "processing" && (
        <AttendanceResult
          result={MOCK_ATTENDANCE_RESULTS[viewState]}
          onRetry={handleResetToScanner}
        />
      )}

      <AttendancePreviewControls
        activeState={viewState}
        onSelectState={handleSelectPreviewState}
      />
    </div>
  );
}
