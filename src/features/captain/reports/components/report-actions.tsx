"use client";

import Link from "next/link";
import {
  AlertCircle,
  Archive,
  Download,
  ExternalLink,
  FilePlus2,
  Info,
  Loader2,
} from "lucide-react";
import { cn } from "cn";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export interface ReportActionFeedback {
  tone: "info" | "error";
  message: string;
  fallbackUrl?: string;
  fallbackFilename?: string;
}

interface ReportActionsProps {
  periodLabel: string;
  isEmpty: boolean;
  busyAction: "generate" | "download" | null;
  feedback: ReportActionFeedback | null;
  onGeneratePdf: () => void;
  onDownloadPdf: () => void;
}

export function ReportActions({
  periodLabel,
  isEmpty,
  busyAction,
  feedback,
  onGeneratePdf,
  onDownloadPdf,
}: ReportActionsProps) {
  const isBusy = busyAction !== null;

  return (
    <Card className="border border-border bg-card py-0 ring-0">
      <CardContent className="space-y-3 p-4 sm:p-5">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <Button
              type="button"
              disabled={isEmpty || isBusy}
              aria-busy={busyAction === "generate"}
              onClick={onGeneratePdf}
              className="h-9 w-full gap-2 px-4 text-xs font-medium sm:w-auto"
            >
              {busyAction === "generate" ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <FilePlus2 className="size-4" aria-hidden="true" />
              )}
              <span>
                {busyAction === "generate"
                  ? "PDF Hazırlanıyor..."
                  : `${periodLabel} Raporu Oluştur`}
              </span>
            </Button>

            <Button
              type="button"
              variant="outline"
              disabled={isEmpty || isBusy}
              aria-busy={busyAction === "download"}
              onClick={onDownloadPdf}
              className="h-9 w-full gap-2 px-4 text-xs font-medium sm:w-auto"
            >
              {busyAction === "download" ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="size-4" aria-hidden="true" />
              )}
              <span>
                {busyAction === "download"
                  ? "İndiriliyor..."
                  : "Raporu İndir"}
              </span>
            </Button>
          </div>

          <Link
            href="/captain/reports/archive"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-9 w-full gap-2 px-4 text-xs font-medium sm:w-auto"
            )}
          >
            <Archive className="size-4" aria-hidden="true" />
            <span>Rapor Arşivi</span>
          </Link>
        </div>

        {feedback && (
          <div
            role={feedback.tone === "error" ? "alert" : "status"}
            aria-live="polite"
            className={cn(
              "flex flex-col gap-2 rounded-lg border px-3 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between",
              feedback.tone === "error"
                ? "border-primary/35 bg-accent text-accent-foreground"
                : "border-border bg-background text-muted-foreground"
            )}
          >
            <div className="flex items-start gap-2">
              {feedback.tone === "error" ? (
                <AlertCircle
                  className="mt-0.5 size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
              ) : (
                <Info
                  className="mt-0.5 size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
              )}
              <span>{feedback.message}</span>
            </div>

            {feedback.fallbackUrl && (
              <div className="flex shrink-0 flex-wrap items-center gap-2 pl-6 sm:pl-0">
                <a
                  href={feedback.fallbackUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "h-7 gap-1.5 px-2.5 text-xs"
                  )}
                >
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                  <span>PDF&apos;i Yeni Sekmede Aç</span>
                </a>
                {feedback.fallbackFilename && (
                  <a
                    href={feedback.fallbackUrl}
                    download={feedback.fallbackFilename}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" }),
                      "h-7 gap-1.5 px-2.5 text-xs"
                    )}
                  >
                    <Download className="size-3.5" aria-hidden="true" />
                    <span>PDF&apos;i İndir</span>
                  </a>
                )}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
