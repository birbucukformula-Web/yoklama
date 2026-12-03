"use client";

import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AuditActionLabel } from "@/src/features/captain/audit-logs/components/audit-action-label";
import type { AuditLogRecord } from "@/src/features/captain/audit-logs/types/audit-log";

interface AuditLogsTableProps {
  records: readonly AuditLogRecord[];
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

export function AuditLogsTable({
  records,
  hasActiveFilters,
  onResetFilters,
}: AuditLogsTableProps) {
  if (records.length === 0) {
    return (
      <Card className="border border-border bg-card ring-0">
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <div className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <FileText className="size-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-foreground">
              {hasActiveFilters
                ? "Seçili filtrelere uygun işlem kaydı bulunamadı."
                : "Henüz işlem kaydı bulunmuyor."}
            </p>
            <p className="text-xs text-muted-foreground">
              {hasActiveFilters
                ? "Arama terimini veya işlem türü/tarih filtrelerini temizleyerek kayıtları görüntüleyebilirsin."
                : "Kaptan yönetim işlemleri burada salt okunur olarak listelenecektir."}
            </p>
          </div>
          {hasActiveFilters && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onResetFilters}
            >
              Filtreleri Temizle
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border border-border bg-card py-0 ring-0">
      <CardContent className="p-0">
        {/* Desktop & tablet read-only table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="px-5 py-3 font-medium">Tarih / Saat</th>
                <th className="px-4 py-3 font-medium">Kaptan</th>
                <th className="px-4 py-3 font-medium">İşlem Türü</th>
                <th className="px-4 py-3 font-medium">Etkilenen Kayıt</th>
                <th className="px-5 py-3 font-medium">Açıklama</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {records.map((record) => (
                <tr key={record.id} className="text-foreground">
                  <td className="px-5 py-3.5 text-muted-foreground whitespace-nowrap tabular-nums">
                    <span className="font-medium text-foreground">
                      {record.dateLabel}
                    </span>{" "}
                    <span>{record.timeLabel}</span>
                  </td>
                  <td className="px-4 py-3.5 font-medium whitespace-nowrap">
                    {record.actorName}
                  </td>
                  <td className="px-4 py-3.5">
                    <AuditActionLabel actionType={record.actionType} />
                  </td>
                  <td className="px-4 py-3.5 font-medium whitespace-nowrap">
                    {record.targetLabel}
                  </td>
                  <td className="px-5 py-3.5 text-muted-foreground">
                    {record.description}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile stacked list — prevents horizontal overflow at 375px */}
        <div className="divide-y divide-border md:hidden">
          {records.map((record) => (
            <div key={record.id} className="space-y-2 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-muted-foreground tabular-nums">
                  {record.dateLabel} · {record.timeLabel}
                </span>
                <AuditActionLabel actionType={record.actionType} />
              </div>

              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-sm">
                <span className="font-semibold text-foreground">
                  {record.actorName}
                </span>
                <span className="text-xs text-muted-foreground">→</span>
                <span className="font-medium text-foreground">
                  {record.targetLabel}
                </span>
              </div>

              <p className="text-xs leading-relaxed text-muted-foreground">
                {record.description}
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
