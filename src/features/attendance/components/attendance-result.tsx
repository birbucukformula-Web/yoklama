"use client";

import Link from "next/link";
import {
  CameraOff,
  Check,
  Clock,
  Lock,
  MapPinOff,
  WifiOff,
  X,
} from "lucide-react";
import { cn } from "cn";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type {
  AttendanceResultContent,
  AttendanceResultState,
} from "@/src/features/attendance/types/attendance";

function ResultIcon({ state }: { state: AttendanceResultState }) {
  switch (state) {
    case "check_in_success":
    case "check_out_success":
      return <Check className="size-8 stroke-[2.5]" aria-hidden="true" />;
    case "expired_qr":
      return <Clock className="size-8" aria-hidden="true" />;
    case "location_failed":
      return <MapPinOff className="size-8" aria-hidden="true" />;
    case "camera_permission":
      return <CameraOff className="size-8" aria-hidden="true" />;
    case "workshop_closed":
      return <Lock className="size-8" aria-hidden="true" />;
    case "network_error":
      return <WifiOff className="size-8" aria-hidden="true" />;
    case "invalid_qr":
    default:
      return <X className="size-8 stroke-[2.5]" aria-hidden="true" />;
  }
}

interface AttendanceResultProps {
  result: AttendanceResultContent;
  onRetry: () => void;
}

export function AttendanceResult({ result, onRetry }: AttendanceResultProps) {
  const isSuccess = result.tone === "success";

  return (
    <Card
      className={cn(
        "border bg-card ring-0",
        isSuccess
          ? "border-emerald-600/30 dark:border-emerald-400/30"
          : "border-primary/30"
      )}
    >
      <CardContent
        role={isSuccess ? "status" : "alert"}
        aria-live={isSuccess ? "polite" : "assertive"}
        className="flex flex-col items-center gap-5 px-6 py-8 text-center sm:py-10"
      >
        <div
          className={cn(
            "flex size-16 items-center justify-center rounded-full",
            isSuccess
              ? "bg-emerald-600 text-white"
              : "bg-primary text-primary-foreground"
          )}
        >
          <ResultIcon state={result.state} />
        </div>

        <div className="space-y-1.5">
          <h2 className="text-xl font-semibold tracking-tight text-foreground">
            {result.title}
          </h2>
          <p className="mx-auto max-w-xs text-sm text-muted-foreground">
            {result.description}
          </p>
        </div>

        <div className="flex w-full max-w-xs flex-col gap-2.5 pt-1">
          {result.primaryActionType === "done" ? (
            <Link
              href="/dashboard"
              className={cn(
                buttonVariants({ variant: "default" }),
                "h-11 w-full text-sm font-medium",
                isSuccess &&
                  "bg-foreground text-background hover:bg-foreground/90"
              )}
            >
              {result.primaryActionLabel}
            </Link>
          ) : (
            <Button
              type="button"
              onClick={onRetry}
              className="h-11 w-full text-sm font-medium"
            >
              {result.primaryActionLabel}
            </Button>
          )}

          {result.showSecondaryRetry && (
            <Button
              type="button"
              variant="outline"
              onClick={onRetry}
              className="h-10 w-full text-sm font-medium"
            >
              Tekrar Dene
            </Button>
          )}

          {isSuccess && (
            <Button
              type="button"
              variant="outline"
              onClick={onRetry}
              className="h-10 w-full text-sm font-medium"
            >
              Tarayıcıya Dön
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
