"use client";

import { useState } from "react";
import { AttendanceRecordsPagination } from "@/src/features/captain/attendance/components/attendance-records-pagination";
import { AuditLogsFilters } from "@/src/features/captain/audit-logs/components/audit-logs-filters";
import { AuditLogsTable } from "@/src/features/captain/audit-logs/components/audit-logs-table";
import {
  AUDIT_ACTION_LABELS,
  AVAILABLE_AUDIT_DATES,
  MOCK_AUDIT_LOGS,
} from "@/src/features/captain/audit-logs/data/mock-audit-logs";
import type { AuditActionFilter } from "@/src/features/captain/audit-logs/types/audit-log";

const PAGE_SIZE = 10;

export function AuditLogsView() {
  const [searchQuery, setSearchQuery] = useState("");
  const [actionFilter, setActionFilter] = useState<AuditActionFilter>("all");
  const [selectedDate, setSelectedDate] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const normalizedQuery = searchQuery.trim().toLocaleLowerCase("tr-TR");
  const hasActiveFilters =
    normalizedQuery.length > 0 ||
    actionFilter !== "all" ||
    selectedDate !== "all";

  const filteredRecords = MOCK_AUDIT_LOGS.filter((record) => {
    const matchesSearch =
      normalizedQuery.length === 0 ||
      record.actorName.toLocaleLowerCase("tr-TR").includes(normalizedQuery) ||
      record.targetLabel.toLocaleLowerCase("tr-TR").includes(normalizedQuery) ||
      record.description.toLocaleLowerCase("tr-TR").includes(normalizedQuery) ||
      AUDIT_ACTION_LABELS[record.actionType]
        .toLocaleLowerCase("tr-TR")
        .includes(normalizedQuery);

    const matchesAction =
      actionFilter === "all" || record.actionType === actionFilter;

    const matchesDate =
      selectedDate === "all" || record.dateKey === selectedDate;

    return matchesSearch && matchesAction && matchesDate;
  });

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startOffset = (safePage - 1) * PAGE_SIZE;
  const paginatedRecords = filteredRecords.slice(
    startOffset,
    startOffset + PAGE_SIZE
  );

  function handleResetFilters() {
    setSearchQuery("");
    setActionFilter("all");
    setSelectedDate("all");
    setCurrentPage(1);
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          İşlem Logları
        </h1>
        <p className="text-sm text-muted-foreground">
          Sistemde gerçekleşen tüm önemli kaptan işlemleri (salt okunur).
        </p>
      </div>

      <AuditLogsFilters
        searchQuery={searchQuery}
        actionFilter={actionFilter}
        selectedDate={selectedDate}
        availableDates={AVAILABLE_AUDIT_DATES}
        onSearchChange={(value) => {
          setSearchQuery(value);
          setCurrentPage(1);
        }}
        onActionFilterChange={(value) => {
          setActionFilter(value);
          setCurrentPage(1);
        }}
        onDateChange={(dateKey) => {
          setSelectedDate(dateKey);
          setCurrentPage(1);
        }}
      />

      <AuditLogsTable
        records={paginatedRecords}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
      />

      <AttendanceRecordsPagination
        currentPage={safePage}
        totalPages={totalPages}
        totalCount={filteredRecords.length}
        startIndex={filteredRecords.length === 0 ? 0 : startOffset + 1}
        endIndex={startOffset + paginatedRecords.length}
        onPageChange={setCurrentPage}
      />

      <p className="text-xs text-muted-foreground">
        Not: Bu ekrandaki denetim kayıtları sentetik örnek verilerdir; önceki
        arayüz etkileşimleri gerçek işlem kaydı oluşturmaz. İşlem logları salt
        okunurdur ve gerçek denetim kaydı altyapısı backend aşamalarında
        eklenecektir.
      </p>
    </div>
  );
}
