"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Download,
  ExternalLink,
  Info,
  Search,
  Shield,
  X,
} from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMemberAvatar } from "@/src/features/avatar/providers/member-avatar-provider";
import type { ReportActionFeedback } from "@/src/features/captain/reports/components/report-actions";
import { ReportArchiveTable } from "@/src/features/captain/reports/components/report-archive-table";
import { MOCK_ARCHIVED_REPORTS } from "@/src/features/captain/reports/data/mock-reports";
import {
  PdfBlobUrlRegistry,
  downloadReportPdf,
  openReportPdfInNewTab,
} from "@/src/features/captain/reports/pdf/client-pdf-actions";
import type { ArchivedMonthlyReport } from "@/src/features/captain/reports/types/report";
import { getRoleLabel } from "@/src/features/organization/data/mock-organization";
import {
  canViewArchivedReport,
  getAuthorizedScopeLabel,
  getCaptainCapabilities,
  resolveEffectiveCaptainViewer,
} from "@/src/features/organization/utils/access-scope";

export function ReportArchiveView() {
  const { activeAccount } = useMemberAvatar();
  const viewer = resolveEffectiveCaptainViewer(activeAccount);
  const capabilities = getCaptainCapabilities(viewer);
  const scopeLabel = getAuthorizedScopeLabel(viewer);

  const [searchQuery, setSearchQuery] = useState("");
  const [busyActionKey, setBusyActionKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<ReportActionFeedback | null>(null);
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

  // Strictly pre-filter immutable PDF archives to viewer's authorized organizational scope
  const authorizedReports = useMemo(
    () =>
      MOCK_ARCHIVED_REPORTS.filter((report) =>
        canViewArchivedReport(viewer, {
          scopeType: report.scopeType,
          departmentId: report.departmentId,
          isLegacyRestricted: report.isLegacyRestricted,
        })
      ),
    [viewer]
  );

  const normalizedQuery = searchQuery.trim().toLocaleLowerCase("tr-TR");
  const filteredReports = authorizedReports.filter((report) => {
    if (!normalizedQuery) return true;

    return (
      report.title.toLocaleLowerCase("tr-TR").includes(normalizedQuery) ||
      report.periodLabel.toLocaleLowerCase("tr-TR").includes(normalizedQuery) ||
      report.scopeLabel.toLocaleLowerCase("tr-TR").includes(normalizedQuery) ||
      String(report.year).includes(normalizedQuery)
    );
  });

  async function handleViewPdf(report: ArchivedMonthlyReport) {
    if (
      busyActionKey !== null ||
      report.isLegacyRestricted ||
      !report.snapshot ||
      !canViewArchivedReport(viewer, {
        scopeType: report.scopeType,
        departmentId: report.departmentId,
        isLegacyRestricted: report.isLegacyRestricted,
      })
    ) {
      return;
    }

    setBusyActionKey(`${report.id}:view`);
    setFeedback(null);

    try {
      const result = await openReportPdfInNewTab(
        report.snapshot,
        getBlobRegistry()
      );

      if (result.openedInNewTab) {
        setFeedback({
          tone: "info",
          message: `"${report.title}" arşiv anlık görüntüsü (${result.filename}) yeni sekmede açıldı.`,
        });
      } else {
        setFeedback({
          tone: "info",
          message: `Tarayıcı açılır pencereyi engelledi. "${report.title}" PDF belgesini (${result.filename}) aşağıdaki bağlantıdan yeni sekmede açabilir veya indirebilirsin.`,
          fallbackUrl: result.blobUrl,
          fallbackFilename: result.filename,
        });
      }
    } catch {
      setFeedback({
        tone: "error",
        message: `"${report.title}" PDF belgesi oluşturulurken bir hata oluştu. Lütfen tekrar dene.`,
      });
    } finally {
      setBusyActionKey(null);
    }
  }

  async function handleDownloadPdf(report: ArchivedMonthlyReport) {
    if (
      busyActionKey !== null ||
      report.isLegacyRestricted ||
      !report.snapshot ||
      !canViewArchivedReport(viewer, {
        scopeType: report.scopeType,
        departmentId: report.departmentId,
        isLegacyRestricted: report.isLegacyRestricted,
      })
    ) {
      return;
    }

    setBusyActionKey(`${report.id}:download`);
    setFeedback(null);

    try {
      const result = await downloadReportPdf(
        report.snapshot,
        getBlobRegistry()
      );

      setFeedback({
        tone: "info",
        message: `"${report.title}" arşiv anlık görüntüsü (${result.filename}) indirildi.`,
      });
    } catch {
      setFeedback({
        tone: "error",
        message: `"${report.title}" PDF belgesi indirilirken bir hata oluştu. Lütfen tekrar dene.`,
      });
    } finally {
      setBusyActionKey(null);
    }
  }

  if (!viewer || !capabilities.canViewPdfArchive) {
    return null;
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Rapor Arşivi
          </h1>
          <p className="text-sm text-muted-foreground">
            Yetkili kapsamınızdaki geçmiş aylara ait sabit PDF anlık
            görüntülerini inceleme ve indirme.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-primary/25 bg-accent px-3 text-xs font-medium text-accent-foreground">
            <Shield className="size-3.5 text-primary" aria-hidden="true" />
            <span>
              {getRoleLabel(viewer.role)} · {scopeLabel}
            </span>
          </span>

          <Link
            href="/captain/reports"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-9 w-fit gap-2 px-3.5 text-xs font-medium"
            )}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>Raporlara Dön</span>
          </Link>
        </div>
      </div>

      <div className="relative w-full sm:max-w-xs">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          type="search"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder="Dönem, kapsam veya rapor adı ara..."
          aria-label="Arşivlenmiş raporlarda ara"
          className="h-9 bg-card pr-8 pl-9"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            aria-label="Aramayı temizle"
            className="absolute top-1/2 right-2 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {feedback && (
        <div
          role={feedback.tone === "error" ? "alert" : "status"}
          aria-live="polite"
          className={cn(
            "flex flex-col gap-2 rounded-lg border px-3.5 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between",
            feedback.tone === "error"
              ? "border-primary/35 bg-accent text-accent-foreground"
              : "border-border bg-card text-muted-foreground"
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

      <ReportArchiveTable
        reports={filteredReports}
        hasSearchQuery={normalizedQuery.length > 0}
        busyActionKey={busyActionKey}
        onResetSearch={() => setSearchQuery("")}
        onViewPdf={handleViewPdf}
        onDownloadPdf={handleDownloadPdf}
      />

      <p className="text-xs text-muted-foreground">
        Not: Arşivlenmiş aylık PDF raporları ve geçmiş departman anlık
        görüntüleri yalnızca Takım Kaptanına açıktır; gerçek yetkilendirme ve
        özel dosya depolama backend aşamalarında uygulanacaktır.
      </p>
    </div>
  );
}
