import type { AvatarConfiguration } from "@/src/features/avatar/types/avatar";

export type MonthlyReportStatus = "ready" | "in_progress" | "empty";

export type ArchivedReportStatus = "archived" | "ready";

export type ArchivedReportFormat = "day_based_v2" | "legacy_duration_v1";

/**
 * Represents a Monday–Sunday calendar week clipped to a specific calendar month
 * in Europe/Istanbul. Supports partial first/last weeks and months spanning 4–6 weeks.
 */
export interface CalendarMonthWeek {
  readonly weekIndex: number; // 1-based (1..6)
  readonly shortLabel: string; // e.g. "H1"
  readonly rangeLabel: string; // e.g. "1 Kas", "2–8 Kas", "30 Kas"
  readonly startDateKey: string; // YYYY-MM-DD
  readonly endDateKey: string; // YYYY-MM-DD
  readonly isPartial: boolean;
}

export interface MemberMonthlyAttendanceSummary {
  memberId: string;
  fullName: string;
  avatar: AvatarConfiguration;
  /** Distinct attendance days in each calendar week of the month (parallel to report.calendarWeeks). */
  weeklyAttendanceDays: number[];
  /** Total distinct attendance days in the selected month. */
  totalAttendanceDays: number;
  /** Count of unresolved (needs_review) attendance records — never counted as completed days. */
  unresolvedSessions: number;
}

export interface MonthlyDailyChartBar {
  id: string;
  label: string;
  /** Distinct authorized members with at least one completed attendance day on this date. */
  attendingMemberCount: number;
}

/**
 * Pure, framework-agnostic day-based member row for A4 PDF rendering (client or future server).
 * Excludes individual durations, session counts, rankings, XP, levels, and coin balances.
 */
export interface ReportPdfMemberRow {
  readonly memberId: string;
  readonly fullName: string;
  readonly weeklyAttendanceDays: readonly number[];
  readonly totalAttendanceDays: number;
  readonly unresolvedSessions: number;
}

export type ReportPdfOrigin = "temporary_preview" | "archived_snapshot";

/**
 * Pure, serializable day-based payload for generating a Yoklama A4 Monthly Attendance PDF.
 * Reusable across browser preview and future server-side PDF endpoints.
 */
export interface ReportPdfDocumentData {
  readonly documentId: string;
  readonly title: string;
  readonly scopeLabel?: string;
  readonly timezoneLabel: string;
  readonly periodKey: string;
  readonly periodLabel: string;
  readonly periodStartLabel: string;
  readonly periodEndLabel: string;
  readonly createdAtLabel: string;
  readonly totalMembers: number;
  readonly participatingMemberCount: number;
  /** Sum of distinct member attendance days across authorized members in this month. */
  readonly totalAttendanceDays: number;
  /** Distinct calendar days in the month with at least one completed attendance record. */
  readonly activeWorkshopDayCount: number;
  readonly activeSessionCount: number;
  readonly unresolvedSessionCount: number;
  readonly calendarWeeks: readonly CalendarMonthWeek[];
  readonly memberRows: readonly ReportPdfMemberRow[];
  readonly documentOrigin: ReportPdfOrigin;
}

export type WeeklyDayAttendanceStatus = "attended" | "unresolved" | "none";

export interface WeeklyReportDayColumn {
  readonly dateKey: string; // YYYY-MM-DD in Europe/Istanbul
  readonly shortWeekday: string; // Pzt, Sal, Çar, Per, Cum, Cmt, Paz
  readonly dayNumber: string; // e.g. "30", "1", "2"
  readonly fullLabel: string; // e.g. "30 Kas Pzt"
}

export interface WeeklyReportMemberSummary {
  readonly memberId: string;
  readonly fullName: string;
  /** 7-element array aligned with WeeklyAttendanceReport.weekDays (Mon–Sun). */
  readonly dayIndicators: readonly WeeklyDayAttendanceStatus[];
  /** Distinct completed attendance days in this reporting week (0..7). */
  readonly attendanceDayCount: number;
  /** Unresolved (needs_review) records in this week; never counted as completed days. */
  readonly unresolvedSessions: number;
}

export interface WeeklyAttendanceReport {
  readonly weekKey: string;
  readonly weekLabel: string;
  readonly startDateKey: string;
  readonly endDateKey: string;
  readonly timezoneLabel: string;
  readonly scopeLabel: string;
  readonly weekDays: readonly WeeklyReportDayColumn[];
  readonly totalMembers: number;
  readonly participatingMemberCount: number;
  /** Sum of distinct member attendance days across authorized members in this week. */
  readonly totalAttendanceDays: number;
  /** Distinct calendar days in this week with at least one completed attendance record. */
  readonly activeWorkshopDayCount: number;
  readonly activeSessionCount: number;
  readonly unresolvedSessionCount: number;
  readonly hasMultiUnitOverlap: boolean;
  readonly hasMidnightCrossingSession: boolean;
  readonly memberSummaries: readonly WeeklyReportMemberSummary[];
}

/**
 * Captain-only day-based monthly attendance report model.
 * Excludes individual durations, session counts, coin balances, rankings, and competitive comparisons.
 */
export interface MonthlyAttendanceReport {
  id: string;
  periodKey: string;
  periodLabel: string;
  periodStartLabel: string;
  periodEndLabel: string;
  year: number;
  month: number;
  timezoneLabel: string;
  totalMembers: number;
  participatingMemberCount: number;
  totalAttendanceDays: number;
  activeWorkshopDayCount: number;
  activeSessionCount: number;
  unresolvedSessionCount: number;
  hasMidnightCrossingSession: boolean;
  calendarWeeks: CalendarMonthWeek[];
  dailySeries: MonthlyDailyChartBar[];
  memberSummaries: MemberMonthlyAttendanceSummary[];
  generatedAt: string | null;
  status: MonthlyReportStatus;
  dataSource: "derived_from_mock_attendance" | "synthetic_historical_snapshot";
}

export type ArchivedReportScopeType = "team" | "department";

/**
 * Unmodified legacy duration-based archive metadata retained strictly for audit transparency.
 * Never silently rewritten to day-based data; restricted from standard viewing/export.
 */
export interface LegacyDurationSnapshotRecord {
  readonly documentId: string;
  readonly periodKey: string;
  readonly legacySchemaVersion: "legacy_duration_v1";
  readonly preservedNote: string;
}

export interface ArchivedMonthlyReport {
  readonly id: string;
  readonly periodKey: string;
  readonly title: string;
  readonly periodLabel: string;
  readonly periodStartLabel: string;
  readonly periodEndLabel: string;
  readonly year: number;
  readonly createdAtLabel: string;
  readonly status: ArchivedReportStatus;
  readonly reportingFormat: ArchivedReportFormat;
  readonly isLegacyRestricted: boolean;
  readonly restrictionNote?: string;
  readonly scopeType: ArchivedReportScopeType;
  readonly departmentId: string | null;
  readonly scopeLabel: string;
  readonly participatingMemberCount: number;
  readonly totalMembers: number;
  readonly totalAttendanceDays: number | null;
  readonly activeWorkshopDayCount: number | null;
  readonly unresolvedSessionCount: number;
  readonly snapshot: ReportPdfDocumentData | null;
  readonly legacySnapshotRef?: LegacyDurationSnapshotRecord;
}
