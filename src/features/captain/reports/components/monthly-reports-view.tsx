"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, Archive, BarChart3, FileBarChart } from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MemberAttendanceSummary } from "@/src/features/captain/reports/components/member-attendance-summary";
import {
  ReportActions,
  type ReportActionFeedback,
} from "@/src/features/captain/reports/components/report-actions";
import { ReportPeriodSelector } from "@/src/features/captain/reports/components/report-period-selector";
import { ReportSummaryCards } from "@/src/features/captain/reports/components/report-summary-cards";
import {
  DEFAULT_REPORT_PERIOD_KEY,
  MOCK_MONTHLY_REPORTS,
  getMonthlyReportByPeriod,
} from "@/src/features/captain/reports/data/mock-reports";
import {
  PdfBlobUrlRegistry,
  downloadReportPdf,
  openReportPdfInNewTab,
} from "@/src/features/captain/reports/pdf/client-pdf-actions";
import { buildPdfPayloadFromMonthlyReport } from "@/src/features/captain/reports/utils/report-calculations";

export function MonthlyReportsContent({
  initialPeriodKey = DEFAULT_REPORT_PERIOD_KEY,
}: {
  initialPeriodKey?: string;
}) {
  const [selectedPeriodKey, setSelectedPeriodKey] =
    useState<string>(initialPeriodKey);
  const [busyAction, setBusyAction] = useState<"generate" | "download" | null>(
    null
  );
  const [actionFeedback, setActionFeedback] =
    useState<ReportActionFeedback | null>(null);
  const blobRegistryRef = useRef<PdfBlobUrlRegistry | null>(null);

  function getBlobRegistry(): PdfBlobUrlRegistry {
    if (!blobRegistryRef.current) {
      blobRegistryRef.current = new PdfBlobUrlRegistry();
    }
    return blobRegistryRef.current;
  }

  useEffect(() => {
    return () => {
      blobRegistryRef.current?.dispose();
    };
  }, []);

  const report =
    getMonthlyReportByPeriod(selectedPeriodKey) ?? MOCK_MONTHLY_REPORTS[0];
  const isEmpty = report.status === "empty";
  const maxBar = Math.max(
    ...report.sessionSeries.map((bar) => bar.completedCount),
    1
  );

  function handleSelectPeriod(periodKey: string) {
    setSelectedPeriodKey(periodKey);
    setActionFeedback(null);
  }

  async function handleGeneratePdf() {
    if (isEmpty || busyAction !== null) {
      return;
    }

    setBusyAction("generate");
    setActionFeedback(null);

    try {
      const payload = buildPdfPayloadFromMonthlyReport(report);
      const result = await openReportPdfInNewTab(payload, getBlobRegistry());

      if (result.openedInNewTab) {
        setActionFeedback({
          tone: "info",
          message: `Örnek / demo PDF raporu (${result.filename}) yeni sekmede açıldı. Bu belge seçili dönemin örnek verilerinden oluşturulan geçici bir önizlemedir.`,
        });
      } else {
        setActionFeedback({
          tone: "info",
          message: `Tarayıcı açılır pencereyi engelledi. Hazırlanan örnek / demo PDF raporunu (${result.filename}) doğrudan yeni sekmede açabilir veya indirebilirsin.`,
          fallbackUrl: result.blobUrl,
          fallbackFilename: result.filename,
        });
      }
    } catch {
      setActionFeedback({
        tone: "error",
        message: `${report.periodLabel} için geçici PDF raporu oluşturulurken bir hata oluştu. Lütfen tekrar dene.`,
      });
    } finally {
      setBusyAction(null);
    }
  }

  async function handleDownloadPdf() {
    if (isEmpty || busyAction !== null) {
      return;
    }

    setBusyAction("download");
    setActionFeedback(null);

    try {
      const payload = buildPdfPayloadFromMonthlyReport(report);
      const result = await downloadReportPdf(payload, getBlobRegistry());

      setActionFeedback({
        tone: "info",
        message: `Örnek / demo PDF raporu (${result.filename}) indirildi. Bu belge geçici önizleme amaçlıdır.`,
      });
    } catch {
      setActionFeedback({
        tone: "error",
        message: `${report.periodLabel} PDF raporu indirilirken bir hata oluştu. Lütfen tekrar dene.`,
      });
    } finally {
      setBusyAction(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Aylık Raporlar
          </h1>
          <p className="text-sm text-muted-foreground">
            Aylık katılım özetleri ve üye bazlı tamamlanan oturum raporları.
          </p>
        </div>

        <Link
          href="/captain/reports/archive"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-9 w-fit gap-2 px-3.5 text-xs font-medium"
          )}
        >
          <Archive className="size-4" aria-hidden="true" />
          <span>Rapor Arşivi</span>
        </Link>
      </div>

      <ReportPeriodSelector
        reports={MOCK_MONTHLY_REPORTS}
        selectedPeriodKey={report.periodKey}
        onSelectPeriod={handleSelectPeriod}
      />

      <ReportSummaryCards report={report} />

      {(report.activeSessionCount > 0 || report.unresolvedSessionCount > 0) && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-primary/25 bg-accent px-4 py-3 text-xs text-accent-foreground"
        >
          <AlertCircle
            className="mt-0.5 size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <span>
            {report.activeSessionCount > 0 &&
              `${report.activeSessionCount} devam eden aktif oturum tamamlanan süre toplamlarına dahil edilmedi. `}
            {report.unresolvedSessionCount > 0 &&
              `Çıkış taraması eksik ${report.unresolvedSessionCount} kayıt tamamlanan sürelere dahil edilmedi ve ayrıca işaretlendi.`}
          </span>
        </div>
      )}

      {isEmpty ? (
        <Card className="border border-border bg-card ring-0">
          <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
            <div className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <FileBarChart className="size-5" aria-hidden="true" />
            </div>
            <p className="text-sm font-semibold text-foreground">
              {report.periodLabel} dönemine ait kayıt bulunmuyor.
            </p>
            <p className="max-w-sm text-xs text-muted-foreground">
              Bu dönem için tamamlanmış atölye yoklama kaydı bulunmadığından
              rapor özeti oluşturulamıyor.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {report.sessionSeries.length > 0 && (
            <Card className="border border-border bg-card ring-0">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base font-semibold text-foreground">
                  <BarChart3
                    className="size-4 text-primary"
                    aria-hidden="true"
                  />
                  <span>Oturum Katılım Dağılımı — {report.periodLabel}</span>
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-3 pt-2">
                <div
                  role="img"
                  aria-label={`${report.periodLabel} tamamlanan oturum katılım grafiği`}
                  className="flex h-40 items-end justify-around gap-3 rounded-xl border border-border bg-background px-4 pt-6 pb-3"
                >
                  {report.sessionSeries.map((bar) => {
                    const heightPercent = Math.max(
                      16,
                      Math.round((bar.completedCount / maxBar) * 100)
                    );

                    return (
                      <div
                        key={bar.id}
                        className="flex h-full min-w-0 flex-1 max-w-20 flex-col items-center justify-end gap-1.5"
                      >
                        <span className="text-[11px] font-semibold text-foreground tabular-nums">
                          {bar.completedCount}
                        </span>
                        <div className="flex w-full flex-1 items-end">
                          <div
                            style={{ height: `${heightPercent}%` }}
                            className="w-full rounded-t-md bg-primary/70 dark:bg-primary/80"
                          />
                        </div>
                        <span className="max-w-full truncate text-[11px] font-medium text-muted-foreground">
                          {bar.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          <MemberAttendanceSummary
            periodLabel={report.periodLabel}
            summaries={report.memberSummaries}
          />
        </>
      )}

      <ReportActions
        periodLabel={report.periodLabel}
        isEmpty={isEmpty}
        busyAction={busyAction}
        feedback={actionFeedback}
        onGeneratePdf={handleGeneratePdf}
        onDownloadPdf={handleDownloadPdf}
      />

      <p className="text-xs text-muted-foreground">
        Not: Bu ekrandaki veriler ve oluşturulan PDF belgeleri geçici örnek /
        demo çıktılarıdır (
        {report.dataSource === "derived_from_mock_attendance"
          ? "mevcut örnek yoklama kayıtlarından türetildi"
          : "örnek geçmiş dönem anlık görüntüsü"}
        ). Üyelerin coin bakiyeleri, sıralamalar, XP ve seviyeler raporlarda yer
        almaz.
      </p>
    </div>
  );
}

export function MonthlyReportsView() {
  const searchParams = useSearchParams();
  const requestedPeriod = searchParams.get("period");
  const resolvedPeriod =
    requestedPeriod && getMonthlyReportByPeriod(requestedPeriod)
      ? requestedPeriod
      : DEFAULT_REPORT_PERIOD_KEY;

  return (
    <MonthlyReportsContent
      key={resolvedPeriod}
      initialPeriodKey={resolvedPeriod}
    />
  );
}
