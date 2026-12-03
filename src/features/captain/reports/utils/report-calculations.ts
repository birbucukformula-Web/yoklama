import type { EnrichedAttendanceRecord } from "@/src/features/captain/attendance/types/attendance-record";
import type {
  MemberMonthlyAttendanceSummary,
  MonthlyAttendanceReport,
  MonthlySessionChartBar,
  ReportPdfDocumentData,
} from "@/src/features/captain/reports/types/report";

const TURKISH_MONTHS_SHORT = [
  "Oca",
  "Şub",
  "Mar",
  "Nis",
  "May",
  "Haz",
  "Tem",
  "Ağu",
  "Eyl",
  "Eki",
  "Kas",
  "Ara",
] as const;

/**
 * Computes exact Turkish start and end date labels for a calendar month
 * (e.g. year=2026, month=11 -> "1 Kas 2026", "30 Kas 2026").
 */
export function getPeriodDateRange(
  year: number,
  month: number
): { periodStartLabel: string; periodEndLabel: string } {
  const shortMonth = TURKISH_MONTHS_SHORT[month - 1] ?? String(month);
  const lastDay = new Date(year, month, 0).getDate();

  return {
    periodStartLabel: `1 ${shortMonth} ${year}`,
    periodEndLabel: `${lastDay} ${shortMonth} ${year}`,
  };
}

/**
 * Formats a Date instance in short Turkish notation (e.g. "4 Ara 2026").
 */
export function formatTurkishShortDate(date: Date): string {
  const day = date.getDate();
  const shortMonth = TURKISH_MONTHS_SHORT[date.getMonth()] ?? "";
  const year = date.getFullYear();
  return `${day} ${shortMonth} ${year}`;
}

/**
 * Builds a pure, framework-agnostic PDF document payload from a monthly report.
 */
export function buildPdfPayloadFromMonthlyReport(
  report: MonthlyAttendanceReport,
  createdAtLabel?: string
): ReportPdfDocumentData {
  const sortedRows = [...report.memberSummaries]
    .sort((a, b) => a.fullName.localeCompare(b.fullName, "tr-TR"))
    .map((summary) => ({
      memberId: summary.memberId,
      fullName: summary.fullName,
      completedSessions: summary.completedSessions,
      completedDurationMinutes: summary.completedDurationMinutes,
      unresolvedSessions: summary.unresolvedSessions,
    }));

  return {
    documentId: `YOK-${report.periodKey.replace("-", "")}-DEMO`,
    title: `${report.periodLabel} Raporu`,
    periodKey: report.periodKey,
    periodLabel: report.periodLabel,
    periodStartLabel: report.periodStartLabel,
    periodEndLabel: report.periodEndLabel,
    createdAtLabel:
      createdAtLabel ?? report.generatedAt ?? formatTurkishShortDate(new Date()),
    totalMembers: report.totalMembers,
    participatingMemberCount: report.participatingMemberCount,
    totalCompletedSessions: report.totalCompletedSessions,
    totalCompletedDurationMinutes: report.totalCompletedDurationMinutes,
    activeSessionCount: report.activeSessionCount,
    unresolvedSessionCount: report.unresolvedSessionCount,
    memberRows: sortedRows,
    documentOrigin: "temporary_preview",
  };
}

/**
 * Formats total duration minutes consistently in Turkish (e.g. "28 sa 45 dk").
 */
export function formatTotalDuration(totalMinutes: number): string {
  if (totalMinutes <= 0) {
    return "0 dk";
  }

  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;

  if (hours === 0) {
    return `${mins} dk`;
  }

  if (mins === 0) {
    return `${hours} sa`;
  }

  return `${hours} sa ${mins} dk`;
}

/**
 * Derives a monthly attendance report strictly from existing enriched attendance records.
 * - Only status === "completed" records with valid positive durationMinutes contribute
 *   to totalCompletedSessions and totalCompletedDurationMinutes.
 * - Active sessions and unresolved ("needs_review") records are tracked separately
 *   and never folded into completed totals.
 * - Member summaries are sorted alphabetically (never by attendance count or duration).
 */
export function buildMonthlyReportFromAttendance(params: {
  id: string;
  periodKey: string;
  periodLabel: string;
  year: number;
  month: number;
  totalMembers: number;
  generatedAt: string | null;
  status: MonthlyAttendanceReport["status"];
  records: EnrichedAttendanceRecord[];
}): MonthlyAttendanceReport {
  const periodRecords = params.records.filter((record) =>
    record.dateKey.startsWith(params.periodKey)
  );

  const completedRecords = periodRecords.filter(
    (record) =>
      record.status === "completed" && record.durationMinutes !== null
  );
  const activeRecords = periodRecords.filter(
    (record) => record.status === "active"
  );
  const unresolvedRecords = periodRecords.filter(
    (record) => record.status === "needs_review"
  );

  const totalCompletedDurationMinutes = completedRecords.reduce(
    (sum, record) => sum + (record.durationMinutes ?? 0),
    0
  );

  const memberMap = new Map<string, MemberMonthlyAttendanceSummary>();

  for (const record of completedRecords) {
    const existing = memberMap.get(record.memberId);
    if (existing) {
      existing.completedSessions += 1;
      existing.completedDurationMinutes += record.durationMinutes ?? 0;
    } else {
      memberMap.set(record.memberId, {
        memberId: record.memberId,
        fullName: record.memberFullName,
        avatar: record.memberAvatar,
        completedSessions: 1,
        completedDurationMinutes: record.durationMinutes ?? 0,
        unresolvedSessions: 0,
      });
    }
  }

  for (const record of unresolvedRecords) {
    const existing = memberMap.get(record.memberId);
    if (existing) {
      existing.unresolvedSessions += 1;
    } else {
      memberMap.set(record.memberId, {
        memberId: record.memberId,
        fullName: record.memberFullName,
        avatar: record.memberAvatar,
        completedSessions: 0,
        completedDurationMinutes: 0,
        unresolvedSessions: 1,
      });
    }
  }

  const memberSummaries = Array.from(memberMap.values()).sort((a, b) =>
    a.fullName.localeCompare(b.fullName, "tr-TR")
  );

  const participatingMemberCount = new Set(
    completedRecords.map((record) => record.memberId)
  ).size;

  const byDateMap = new Map<string, { label: string; count: number }>();
  for (const record of completedRecords) {
    const existing = byDateMap.get(record.dateKey);
    const shortLabel = record.dateLabel.replace(/\s+\d{4}$/, "");
    if (existing) {
      existing.count += 1;
    } else {
      byDateMap.set(record.dateKey, { label: shortLabel, count: 1 });
    }
  }

  const sessionSeries: MonthlySessionChartBar[] = Array.from(
    byDateMap.entries()
  )
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([dateKey, value]) => ({
      id: `bar-${dateKey}`,
      label: value.label,
      completedCount: value.count,
    }));

  const { periodStartLabel, periodEndLabel } = getPeriodDateRange(
    params.year,
    params.month
  );

  return {
    id: params.id,
    periodKey: params.periodKey,
    periodLabel: params.periodLabel,
    periodStartLabel,
    periodEndLabel,
    year: params.year,
    month: params.month,
    totalMembers: params.totalMembers,
    participatingMemberCount,
    totalCompletedSessions: completedRecords.length,
    totalCompletedDurationMinutes,
    activeSessionCount: activeRecords.length,
    unresolvedSessionCount: unresolvedRecords.length,
    sessionSeries,
    memberSummaries,
    generatedAt: params.generatedAt,
    status: periodRecords.length === 0 ? "empty" : params.status,
    dataSource: "derived_from_mock_attendance",
  };
}
