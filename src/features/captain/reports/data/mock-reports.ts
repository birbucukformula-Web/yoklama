import { ENRICHED_MOCK_ATTENDANCE_RECORDS } from "@/src/features/captain/attendance/data/mock-attendance-records";
import { MOCK_CAPTAIN_MEMBERS } from "@/src/features/captain/members/data/mock-members";
import type {
  ArchivedMonthlyReport,
  MemberMonthlyAttendanceSummary,
  MonthlyAttendanceReport,
  ReportPdfMemberRow,
} from "@/src/features/captain/reports/types/report";
import {
  buildMonthlyReportFromAttendance,
  getPeriodDateRange,
} from "@/src/features/captain/reports/utils/report-calculations";

const TOTAL_REGISTERED_MEMBERS = MOCK_CAPTAIN_MEMBERS.length;

function getMemberSummaryEntry(
  memberId: string,
  completedSessions: number,
  completedDurationMinutes: number,
  unresolvedSessions = 0
): MemberMonthlyAttendanceSummary {
  const member =
    MOCK_CAPTAIN_MEMBERS.find((m) => m.id === memberId) ??
    MOCK_CAPTAIN_MEMBERS[0];

  return {
    memberId: member.id,
    fullName: member.fullName,
    avatar: member.avatar,
    completedSessions,
    completedDurationMinutes,
    unresolvedSessions,
  };
}

/**
 * December 2026 (current in-progress month) derived directly from
 * ENRICHED_MOCK_ATTENDANCE_RECORDS (2 completed sessions, 8 active excluded).
 */
const DECEMBER_2026_REPORT = buildMonthlyReportFromAttendance({
  id: "report-2026-12",
  periodKey: "2026-12",
  periodLabel: "Aralık 2026",
  year: 2026,
  month: 12,
  totalMembers: TOTAL_REGISTERED_MEMBERS,
  generatedAt: null,
  status: "in_progress",
  records: ENRICHED_MOCK_ATTENDANCE_RECORDS,
});

/**
 * November 2026 derived directly from ENRICHED_MOCK_ATTENDANCE_RECORDS
 * (13 completed sessions, 3 unresolved forgotten-checkout sessions tracked separately).
 */
const NOVEMBER_2026_REPORT = buildMonthlyReportFromAttendance({
  id: "report-2026-11",
  periodKey: "2026-11",
  periodLabel: "Kasım 2026",
  year: 2026,
  month: 11,
  totalMembers: TOTAL_REGISTERED_MEMBERS,
  generatedAt: "1 Ara 2026",
  status: "ready",
  records: ENRICHED_MOCK_ATTENDANCE_RECORDS,
});

/**
 * Synthetic historical snapshot for October 2026 (Ekim 2026) — kept separate
 * from current mock attendance records so historical snapshots remain immutable.
 */
const OCTOBER_2026_MEMBERS: MemberMonthlyAttendanceSummary[] = [
  getMemberSummaryEntry("member-arda", 4, 620),
  getMemberSummaryEntry("member-ayse", 5, 780),
  getMemberSummaryEntry("member-burak", 3, 450),
  getMemberSummaryEntry("member-deniz", 4, 590),
  getMemberSummaryEntry("member-ece", 4, 610),
  getMemberSummaryEntry("member-lidya", 5, 740),
  getMemberSummaryEntry("member-mert", 3, 480),
  getMemberSummaryEntry("member-selin", 4, 560),
].sort((a, b) => a.fullName.localeCompare(b.fullName, "tr-TR"));

const OCTOBER_2026_RANGE = getPeriodDateRange(2026, 10);

const OCTOBER_2026_REPORT: MonthlyAttendanceReport = {
  id: "report-2026-10",
  periodKey: "2026-10",
  periodLabel: "Ekim 2026",
  periodStartLabel: OCTOBER_2026_RANGE.periodStartLabel,
  periodEndLabel: OCTOBER_2026_RANGE.periodEndLabel,
  year: 2026,
  month: 10,
  totalMembers: TOTAL_REGISTERED_MEMBERS,
  participatingMemberCount: OCTOBER_2026_MEMBERS.length,
  totalCompletedSessions: OCTOBER_2026_MEMBERS.reduce(
    (sum, item) => sum + item.completedSessions,
    0
  ),
  totalCompletedDurationMinutes: OCTOBER_2026_MEMBERS.reduce(
    (sum, item) => sum + item.completedDurationMinutes,
    0
  ),
  activeSessionCount: 0,
  unresolvedSessionCount: 0,
  sessionSeries: [
    { id: "oct-1", label: "4 Eki", completedCount: 6 },
    { id: "oct-2", label: "11 Eki", completedCount: 7 },
    { id: "oct-3", label: "18 Eki", completedCount: 6 },
    { id: "oct-4", label: "25 Eki", completedCount: 7 },
    { id: "oct-5", label: "29 Eki", completedCount: 6 },
  ],
  memberSummaries: OCTOBER_2026_MEMBERS,
  generatedAt: "1 Kas 2026",
  status: "ready",
  dataSource: "synthetic_historical_snapshot",
};

/**
 * Synthetic historical snapshot for September 2026 (Eylül 2026).
 */
const SEPTEMBER_2026_MEMBERS: MemberMonthlyAttendanceSummary[] = [
  getMemberSummaryEntry("member-arda", 3, 450),
  getMemberSummaryEntry("member-ece", 3, 420),
  getMemberSummaryEntry("member-elif", 3, 460),
  getMemberSummaryEntry("member-kerem", 2, 310),
  getMemberSummaryEntry("member-lidya", 4, 600),
  getMemberSummaryEntry("member-zeynep", 3, 440),
].sort((a, b) => a.fullName.localeCompare(b.fullName, "tr-TR"));

const SEPTEMBER_2026_RANGE = getPeriodDateRange(2026, 9);

const SEPTEMBER_2026_REPORT: MonthlyAttendanceReport = {
  id: "report-2026-09",
  periodKey: "2026-09",
  periodLabel: "Eylül 2026",
  periodStartLabel: SEPTEMBER_2026_RANGE.periodStartLabel,
  periodEndLabel: SEPTEMBER_2026_RANGE.periodEndLabel,
  year: 2026,
  month: 9,
  totalMembers: TOTAL_REGISTERED_MEMBERS,
  participatingMemberCount: SEPTEMBER_2026_MEMBERS.length,
  totalCompletedSessions: SEPTEMBER_2026_MEMBERS.reduce(
    (sum, item) => sum + item.completedSessions,
    0
  ),
  totalCompletedDurationMinutes: SEPTEMBER_2026_MEMBERS.reduce(
    (sum, item) => sum + item.completedDurationMinutes,
    0
  ),
  activeSessionCount: 0,
  unresolvedSessionCount: 0,
  sessionSeries: [
    { id: "sep-1", label: "6 Eyl", completedCount: 4 },
    { id: "sep-2", label: "13 Eyl", completedCount: 5 },
    { id: "sep-3", label: "20 Eyl", completedCount: 4 },
    { id: "sep-4", label: "27 Eyl", completedCount: 5 },
  ],
  memberSummaries: SEPTEMBER_2026_MEMBERS,
  generatedAt: "1 Eki 2026",
  status: "ready",
  dataSource: "synthetic_historical_snapshot",
};

/**
 * Empty historical period (August 2026) to demonstrate empty-month state cleanly.
 */
const AUGUST_2026_RANGE = getPeriodDateRange(2026, 8);

const AUGUST_2026_REPORT: MonthlyAttendanceReport = {
  id: "report-2026-08",
  periodKey: "2026-08",
  periodLabel: "Ağustos 2026",
  periodStartLabel: AUGUST_2026_RANGE.periodStartLabel,
  periodEndLabel: AUGUST_2026_RANGE.periodEndLabel,
  year: 2026,
  month: 8,
  totalMembers: TOTAL_REGISTERED_MEMBERS,
  participatingMemberCount: 0,
  totalCompletedSessions: 0,
  totalCompletedDurationMinutes: 0,
  activeSessionCount: 0,
  unresolvedSessionCount: 0,
  sessionSeries: [],
  memberSummaries: [],
  generatedAt: null,
  status: "empty",
  dataSource: "synthetic_historical_snapshot",
};

export const MOCK_MONTHLY_REPORTS: MonthlyAttendanceReport[] = [
  DECEMBER_2026_REPORT,
  NOVEMBER_2026_REPORT,
  OCTOBER_2026_REPORT,
  SEPTEMBER_2026_REPORT,
  AUGUST_2026_REPORT,
];

export const DEFAULT_REPORT_PERIOD_KEY = "2026-11";

export function getMonthlyReportByPeriod(
  periodKey: string
): MonthlyAttendanceReport | undefined {
  return MOCK_MONTHLY_REPORTS.find((report) => report.periodKey === periodKey);
}

/**
 * Builds a frozen, self-contained historical archive entry from fixed snapshot rows.
 * Decoupled from ENRICHED_MOCK_ATTENDANCE_RECORDS so archived PDFs never mutate
 * when current attendance records change.
 */
function createImmutableArchivedReport(params: {
  id: string;
  documentId: string;
  periodKey: string;
  title: string;
  periodLabel: string;
  year: number;
  month: number;
  createdAtLabel: string;
  totalMembers: number;
  memberRows: readonly ReportPdfMemberRow[];
}): ArchivedMonthlyReport {
  const { periodStartLabel, periodEndLabel } = getPeriodDateRange(
    params.year,
    params.month
  );

  const frozenRows: readonly ReportPdfMemberRow[] = Object.freeze(
    [...params.memberRows]
      .sort((a, b) => a.fullName.localeCompare(b.fullName, "tr-TR"))
      .map((row) => Object.freeze({ ...row }))
  );

  const participatingMemberCount = frozenRows.filter(
    (row) => row.completedSessions > 0
  ).length;
  const totalCompletedSessions = frozenRows.reduce(
    (sum, row) => sum + row.completedSessions,
    0
  );
  const totalCompletedDurationMinutes = frozenRows.reduce(
    (sum, row) => sum + row.completedDurationMinutes,
    0
  );
  const unresolvedSessionCount = frozenRows.reduce(
    (sum, row) => sum + row.unresolvedSessions,
    0
  );

  const snapshot = Object.freeze({
    documentId: params.documentId,
    title: params.title,
    periodKey: params.periodKey,
    periodLabel: params.periodLabel,
    periodStartLabel,
    periodEndLabel,
    createdAtLabel: params.createdAtLabel,
    totalMembers: params.totalMembers,
    participatingMemberCount,
    totalCompletedSessions,
    totalCompletedDurationMinutes,
    activeSessionCount: 0,
    unresolvedSessionCount,
    memberRows: frozenRows,
    documentOrigin: "archived_snapshot" as const,
  });

  return Object.freeze({
    id: params.id,
    periodKey: params.periodKey,
    title: params.title,
    periodLabel: params.periodLabel,
    periodStartLabel,
    periodEndLabel,
    year: params.year,
    createdAtLabel: params.createdAtLabel,
    status: "archived" as const,
    participatingMemberCount,
    totalMembers: params.totalMembers,
    totalCompletedSessions,
    totalCompletedDurationMinutes,
    unresolvedSessionCount,
    snapshot,
  });
}

/**
 * Self-contained immutable historical snapshot rows for November 2026.
 * Totals: 13 completed sessions, 1932 dk (32 sa 12 dk), 13/24 participating, 3 unresolved.
 */
const ARCHIVED_NOVEMBER_2026_ROWS: readonly ReportPdfMemberRow[] = [
  { memberId: "member-arda", fullName: "Arda K.", completedSessions: 1, completedDurationMinutes: 160, unresolvedSessions: 0 },
  { memberId: "member-ayse", fullName: "Ayşe M.", completedSessions: 1, completedDurationMinutes: 195, unresolvedSessions: 0 },
  { memberId: "member-defne", fullName: "Defne R.", completedSessions: 1, completedDurationMinutes: 130, unresolvedSessions: 0 },
  { memberId: "member-ece", fullName: "Ece Y.", completedSessions: 1, completedDurationMinutes: 137, unresolvedSessions: 0 },
  { memberId: "member-elif", fullName: "Elif N.", completedSessions: 1, completedDurationMinutes: 135, unresolvedSessions: 0 },
  { memberId: "member-emre", fullName: "Emre C.", completedSessions: 0, completedDurationMinutes: 0, unresolvedSessions: 1 },
  { memberId: "member-kaan", fullName: "Kaan U.", completedSessions: 0, completedDurationMinutes: 0, unresolvedSessions: 1 },
  { memberId: "member-kerem", fullName: "Kerem B.", completedSessions: 1, completedDurationMinutes: 125, unresolvedSessions: 0 },
  { memberId: "member-lidya", fullName: "Lidya Su", completedSessions: 1, completedDurationMinutes: 165, unresolvedSessions: 0 },
  { memberId: "member-melis", fullName: "Melis V.", completedSessions: 1, completedDurationMinutes: 150, unresolvedSessions: 0 },
  { memberId: "member-mert", fullName: "Mert D.", completedSessions: 1, completedDurationMinutes: 165, unresolvedSessions: 0 },
  { memberId: "member-onur", fullName: "Onur G.", completedSessions: 0, completedDurationMinutes: 0, unresolvedSessions: 1 },
  { memberId: "member-selin", fullName: "Selin A.", completedSessions: 1, completedDurationMinutes: 165, unresolvedSessions: 0 },
  { memberId: "member-sude", fullName: "Sude H.", completedSessions: 1, completedDurationMinutes: 105, unresolvedSessions: 0 },
  { memberId: "member-yusuf", fullName: "Yusuf E.", completedSessions: 1, completedDurationMinutes: 150, unresolvedSessions: 0 },
  { memberId: "member-zeynep", fullName: "Zeynep T.", completedSessions: 1, completedDurationMinutes: 150, unresolvedSessions: 0 },
];

/**
 * Self-contained immutable historical snapshot rows for October 2026.
 * Totals: 32 completed sessions, 4830 dk (80 sa 30 dk), 8/24 participating, 0 unresolved.
 */
const ARCHIVED_OCTOBER_2026_ROWS: readonly ReportPdfMemberRow[] = [
  { memberId: "member-arda", fullName: "Arda K.", completedSessions: 4, completedDurationMinutes: 620, unresolvedSessions: 0 },
  { memberId: "member-ayse", fullName: "Ayşe M.", completedSessions: 5, completedDurationMinutes: 780, unresolvedSessions: 0 },
  { memberId: "member-burak", fullName: "Burak K.", completedSessions: 3, completedDurationMinutes: 450, unresolvedSessions: 0 },
  { memberId: "member-deniz", fullName: "Deniz S.", completedSessions: 4, completedDurationMinutes: 590, unresolvedSessions: 0 },
  { memberId: "member-ece", fullName: "Ece Y.", completedSessions: 4, completedDurationMinutes: 610, unresolvedSessions: 0 },
  { memberId: "member-lidya", fullName: "Lidya Su", completedSessions: 5, completedDurationMinutes: 740, unresolvedSessions: 0 },
  { memberId: "member-mert", fullName: "Mert D.", completedSessions: 3, completedDurationMinutes: 480, unresolvedSessions: 0 },
  { memberId: "member-selin", fullName: "Selin A.", completedSessions: 4, completedDurationMinutes: 560, unresolvedSessions: 0 },
];

/**
 * Self-contained immutable historical snapshot rows for September 2026.
 * Totals: 18 completed sessions, 2680 dk (44 sa 40 dk), 6/24 participating, 0 unresolved.
 */
const ARCHIVED_SEPTEMBER_2026_ROWS: readonly ReportPdfMemberRow[] = [
  { memberId: "member-arda", fullName: "Arda K.", completedSessions: 3, completedDurationMinutes: 450, unresolvedSessions: 0 },
  { memberId: "member-ece", fullName: "Ece Y.", completedSessions: 3, completedDurationMinutes: 420, unresolvedSessions: 0 },
  { memberId: "member-elif", fullName: "Elif N.", completedSessions: 3, completedDurationMinutes: 460, unresolvedSessions: 0 },
  { memberId: "member-kerem", fullName: "Kerem B.", completedSessions: 2, completedDurationMinutes: 310, unresolvedSessions: 0 },
  { memberId: "member-lidya", fullName: "Lidya Su", completedSessions: 4, completedDurationMinutes: 600, unresolvedSessions: 0 },
  { memberId: "member-zeynep", fullName: "Zeynep T.", completedSessions: 3, completedDurationMinutes: 440, unresolvedSessions: 0 },
];

/**
 * Immutable historical archive snapshots matching Screen #15:
 * Kasım 2026 Raporu, Ekim 2026 Raporu, Eylül 2026 Raporu.
 * Each entry holds its own frozen snapshot decoupled from live attendance data.
 */
export const MOCK_ARCHIVED_REPORTS: readonly ArchivedMonthlyReport[] = Object.freeze([
  createImmutableArchivedReport({
    id: "archive-2026-11",
    documentId: "YOK-202611-ARSIV-DEMO",
    periodKey: "2026-11",
    title: "Kasım 2026 Raporu",
    periodLabel: "Kasım 2026",
    year: 2026,
    month: 11,
    createdAtLabel: "1 Ara 2026",
    totalMembers: 24,
    memberRows: ARCHIVED_NOVEMBER_2026_ROWS,
  }),
  createImmutableArchivedReport({
    id: "archive-2026-10",
    documentId: "YOK-202610-ARSIV-DEMO",
    periodKey: "2026-10",
    title: "Ekim 2026 Raporu",
    periodLabel: "Ekim 2026",
    year: 2026,
    month: 10,
    createdAtLabel: "1 Kas 2026",
    totalMembers: 24,
    memberRows: ARCHIVED_OCTOBER_2026_ROWS,
  }),
  createImmutableArchivedReport({
    id: "archive-2026-09",
    documentId: "YOK-202609-ARSIV-DEMO",
    periodKey: "2026-09",
    title: "Eylül 2026 Raporu",
    periodLabel: "Eylül 2026",
    year: 2026,
    month: 9,
    createdAtLabel: "1 Eki 2026",
    totalMembers: 24,
    memberRows: ARCHIVED_SEPTEMBER_2026_ROWS,
  }),
]);
