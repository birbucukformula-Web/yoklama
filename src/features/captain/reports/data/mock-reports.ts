import { ENRICHED_MOCK_ATTENDANCE_RECORDS } from "@/src/features/captain/attendance/data/mock-attendance-records";
import { MOCK_CAPTAIN_MEMBERS } from "@/src/features/captain/members/data/mock-members";
import type {
  ArchivedMonthlyReport,
  CalendarMonthWeek,
  MemberMonthlyAttendanceSummary,
  MonthlyAttendanceReport,
  ReportPdfMemberRow,
} from "@/src/features/captain/reports/types/report";
import {
  buildMonthlyReportFromAttendance,
  getCalendarWeeksForMonth,
  getPeriodDateRange,
} from "@/src/features/captain/reports/utils/report-calculations";
import { REPORTING_TIMEZONE } from "@/src/features/organization/utils/access-scope";

const TOTAL_REGISTERED_MEMBERS = MOCK_CAPTAIN_MEMBERS.length;

function getDayMemberSummaryEntry(
  memberId: string,
  weeklyAttendanceDays: number[],
  unresolvedSessions = 0
): MemberMonthlyAttendanceSummary {
  const member =
    MOCK_CAPTAIN_MEMBERS.find((m) => m.id === memberId) ??
    MOCK_CAPTAIN_MEMBERS[0];

  const totalAttendanceDays = weeklyAttendanceDays.reduce(
    (sum, days) => sum + days,
    0
  );

  return {
    memberId: member.id,
    fullName: member.fullName,
    avatar: member.avatar,
    weeklyAttendanceDays,
    totalAttendanceDays,
    unresolvedSessions,
  };
}

/**
 * December 2026 (current in-progress month) derived directly from
 * ENRICHED_MOCK_ATTENDANCE_RECORDS using day-based Europe/Istanbul calculation.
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
 * November 2026 derived directly from ENRICHED_MOCK_ATTENDANCE_RECORDS:
 * - Spans 6 calendar weeks in Europe/Istanbul (H1: 1 Kas .. H6: 30 Kas, incl. partial weeks).
 * - Lidya Su has 2 completed sessions on 30 Kas -> counted as 1 day (H6: 1, Total: 1).
 * - Arda K. has midnight-crossing session (28 Kas 23:20 -> 29 Kas 01:10) provisionally on
 *   28 Kas (H5: 1) + 30 Kas (H6: 1) -> Total: 2 days across week boundary.
 * - 3 unresolved ("needs_review") sessions tracked separately, never inflating attendance days.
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
 * Synthetic day-based historical period for October 2026 (Ekim 2026) — 5 calendar weeks
 * (H1: 1–4 Eki partial, H2: 5–11 Eki, H3: 12–18 Eki, H4: 19–25 Eki, H5: 26–31 Eki partial).
 */
const OCTOBER_2026_WEEKS = getCalendarWeeksForMonth(2026, 10);
const OCTOBER_2026_MEMBERS: MemberMonthlyAttendanceSummary[] = [
  getDayMemberSummaryEntry("member-arda", [1, 1, 0, 1, 1]),
  getDayMemberSummaryEntry("member-ayse", [1, 1, 1, 1, 1]),
  getDayMemberSummaryEntry("member-burak", [0, 1, 1, 0, 1]),
  getDayMemberSummaryEntry("member-deniz", [1, 1, 0, 1, 1]),
  getDayMemberSummaryEntry("member-ece", [1, 0, 1, 1, 1]),
  getDayMemberSummaryEntry("member-lidya", [1, 1, 1, 1, 1]),
  getDayMemberSummaryEntry("member-mert", [0, 1, 1, 1, 0]),
  getDayMemberSummaryEntry("member-selin", [1, 1, 1, 0, 1]),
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
  timezoneLabel: REPORTING_TIMEZONE,
  totalMembers: TOTAL_REGISTERED_MEMBERS,
  participatingMemberCount: OCTOBER_2026_MEMBERS.length,
  totalAttendanceDays: OCTOBER_2026_MEMBERS.reduce(
    (sum, item) => sum + item.totalAttendanceDays,
    0
  ),
  activeWorkshopDayCount: 5,
  activeSessionCount: 0,
  unresolvedSessionCount: 0,
  hasMidnightCrossingSession: false,
  calendarWeeks: OCTOBER_2026_WEEKS,
  dailySeries: [
    { id: "oct-1", label: "4 Eki", attendingMemberCount: 6 },
    { id: "oct-2", label: "11 Eki", attendingMemberCount: 7 },
    { id: "oct-3", label: "18 Eki", attendingMemberCount: 6 },
    { id: "oct-4", label: "25 Eki", attendingMemberCount: 6 },
    { id: "oct-5", label: "29 Eki", attendingMemberCount: 7 },
  ],
  memberSummaries: OCTOBER_2026_MEMBERS,
  generatedAt: "1 Kas 2026",
  status: "ready",
  dataSource: "synthetic_historical_snapshot",
};

/**
 * Synthetic day-based historical period for September 2026 (Eylül 2026) — 5 calendar weeks.
 */
const SEPTEMBER_2026_WEEKS = getCalendarWeeksForMonth(2026, 9);
const SEPTEMBER_2026_MEMBERS: MemberMonthlyAttendanceSummary[] = [
  getDayMemberSummaryEntry("member-arda", [1, 1, 0, 1, 0]),
  getDayMemberSummaryEntry("member-ece", [0, 1, 1, 1, 0]),
  getDayMemberSummaryEntry("member-elif", [1, 0, 1, 0, 1]),
  getDayMemberSummaryEntry("member-kerem", [0, 1, 0, 1, 0]),
  getDayMemberSummaryEntry("member-lidya", [1, 1, 1, 1, 0]),
  getDayMemberSummaryEntry("member-zeynep", [1, 0, 1, 1, 0]),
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
  timezoneLabel: REPORTING_TIMEZONE,
  totalMembers: TOTAL_REGISTERED_MEMBERS,
  participatingMemberCount: SEPTEMBER_2026_MEMBERS.length,
  totalAttendanceDays: SEPTEMBER_2026_MEMBERS.reduce(
    (sum, item) => sum + item.totalAttendanceDays,
    0
  ),
  activeWorkshopDayCount: 5,
  activeSessionCount: 0,
  unresolvedSessionCount: 0,
  hasMidnightCrossingSession: false,
  calendarWeeks: SEPTEMBER_2026_WEEKS,
  dailySeries: [
    { id: "sep-1", label: "6 Eyl", attendingMemberCount: 4 },
    { id: "sep-2", label: "13 Eyl", attendingMemberCount: 4 },
    { id: "sep-3", label: "20 Eyl", attendingMemberCount: 4 },
    { id: "sep-4", label: "27 Eyl", attendingMemberCount: 5 },
    { id: "sep-5", label: "30 Eyl", attendingMemberCount: 1 },
  ],
  memberSummaries: SEPTEMBER_2026_MEMBERS,
  generatedAt: "1 Eki 2026",
  status: "ready",
  dataSource: "synthetic_historical_snapshot",
};

/**
 * Empty historical period (August 2026) to demonstrate empty-month state cleanly.
 */
const AUGUST_2026_WEEKS = getCalendarWeeksForMonth(2026, 8);
const AUGUST_2026_RANGE = getPeriodDateRange(2026, 8);

const AUGUST_2026_REPORT: MonthlyAttendanceReport = {
  id: "report-2026-08",
  periodKey: "2026-08",
  periodLabel: "Ağustos 2026",
  periodStartLabel: AUGUST_2026_RANGE.periodStartLabel,
  periodEndLabel: AUGUST_2026_RANGE.periodEndLabel,
  year: 2026,
  month: 8,
  timezoneLabel: REPORTING_TIMEZONE,
  totalMembers: TOTAL_REGISTERED_MEMBERS,
  participatingMemberCount: 0,
  totalAttendanceDays: 0,
  activeWorkshopDayCount: 0,
  activeSessionCount: 0,
  unresolvedSessionCount: 0,
  hasMidnightCrossingSession: false,
  calendarWeeks: AUGUST_2026_WEEKS,
  dailySeries: [],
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
 * Builds a frozen, self-contained day-based historical archive entry from fixed snapshot rows.
 * Decoupled from ENRICHED_MOCK_ATTENDANCE_RECORDS so archived PDFs never mutate
 * when current attendance records change.
 */
function createImmutableDayBasedArchivedReport(params: {
  id: string;
  documentId: string;
  periodKey: string;
  title: string;
  periodLabel: string;
  year: number;
  month: number;
  createdAtLabel: string;
  scopeType: "team" | "department";
  departmentId: string | null;
  scopeLabel: string;
  totalMembers: number;
  activeWorkshopDayCount: number;
  calendarWeeks: readonly CalendarMonthWeek[];
  memberRows: readonly ReportPdfMemberRow[];
}): ArchivedMonthlyReport {
  const { periodStartLabel, periodEndLabel } = getPeriodDateRange(
    params.year,
    params.month
  );

  const frozenWeeks: readonly CalendarMonthWeek[] = Object.freeze(
    params.calendarWeeks.map((week) => Object.freeze({ ...week }))
  );

  const frozenRows: readonly ReportPdfMemberRow[] = Object.freeze(
    [...params.memberRows]
      .sort((a, b) => a.fullName.localeCompare(b.fullName, "tr-TR"))
      .map((row) =>
        Object.freeze({
          ...row,
          weeklyAttendanceDays: Object.freeze([...row.weeklyAttendanceDays]),
        })
      )
  );

  const participatingMemberCount = frozenRows.filter(
    (row) => row.totalAttendanceDays > 0
  ).length;
  const totalAttendanceDays = frozenRows.reduce(
    (sum, row) => sum + row.totalAttendanceDays,
    0
  );
  const unresolvedSessionCount = frozenRows.reduce(
    (sum, row) => sum + row.unresolvedSessions,
    0
  );

  const snapshot = Object.freeze({
    documentId: params.documentId,
    title: params.title,
    scopeLabel: params.scopeLabel,
    timezoneLabel: REPORTING_TIMEZONE,
    periodKey: params.periodKey,
    periodLabel: params.periodLabel,
    periodStartLabel,
    periodEndLabel,
    createdAtLabel: params.createdAtLabel,
    totalMembers: params.totalMembers,
    participatingMemberCount,
    totalAttendanceDays,
    activeWorkshopDayCount: params.activeWorkshopDayCount,
    activeSessionCount: 0,
    unresolvedSessionCount,
    calendarWeeks: frozenWeeks,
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
    reportingFormat: "day_based_v2" as const,
    isLegacyRestricted: false,
    scopeType: params.scopeType,
    departmentId: params.departmentId,
    scopeLabel: params.scopeLabel,
    participatingMemberCount,
    totalMembers: params.totalMembers,
    totalAttendanceDays,
    activeWorkshopDayCount: params.activeWorkshopDayCount,
    unresolvedSessionCount,
    snapshot,
  });
}

const NOVEMBER_2026_WEEKS = getCalendarWeeksForMonth(2026, 11); // 6 calendar weeks (H1..H6)

/**
 * Immutable day-based snapshot rows for November 2026 (6 calendar weeks: H1..H6).
 * Totals: 14 distinct attendance days across 13/24 members, 4 active workshop days, 3 unresolved.
 * - Arda K.: H5=1 (28 Kas midnight-crossing session) + H6=1 (30 Kas) = 2 days.
 * - Lidya Su: H6=1 (2 sessions on 30 Kas deduplicated to 1 day).
 */
const ARCHIVED_NOVEMBER_2026_DAY_ROWS: readonly ReportPdfMemberRow[] = [
  { memberId: "member-arda", fullName: "Arda K.", weeklyAttendanceDays: [0, 0, 0, 0, 1, 1], totalAttendanceDays: 2, unresolvedSessions: 0 },
  { memberId: "member-ayse", fullName: "Ayşe M.", weeklyAttendanceDays: [0, 0, 0, 0, 1, 0], totalAttendanceDays: 1, unresolvedSessions: 0 },
  { memberId: "member-defne", fullName: "Defne R.", weeklyAttendanceDays: [0, 0, 0, 0, 1, 0], totalAttendanceDays: 1, unresolvedSessions: 0 },
  { memberId: "member-ece", fullName: "Ece Y.", weeklyAttendanceDays: [0, 0, 0, 0, 0, 1], totalAttendanceDays: 1, unresolvedSessions: 0 },
  { memberId: "member-elif", fullName: "Elif N.", weeklyAttendanceDays: [0, 0, 0, 0, 0, 1], totalAttendanceDays: 1, unresolvedSessions: 0 },
  { memberId: "member-emre", fullName: "Emre C.", weeklyAttendanceDays: [0, 0, 0, 0, 0, 0], totalAttendanceDays: 0, unresolvedSessions: 1 },
  { memberId: "member-kaan", fullName: "Kaan U.", weeklyAttendanceDays: [0, 0, 0, 0, 0, 0], totalAttendanceDays: 0, unresolvedSessions: 1 },
  { memberId: "member-kerem", fullName: "Kerem B.", weeklyAttendanceDays: [0, 0, 0, 0, 1, 0], totalAttendanceDays: 1, unresolvedSessions: 0 },
  { memberId: "member-lidya", fullName: "Lidya Su", weeklyAttendanceDays: [0, 0, 0, 0, 0, 1], totalAttendanceDays: 1, unresolvedSessions: 0 },
  { memberId: "member-melis", fullName: "Melis V.", weeklyAttendanceDays: [0, 0, 0, 0, 1, 0], totalAttendanceDays: 1, unresolvedSessions: 0 },
  { memberId: "member-mert", fullName: "Mert D.", weeklyAttendanceDays: [0, 0, 0, 0, 1, 0], totalAttendanceDays: 1, unresolvedSessions: 0 },
  { memberId: "member-onur", fullName: "Onur G.", weeklyAttendanceDays: [0, 0, 0, 0, 0, 0], totalAttendanceDays: 0, unresolvedSessions: 1 },
  { memberId: "member-selin", fullName: "Selin A.", weeklyAttendanceDays: [0, 0, 0, 0, 1, 0], totalAttendanceDays: 1, unresolvedSessions: 0 },
  { memberId: "member-sude", fullName: "Sude H.", weeklyAttendanceDays: [0, 0, 0, 0, 1, 0], totalAttendanceDays: 1, unresolvedSessions: 0 },
  { memberId: "member-yusuf", fullName: "Yusuf E.", weeklyAttendanceDays: [0, 0, 0, 0, 1, 0], totalAttendanceDays: 1, unresolvedSessions: 0 },
  { memberId: "member-zeynep", fullName: "Zeynep T.", weeklyAttendanceDays: [0, 0, 0, 0, 1, 0], totalAttendanceDays: 1, unresolvedSessions: 0 },
];

/**
 * Immutable day-based snapshot rows for Yazılım Departmanı — November 2026.
 * Strictly excludes other departments and Team Captain.
 */
const ARCHIVED_NOVEMBER_2026_YAZILIM_DAY_ROWS: readonly ReportPdfMemberRow[] = [
  { memberId: "member-arda", fullName: "Arda K.", weeklyAttendanceDays: [0, 0, 0, 0, 1, 1], totalAttendanceDays: 2, unresolvedSessions: 0 },
  { memberId: "member-ece", fullName: "Ece Y.", weeklyAttendanceDays: [0, 0, 0, 0, 0, 1], totalAttendanceDays: 1, unresolvedSessions: 0 },
  { memberId: "member-elif", fullName: "Elif N.", weeklyAttendanceDays: [0, 0, 0, 0, 0, 1], totalAttendanceDays: 1, unresolvedSessions: 0 },
  { memberId: "member-emre", fullName: "Emre C.", weeklyAttendanceDays: [0, 0, 0, 0, 0, 0], totalAttendanceDays: 0, unresolvedSessions: 1 },
  { memberId: "member-kaan", fullName: "Kaan U.", weeklyAttendanceDays: [0, 0, 0, 0, 0, 0], totalAttendanceDays: 0, unresolvedSessions: 1 },
  { memberId: "member-kerem", fullName: "Kerem B.", weeklyAttendanceDays: [0, 0, 0, 0, 1, 0], totalAttendanceDays: 1, unresolvedSessions: 0 },
  { memberId: "member-lidya", fullName: "Lidya Su", weeklyAttendanceDays: [0, 0, 0, 0, 0, 1], totalAttendanceDays: 1, unresolvedSessions: 0 },
  { memberId: "member-melis", fullName: "Melis V.", weeklyAttendanceDays: [0, 0, 0, 0, 1, 0], totalAttendanceDays: 1, unresolvedSessions: 0 },
  { memberId: "member-mert", fullName: "Mert D.", weeklyAttendanceDays: [0, 0, 0, 0, 1, 0], totalAttendanceDays: 1, unresolvedSessions: 0 },
  { memberId: "member-selin", fullName: "Selin A.", weeklyAttendanceDays: [0, 0, 0, 0, 1, 0], totalAttendanceDays: 1, unresolvedSessions: 0 },
  { memberId: "member-sude", fullName: "Sude H.", weeklyAttendanceDays: [0, 0, 0, 0, 1, 0], totalAttendanceDays: 1, unresolvedSessions: 0 },
  { memberId: "member-zeynep", fullName: "Zeynep T.", weeklyAttendanceDays: [0, 0, 0, 0, 1, 0], totalAttendanceDays: 1, unresolvedSessions: 0 },
];

/**
 * Immutable day-based snapshot rows for October 2026 (5 calendar weeks: H1..H5).
 */
const ARCHIVED_OCTOBER_2026_DAY_ROWS: readonly ReportPdfMemberRow[] = [
  { memberId: "member-arda", fullName: "Arda K.", weeklyAttendanceDays: [1, 1, 0, 1, 1], totalAttendanceDays: 4, unresolvedSessions: 0 },
  { memberId: "member-ayse", fullName: "Ayşe M.", weeklyAttendanceDays: [1, 1, 1, 1, 1], totalAttendanceDays: 5, unresolvedSessions: 0 },
  { memberId: "member-burak", fullName: "Burak K.", weeklyAttendanceDays: [0, 1, 1, 0, 1], totalAttendanceDays: 3, unresolvedSessions: 0 },
  { memberId: "member-deniz", fullName: "Deniz S.", weeklyAttendanceDays: [1, 1, 0, 1, 1], totalAttendanceDays: 4, unresolvedSessions: 0 },
  { memberId: "member-ece", fullName: "Ece Y.", weeklyAttendanceDays: [1, 0, 1, 1, 1], totalAttendanceDays: 4, unresolvedSessions: 0 },
  { memberId: "member-lidya", fullName: "Lidya Su", weeklyAttendanceDays: [1, 1, 1, 1, 1], totalAttendanceDays: 5, unresolvedSessions: 0 },
  { memberId: "member-mert", fullName: "Mert D.", weeklyAttendanceDays: [0, 1, 1, 1, 0], totalAttendanceDays: 3, unresolvedSessions: 0 },
  { memberId: "member-selin", fullName: "Selin A.", weeklyAttendanceDays: [1, 1, 1, 0, 1], totalAttendanceDays: 4, unresolvedSessions: 0 },
];

const ARCHIVED_OCTOBER_2026_YAZILIM_DAY_ROWS: readonly ReportPdfMemberRow[] = [
  { memberId: "member-arda", fullName: "Arda K.", weeklyAttendanceDays: [1, 1, 0, 1, 1], totalAttendanceDays: 4, unresolvedSessions: 0 },
  { memberId: "member-ece", fullName: "Ece Y.", weeklyAttendanceDays: [1, 0, 1, 1, 1], totalAttendanceDays: 4, unresolvedSessions: 0 },
  { memberId: "member-lidya", fullName: "Lidya Su", weeklyAttendanceDays: [1, 1, 1, 1, 1], totalAttendanceDays: 5, unresolvedSessions: 0 },
  { memberId: "member-mert", fullName: "Mert D.", weeklyAttendanceDays: [0, 1, 1, 1, 0], totalAttendanceDays: 3, unresolvedSessions: 0 },
  { memberId: "member-selin", fullName: "Selin A.", weeklyAttendanceDays: [1, 1, 1, 0, 1], totalAttendanceDays: 4, unresolvedSessions: 0 },
];

/**
 * Unmodified legacy duration-based immutable archive record (September 2026).
 * Preserved untouched without silent rewriting; restricted from standard PDF viewing/download
 * under the day-based reporting privacy policy.
 */
const LEGACY_SEPTEMBER_2026_ARCHIVE: ArchivedMonthlyReport = Object.freeze({
  id: "archive-2026-09",
  periodKey: "2026-09",
  title: "Eylül 2026 Raporu (Eski Süre Bazlı Format)",
  periodLabel: "Eylül 2026",
  periodStartLabel: SEPTEMBER_2026_RANGE.periodStartLabel,
  periodEndLabel: SEPTEMBER_2026_RANGE.periodEndLabel,
  year: 2026,
  createdAtLabel: "1 Eki 2026",
  status: "archived" as const,
  reportingFormat: "legacy_duration_v1" as const,
  isLegacyRestricted: true,
  restrictionNote:
    "Bu geçmiş arşiv anlık görüntüsü eski süre bazlı formatta değiştirilmeden saklanır; gün bazlı raporlama gizlilik kararı gereği standart görüntüleme ve indirme kısıtlanmıştır.",
  scopeType: "team" as const,
  departmentId: null,
  scopeLabel: "Tüm Takım",
  participatingMemberCount: 6,
  totalMembers: 24,
  totalAttendanceDays: null,
  activeWorkshopDayCount: null,
  unresolvedSessionCount: 0,
  snapshot: null,
  legacySnapshotRef: Object.freeze({
    documentId: "YOK-202609-ARSIV-DEMO",
    periodKey: "2026-09",
    legacySchemaVersion: "legacy_duration_v1" as const,
    preservedNote:
      "Unmodified immutable legacy snapshot preserved without silent migration.",
  }),
});

/**
 * Immutable historical archive snapshots.
 * - Day-based snapshots ("day_based_v2") are viewable & downloadable as A4 PDFs within authorized scope.
 * - Full-team snapshots (scopeType: "team") are restricted strictly to team_captain.
 * - Department snapshots (scopeType: "department") are accessible to the responsible
 *   department_captain and team_captain only.
 * - Legacy duration-based snapshots ("legacy_duration_v1") are preserved untouched without silent
 *   modification and restricted from standard viewing/export.
 * - Unit captains have no monthly PDF archive access.
 */
export const MOCK_ARCHIVED_REPORTS: readonly ArchivedMonthlyReport[] = Object.freeze([
  createImmutableDayBasedArchivedReport({
    id: "archive-2026-11-day",
    documentId: "YOK-202611-GUN-ARSIV-DEMO",
    periodKey: "2026-11",
    title: "Kasım 2026 Gün Bazlı Raporu",
    periodLabel: "Kasım 2026",
    year: 2026,
    month: 11,
    createdAtLabel: "1 Ara 2026",
    scopeType: "team",
    departmentId: null,
    scopeLabel: "Tüm Takım",
    totalMembers: 24,
    activeWorkshopDayCount: 4,
    calendarWeeks: NOVEMBER_2026_WEEKS,
    memberRows: ARCHIVED_NOVEMBER_2026_DAY_ROWS,
  }),
  createImmutableDayBasedArchivedReport({
    id: "archive-2026-11-day-dept-yazilim",
    documentId: "YOK-202611-GUN-YAZILIM-DEMO",
    periodKey: "2026-11",
    title: "Kasım 2026 Gün Bazlı Raporu — Yazılım Departmanı",
    periodLabel: "Kasım 2026",
    year: 2026,
    month: 11,
    createdAtLabel: "1 Ara 2026",
    scopeType: "department",
    departmentId: "dept-yazilim",
    scopeLabel: "Yazılım Departmanı",
    totalMembers: 14,
    activeWorkshopDayCount: 4,
    calendarWeeks: NOVEMBER_2026_WEEKS,
    memberRows: ARCHIVED_NOVEMBER_2026_YAZILIM_DAY_ROWS,
  }),
  createImmutableDayBasedArchivedReport({
    id: "archive-2026-10-day",
    documentId: "YOK-202610-GUN-ARSIV-DEMO",
    periodKey: "2026-10",
    title: "Ekim 2026 Gün Bazlı Raporu",
    periodLabel: "Ekim 2026",
    year: 2026,
    month: 10,
    createdAtLabel: "1 Kas 2026",
    scopeType: "team",
    departmentId: null,
    scopeLabel: "Tüm Takım",
    totalMembers: 24,
    activeWorkshopDayCount: 5,
    calendarWeeks: OCTOBER_2026_WEEKS,
    memberRows: ARCHIVED_OCTOBER_2026_DAY_ROWS,
  }),
  createImmutableDayBasedArchivedReport({
    id: "archive-2026-10-day-dept-yazilim",
    documentId: "YOK-202610-GUN-YAZILIM-DEMO",
    periodKey: "2026-10",
    title: "Ekim 2026 Gün Bazlı Raporu — Yazılım Departmanı",
    periodLabel: "Ekim 2026",
    year: 2026,
    month: 10,
    createdAtLabel: "1 Kas 2026",
    scopeType: "department",
    departmentId: "dept-yazilim",
    scopeLabel: "Yazılım Departmanı",
    totalMembers: 14,
    activeWorkshopDayCount: 5,
    calendarWeeks: OCTOBER_2026_WEEKS,
    memberRows: ARCHIVED_OCTOBER_2026_YAZILIM_DAY_ROWS,
  }),
  LEGACY_SEPTEMBER_2026_ARCHIVE,
]);
