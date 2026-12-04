"use client";

import { Archive, Download, Eye, FileText, Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { ArchivedMonthlyReport } from "@/src/features/captain/reports/types/report";

interface ReportArchiveTableProps {
  reports: readonly ArchivedMonthlyReport[];
  hasSearchQuery: boolean;
  busyActionKey: string | null;
  onResetSearch: () => void;
  onViewPdf: (report: ArchivedMonthlyReport) => void;
  onDownloadPdf: (report: ArchivedMonthlyReport) => void;
}

export function ReportArchiveTable({
  reports,
  hasSearchQuery,
  busyActionKey,
  onResetSearch,
  onViewPdf,
  onDownloadPdf,
}: ReportArchiveTableProps) {
  const isAnyBusy = busyActionKey !== null;

  if (reports.length === 0) {
    return (
      <Card className="border border-border bg-card ring-0">
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <div className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Archive className="size-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-foreground">
              Eşleşen arşivlenmiş rapor bulunamadı.
            </p>
            <p className="text-xs text-muted-foreground">
              Arama terimini temizleyerek geçmiş dönem raporlarını
              görüntüleyebilirsin.
            </p>
          </div>
          {hasSearchQuery && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onResetSearch}
            >
              Aramayı Temizle
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border border-border bg-card py-0 ring-0">
      <CardContent className="p-0">
        {/* Desktop & tablet table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="px-4 py-3 font-medium">Rapor</th>
                <th className="px-3 py-3 font-medium">Dönem</th>
                <th className="px-3 py-3 font-medium">Oluşturulma</th>
                <th className="px-3 py-3 font-medium">Özet</th>
                <th className="px-3 py-3 font-medium">Durum</th>
                <th className="px-4 py-3 text-right font-medium">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {reports.map((report) => {
                const isViewing = busyActionKey === `${report.id}:view`;
                const isDownloading = busyActionKey === `${report.id}:download`;
                const isRestricted = report.isLegacyRestricted || !report.snapshot;

                return (
                  <tr key={report.id} className="text-foreground">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                          {isRestricted ? (
                            <Lock className="size-4" aria-hidden="true" />
                          ) : (
                            <FileText className="size-4" aria-hidden="true" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <span className="block text-sm font-medium leading-snug">
                            {report.title}
                          </span>
                          {isRestricted && report.restrictionNote && (
                            <span className="block text-[11px] text-muted-foreground">
                              Eski süre bazlı anlık görüntü (değiştirilmedi · kısıtlı)
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 text-muted-foreground whitespace-nowrap">
                      {report.periodLabel}
                    </td>
                    <td className="px-3 py-3.5 text-muted-foreground whitespace-nowrap">
                      {report.createdAtLabel}
                    </td>
                    <td className="px-3 py-3.5 text-muted-foreground whitespace-nowrap">
                      {isRestricted ? (
                        <span>Süre bazlı eski format · Gizlendi</span>
                      ) : (
                        <span>
                          {report.totalAttendanceDays} katılım günü ·{" "}
                          {report.participatingMemberCount}/{report.totalMembers}{" "}
                          üye
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-3.5">
                      {isRestricted ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground whitespace-nowrap">
                          <Lock className="size-3" aria-hidden="true" />
                          <span>Eski Format · Kısıtlı</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/20 bg-emerald-600/10 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/15 dark:text-emerald-300">
                          <span
                            aria-hidden="true"
                            className="size-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400"
                          />
                          <span>Arşivlendi</span>
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      {isRestricted ? (
                        <span
                          title={report.restrictionNote}
                          className="text-[11px] text-muted-foreground"
                        >
                          Erişim kısıtlı
                        </span>
                      ) : (
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isAnyBusy}
                            aria-busy={isViewing}
                            aria-label={`${report.title} PDF görüntüle`}
                            onClick={() => onViewPdf(report)}
                            className="gap-1.5"
                          >
                            {isViewing ? (
                              <Loader2
                                className="size-3.5 animate-spin"
                                aria-hidden="true"
                              />
                            ) : (
                              <Eye className="size-3.5" aria-hidden="true" />
                            )}
                            <span>
                              {isViewing ? "Açılıyor..." : "Görüntüle"}
                            </span>
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isAnyBusy}
                            aria-busy={isDownloading}
                            aria-label={`${report.title} PDF indir`}
                            onClick={() => onDownloadPdf(report)}
                            className="gap-1.5"
                          >
                            {isDownloading ? (
                              <Loader2
                                className="size-3.5 animate-spin"
                                aria-hidden="true"
                              />
                            ) : (
                              <Download
                                className="size-3.5"
                                aria-hidden="true"
                              />
                            )}
                            <span>
                              {isDownloading ? "İndiriliyor..." : "İndir"}
                            </span>
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile stacked list — prevents horizontal overflow at 320px/375px */}
        <div className="divide-y divide-border md:hidden">
          {reports.map((report) => {
            const isViewing = busyActionKey === `${report.id}:view`;
            const isDownloading = busyActionKey === `${report.id}:download`;
            const isRestricted = report.isLegacyRestricted || !report.snapshot;

            return (
              <div key={report.id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                      {isRestricted ? (
                        <Lock className="size-4" aria-hidden="true" />
                      ) : (
                        <FileText className="size-4" aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {report.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Oluşturulma: {report.createdAtLabel}
                      </p>
                    </div>
                  </div>

                  {isRestricted ? (
                    <span className="inline-flex shrink-0 items-center rounded-full border border-border bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                      Kısıtlı
                    </span>
                  ) : (
                    <span className="inline-flex shrink-0 items-center rounded-full border border-emerald-600/20 bg-emerald-600/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/15 dark:text-emerald-300">
                      Arşivlendi
                    </span>
                  )}
                </div>

                {isRestricted ? (
                  <p className="text-xs text-muted-foreground">
                    {report.restrictionNote}
                  </p>
                ) : (
                  <>
                    <p className="text-xs text-muted-foreground">
                      {report.totalAttendanceDays} katılım günü ·{" "}
                      {report.activeWorkshopDayCount} aktif atölye günü ·{" "}
                      {report.participatingMemberCount}/{report.totalMembers}{" "}
                      üye
                    </p>

                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isAnyBusy}
                        aria-busy={isViewing}
                        aria-label={`${report.title} PDF görüntüle`}
                        onClick={() => onViewPdf(report)}
                        className="w-full gap-1.5"
                      >
                        {isViewing ? (
                          <Loader2
                            className="size-3.5 animate-spin"
                            aria-hidden="true"
                          />
                        ) : (
                          <Eye className="size-3.5" aria-hidden="true" />
                        )}
                        <span>{isViewing ? "Açılıyor..." : "Görüntüle"}</span>
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isAnyBusy}
                        aria-busy={isDownloading}
                        aria-label={`${report.title} PDF indir`}
                        onClick={() => onDownloadPdf(report)}
                        className="w-full gap-1.5"
                      >
                        {isDownloading ? (
                          <Loader2
                            className="size-3.5 animate-spin"
                            aria-hidden="true"
                          />
                        ) : (
                          <Download className="size-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {isDownloading ? "İndiriliyor..." : "İndir"}
                        </span>
                      </Button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
