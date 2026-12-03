import type { AvatarConfiguration } from "@/src/features/avatar/types/avatar";

export type MonthlyReportStatus = "ready" | "in_progress" | "empty";

export type ArchivedReportStatus = "archived" | "ready";

export interface MemberMonthlyAttendanceSummary {
  memberId: string;
  fullName: string;
  avatar: AvatarConfiguration;
  completedSessions: number;
  completedDurationMinutes: number;
  unresolvedSessions: number;
}

export interface MonthlySessionChartBar {
  id: string;
  label: string;
  completedCount: number;
}

/**
 * Pure, framework-agnostic member row for PDF rendering (client or future server).
 * Excludes rankings, XP, levels, and coin balances.
 */
export interface ReportPdfMemberRow {
  readonly memberId: string;
  readonly fullName: string;
  readonly completedSessions: number;
  readonly completedDurationMinutes: number;
  readonly unresolvedSessions: number;
}

export type ReportPdfOrigin = "temporary_preview" | "archived_snapshot";

/**
 * Pure, serializable payload for generating a Yoklama A4 Monthly Attendance PDF.
 * Reusable across browser preview and future server-side PDF endpoints.
 */
export interface ReportPdfDocumentData {
  readonly documentId: string;
  readonly title: string;
  readonly periodKey: string;
  readonly periodLabel: string;
  readonly periodStartLabel: string;
  readonly periodEndLabel: string;
  readonly createdAtLabel: string;
  readonly totalMembers: number;
  readonly participatingMemberCount: number;
  readonly totalCompletedSessions: number;
  readonly totalCompletedDurationMinutes: number;
  readonly activeSessionCount: number;
  readonly unresolvedSessionCount: number;
  readonly memberRows: readonly ReportPdfMemberRow[];
  readonly documentOrigin: ReportPdfOrigin;
}

/**
 * Captain-only monthly attendance report model.
 * Excludes member coin balances, rankings, and competitive comparisons.
 */
export interface MonthlyAttendanceReport {
  id: string;
  periodKey: string;
  periodLabel: string;
  periodStartLabel: string;
  periodEndLabel: string;
  year: number;
  month: number;
  totalMembers: number;
  participatingMemberCount: number;
  totalCompletedSessions: number;
  totalCompletedDurationMinutes: number;
  activeSessionCount: number;
  unresolvedSessionCount: number;
  sessionSeries: MonthlySessionChartBar[];
  memberSummaries: MemberMonthlyAttendanceSummary[];
  generatedAt: string | null;
  status: MonthlyReportStatus;
  dataSource: "derived_from_mock_attendance" | "synthetic_historical_snapshot";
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
  readonly participatingMemberCount: number;
  readonly totalMembers: number;
  readonly totalCompletedSessions: number;
  readonly totalCompletedDurationMinutes: number;
  readonly unresolvedSessionCount: number;
  readonly snapshot: ReportPdfDocumentData;
}
