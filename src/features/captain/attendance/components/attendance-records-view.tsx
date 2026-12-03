"use client";

import { useState } from "react";
import { AlertCircle } from "lucide-react";
import { AttendanceRecordsFilters } from "@/src/features/captain/attendance/components/attendance-records-filters";
import { AttendanceRecordsPagination } from "@/src/features/captain/attendance/components/attendance-records-pagination";
import { AttendanceRecordsTable } from "@/src/features/captain/attendance/components/attendance-records-table";
import {
  AVAILABLE_ATTENDANCE_DATES,
  ENRICHED_MOCK_ATTENDANCE_RECORDS,
} from "@/src/features/captain/attendance/data/mock-attendance-records";
import type { AttendanceStatusFilter } from "@/src/features/captain/attendance/types/attendance-record";

const PAGE_SIZE = 10;

export function AttendanceRecordsView() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDate, setSelectedDate] = useState("all");
  const [statusFilter, setStatusFilter] =
    useState<AttendanceStatusFilter>("all");
  const [currentPage, setCurrentPage] = useState(1);

  const normalizedQuery = searchQuery.trim().toLocaleLowerCase("tr-TR");
  const hasActiveFilters =
    normalizedQuery.length > 0 ||
    selectedDate !== "all" ||
    statusFilter !== "all";

  const filteredRecords = ENRICHED_MOCK_ATTENDANCE_RECORDS.filter((record) => {
    const matchesSearch =
      normalizedQuery.length === 0 ||
      record.memberFullName
        .toLocaleLowerCase("tr-TR")
        .includes(normalizedQuery) ||
      record.sessionTitle.toLocaleLowerCase("tr-TR").includes(normalizedQuery);
    const matchesDate =
      selectedDate === "all" || record.dateKey === selectedDate;
    const matchesStatus =
      statusFilter === "all" || record.status === statusFilter;

    return matchesSearch && matchesDate && matchesStatus;
  });

  const needsReviewCount = ENRICHED_MOCK_ATTENDANCE_RECORDS.filter(
    (record) => record.status === "needs_review"
  ).length;

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startOffset = (safePage - 1) * PAGE_SIZE;
  const paginatedRecords = filteredRecords.slice(
    startOffset,
    startOffset + PAGE_SIZE
  );

  function handleResetFilters() {
    setSearchQuery("");
    setSelectedDate("all");
    setStatusFilter("all");
    setCurrentPage(1);
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          Yoklama Kayıtları
        </h1>
        <p className="text-sm text-muted-foreground">
          Tüm atölye yoklamalarının detaylı kaydı.
        </p>
      </div>

      <AttendanceRecordsFilters
        searchQuery={searchQuery}
        selectedDate={selectedDate}
        statusFilter={statusFilter}
        availableDates={AVAILABLE_ATTENDANCE_DATES}
        onSearchChange={(value) => {
          setSearchQuery(value);
          setCurrentPage(1);
        }}
        onDateChange={(dateKey) => {
          setSelectedDate(dateKey);
          setCurrentPage(1);
        }}
        onStatusChange={(status) => {
          setStatusFilter(status);
          setCurrentPage(1);
        }}
      />

      {needsReviewCount > 0 && (
        <div
          role="status"
          className="flex flex-col gap-2 rounded-xl border border-primary/25 bg-accent px-4 py-3 text-xs text-accent-foreground sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2">
            <AlertCircle
              className="mt-0.5 size-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            <span>
              Çıkış taraması eksik olan {needsReviewCount} kayıt inceleme
              bekliyor. Manuel düzeltme ve denetim kaydı akışı sonraki
              aşamalarda eklenecektir.
            </span>
          </div>
          {statusFilter !== "needs_review" && (
            <button
              type="button"
              onClick={() => {
                setStatusFilter("needs_review");
                setCurrentPage(1);
              }}
              className="shrink-0 font-semibold text-primary hover:underline"
            >
              Eksik Kayıtları Filtrele
            </button>
          )}
        </div>
      )}

      <AttendanceRecordsTable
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
        Not: Bu ekrandaki yoklama kayıtları örnek verilerdir. Gerçek yoklama
        kalıcılığı, manuel düzeltme ve coin hesaplaması backend aşamalarında
        eklenecektir.
      </p>
    </div>
  );
}
