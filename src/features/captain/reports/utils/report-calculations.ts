import type { EnrichedAttendanceRecord } from "@/src/features/captain/attendance/types/attendance-record";
import type {
  CalendarMonthWeek,
  MemberMonthlyAttendanceSummary,
  MonthlyAttendanceReport,
  MonthlyDailyChartBar,
  ReportPdfDocumentData,
  WeeklyAttendanceReport,
  WeeklyDayAttendanceStatus,
  WeeklyReportDayColumn,
  WeeklyReportMemberSummary,
} from "@/src/features/captain/reports/types/report";
import { getMemberAssignment } from "@/src/features/organization/data/mock-organization";
import {
  DEPARTMENT_WEEKLY_ATTENDANCE_WINDOW_WEEKS,
  PROVISIONAL_MIN_ATTENDANCE_DAY_MINUTES,
  REPORTING_TIMEZONE,
  type MemberAssignmentLookup,
} from "@/src/features/organization/utils/access-scope";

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

const TURKISH_WEEKDAYS_MON_FIRST = [
  "Pzt",
  "Sal",
  "Çar",
  "Per",
  "Cum",
  "Cmt",
  "Paz",
] as const;

const ISTANBUL_DATE_FORMATTER = new Intl.DateTimeFormat("en-CA", {
  timeZone: REPORTING_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/**
 * Converts an ISO timestamp into a YYYY-MM-DD calendar date key in Europe/Istanbul.
 */
export function getIstanbulDateKey(isoTimestamp: string): string {
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) {
    return isoTimestamp.slice(0, 10);
  }
  return ISTANBUL_DATE_FORMATTER.format(parsed);
}

/**
 * Detects whether a completed session crosses midnight in Europe/Istanbul.
 */
export function doesSessionCrossMidnightInIstanbul(
  checkInAt: string,
  checkOutAt: string | null
): boolean {
  if (!checkOutAt) {
    return false;
  }
  return getIstanbulDateKey(checkInAt) !== getIstanbulDateKey(checkOutAt);
}

/**
 * Provisional reporting attribution date for an attendance record in Europe/Istanbul.
 * Sessions crossing midnight are provisionally attributed to their check-in calendar day
 * so a single late-night session never inflates into two attendance days.
 */
export function getReportingDateKey(
  record: Pick<EnrichedAttendanceRecord, "checkInAt">
): string {
  return getIstanbulDateKey(record.checkInAt);
}

/**
 * Evaluates whether a session provisionally counts toward an attendance day.
 * - Active and unresolved ("needs_review") sessions NEVER qualify.
 * - Minimum duration is explicitly configurable and currently undecided (`null`):
 *   when `null`, any completed session with non-negative duration provisionally qualifies.
 */
export function qualifiesForProvisionalAttendanceDay(
  record: Pick<
    EnrichedAttendanceRecord,
    "status" | "checkOutAt" | "durationMinutes"
  >,
  minDurationMinutes: number | null = PROVISIONAL_MIN_ATTENDANCE_DAY_MINUTES
): boolean {
  if (
    record.status !== "completed" ||
    record.checkOutAt === null ||
    record.durationMinutes === null
  ) {
    return false;
  }

  if (minDurationMinutes !== null) {
    return record.durationMinutes >= minDurationMinutes;
  }

  return record.durationMinutes >= 0;
}

function padTwo(value: number): string {
  return String(value).padStart(2, "0");
}

function formatDateKey(year: number, month: number, day: number): string {
  return `${year}-${padTwo(month)}-${padTwo(day)}`;
}

function parseDateKeyToUtcNoon(dateKey: string): Date {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1, 12, 0, 0));
}

function addDaysToDateKey(dateKey: string, deltaDays: number): string {
  const dt = parseDateKeyToUtcNoon(dateKey);
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return formatDateKey(
    dt.getUTCFullYear(),
    dt.getUTCMonth() + 1,
    dt.getUTCDate()
  );
}

/**
 * Returns short Turkish date label from a YYYY-MM-DD key (e.g. "30 Kas").
 */
export function formatDateKeyShortLabel(dateKey: string): string {
  const [, monthPart, dayPart] = dateKey.split("-");
  const monthIdx = Number(monthPart) - 1;
  const dayNum = Number(dayPart);
  const shortMonth = TURKISH_MONTHS_SHORT[monthIdx] ?? monthPart;
  return `${dayNum} ${shortMonth}`;
}

/**
 * Computes exact Turkish start and end date labels for a calendar month
 * (e.g. year=2026, month=11 -> "1 Kas 2026", "30 Kas 2026").
 */
export function getPeriodDateRange(
  year: number,
  month: number
): { periodStartLabel: string; periodEndLabel: string } {
  const shortMonth = TURKISH_MONTHS_SHORT[month - 1] ?? String(month);
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();

  return {
    periodStartLabel: `1 ${shortMonth} ${year}`,
    periodEndLabel: `${lastDay} ${shortMonth} ${year}`,
  };
}

/**
 * Computes Monday–Sunday calendar weeks clipped strictly to the selected month.
 * Properly handles partial first/last weeks and months spanning 4, 5, or 6 weeks
 * (e.g., November 2026 spans 6 weeks: H1=1 Kas, H2=2–8 Kas, ..., H6=30 Kas).
 */
export function getCalendarWeeksForMonth(
  year: number,
  month: number
): CalendarMonthWeek[] {
  const shortMonth = TURKISH_MONTHS_SHORT[month - 1] ?? String(month);
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();

  const weeks: CalendarMonthWeek[] = [];
  let cursorDay = 1;
  let weekIndex = 1;

  while (cursorDay <= lastDay) {
    const startUtc = new Date(Date.UTC(year, month - 1, cursorDay, 12, 0, 0));
    // Monday = 0, ..., Sunday = 6
    const weekdayMonFirst = (startUtc.getUTCDay() + 6) % 7;
    const daysUntilSunday = 6 - weekdayMonFirst;
    const endDay = Math.min(lastDay, cursorDay + daysUntilSunday);

    const startDateKey = formatDateKey(year, month, cursorDay);
    const endDateKey = formatDateKey(year, month, endDay);
    const isPartial = endDay - cursorDay + 1 < 7;
    const rangeLabel =
      cursorDay === endDay
        ? `${cursorDay} ${shortMonth}`
        : `${cursorDay}–${endDay} ${shortMonth}`;

    weeks.push({
      weekIndex,
      shortLabel: `H${weekIndex}`,
      rangeLabel,
      startDateKey,
      endDateKey,
      isPartial,
    });

    cursorDay = endDay + 1;
    weekIndex += 1;
  }

  return weeks;
}

/**
 * Formats a Date instance in short Turkish notation using Europe/Istanbul.
 */
export function formatTurkishShortDate(date: Date): string {
  const dateKey = getIstanbulDateKey(date.toISOString());
  const [yearPart, monthPart, dayPart] = dateKey.split("-");
  const shortMonth = TURKISH_MONTHS_SHORT[Number(monthPart) - 1] ?? monthPart;
  return `${Number(dayPart)} ${shortMonth} ${yearPart}`;
}

/**
 * Builds the 7 Monday–Sunday day columns for a rolling reporting week.
 */
export function buildWeekDayColumns(
  startDateKey: string
): WeeklyReportDayColumn[] {
  return TURKISH_WEEKDAYS_MON_FIRST.map((shortWeekday, offset) => {
    const dateKey = addDaysToDateKey(startDateKey, offset);
    const dayNumber = String(Number(dateKey.slice(8, 10)));
    return {
      dateKey,
      shortWeekday,
      dayNumber,
      fullLabel: `${formatDateKeyShortLabel(dateKey)} ${shortWeekday}`,
    };
  });
}

/**
 * Builds a pure, framework-agnostic day-based PDF document payload from a monthly report.
 * Excludes all individual durations, session counts, coin balances, and rankings.
 */
export function buildPdfPayloadFromMonthlyReport(
  report: MonthlyAttendanceReport,
  createdAtLabel?: string,
  scopeLabel = "Tüm Takım"
): ReportPdfDocumentData {
  const sortedRows = [...report.memberSummaries]
    .sort((a, b) => a.fullName.localeCompare(b.fullName, "tr-TR"))
    .map((summary) => ({
      memberId: summary.memberId,
      fullName: summary.fullName,
      weeklyAttendanceDays: [...summary.weeklyAttendanceDays],
      totalAttendanceDays: summary.totalAttendanceDays,
      unresolvedSessions: summary.unresolvedSessions,
    }));

  return {
    documentId: `YOK-${report.periodKey.replace("-", "")}-GUN-DEMO`,
    title: `${report.periodLabel} Gün Bazlı Raporu`,
    scopeLabel,
    timezoneLabel: report.timezoneLabel,
    periodKey: report.periodKey,
    periodLabel: report.periodLabel,
    periodStartLabel: report.periodStartLabel,
    periodEndLabel: report.periodEndLabel,
    createdAtLabel:
      createdAtLabel ?? report.generatedAt ?? formatTurkishShortDate(new Date()),
    totalMembers: report.totalMembers,
    participatingMemberCount: report.participatingMemberCount,
    totalAttendanceDays: report.totalAttendanceDays,
    activeWorkshopDayCount: report.activeWorkshopDayCount,
    activeSessionCount: report.activeSessionCount,
    unresolvedSessionCount: report.unresolvedSessionCount,
    calendarWeeks: report.calendarWeeks,
    memberRows: sortedRows,
    documentOrigin: "temporary_preview",
  };
}

export interface RollingWeekWindow {
  readonly weekKey: string;
  readonly weekLabel: string;
  readonly startDateKey: string;
  readonly endDateKey: string;
}

/**
 * Rolling 4-week Monday–Sunday windows (current week + previous 3 weeks) anchored
 * to demo current date (2 Ara 2026) in Europe/Istanbul.
 */
export const ROLLING_WEEK_WINDOWS: readonly RollingWeekWindow[] = Object.freeze(
  [
    {
      weekKey: "2026-W49",
      weekLabel: "30 Kas – 6 Ara 2026",
      startDateKey: "2026-11-30",
      endDateKey: "2026-12-06",
    },
    {
      weekKey: "2026-W48",
      weekLabel: "23 – 29 Kas 2026",
      startDateKey: "2026-11-23",
      endDateKey: "2026-11-29",
    },
    {
      weekKey: "2026-W47",
      weekLabel: "16 – 22 Kas 2026",
      startDateKey: "2026-11-16",
      endDateKey: "2026-11-22",
    },
    {
      weekKey: "2026-W46",
      weekLabel: "9 – 15 Kas 2026",
      startDateKey: "2026-11-09",
      endDateKey: "2026-11-15",
    },
  ].slice(0, DEPARTMENT_WEEKLY_ATTENDANCE_WINDOW_WEEKS)
);

/**
 * Builds a privacy-preserving day-based weekly attendance summary.
 * - Deduplicates records by session ID and collapses multiple sessions on the same
 *   Europe/Istanbul calendar day into a single attended day indicator.
 * - Attributes midnight-crossing sessions provisionally to their check-in calendar day.
 * - Excludes active and unresolved sessions from completed attendance days.
 * - Never exposes individual durations or timestamps.
 */
export function buildWeeklyReportFromAttendance(params: {
  window: RollingWeekWindow;
  scopeLabel: string;
  totalMembers: number;
  authorizedRecords: readonly EnrichedAttendanceRecord[];
  minDurationMinutes?: number | null;
  lookupAssignment?: MemberAssignmentLookup;
}): WeeklyAttendanceReport {
  const minMinutes =
    params.minDurationMinutes !== undefined
      ? params.minDurationMinutes
      : PROVISIONAL_MIN_ATTENDANCE_DAY_MINUTES;

  const weekDays = buildWeekDayColumns(params.window.startDateKey);
  const seenSessionIds = new Set<string>();
  const weekRecords: Array<{
    record: EnrichedAttendanceRecord;
    reportingDateKey: string;
  }> = [];

  for (const record of params.authorizedRecords) {
    if (seenSessionIds.has(record.id)) {
      continue;
    }
    const reportingDateKey = getReportingDateKey(record);
    if (
      reportingDateKey >= params.window.startDateKey &&
      reportingDateKey <= params.window.endDateKey
    ) {
      seenSessionIds.add(record.id);
      weekRecords.push({ record, reportingDateKey });
    }
  }

  const qualifyingEntries = weekRecords.filter(({ record }) =>
    qualifiesForProvisionalAttendanceDay(record, minMinutes)
  );
  const activeEntries = weekRecords.filter(
    ({ record }) => record.status === "active"
  );
  const unresolvedEntries = weekRecords.filter(
    ({ record }) => record.status === "needs_review"
  );

  const memberMap = new Map<
    string,
    {
      memberId: string;
      fullName: string;
      attendedDateKeys: Set<string>;
      unresolvedDateKeys: Set<string>;
      unresolvedSessions: number;
    }
  >();

  const activeWorkshopDays = new Set<string>();
  let hasMidnightCrossingSession = false;

  for (const { record, reportingDateKey } of qualifyingEntries) {
    activeWorkshopDays.add(reportingDateKey);
    if (
      doesSessionCrossMidnightInIstanbul(record.checkInAt, record.checkOutAt)
    ) {
      hasMidnightCrossingSession = true;
    }

    const existing = memberMap.get(record.memberId);
    if (existing) {
      existing.attendedDateKeys.add(reportingDateKey);
    } else {
      memberMap.set(record.memberId, {
        memberId: record.memberId,
        fullName: record.memberFullName,
        attendedDateKeys: new Set([reportingDateKey]),
        unresolvedDateKeys: new Set(),
        unresolvedSessions: 0,
      });
    }
  }

  for (const { record, reportingDateKey } of unresolvedEntries) {
    const existing = memberMap.get(record.memberId);
    if (existing) {
      existing.unresolvedDateKeys.add(reportingDateKey);
      existing.unresolvedSessions += 1;
    } else {
      memberMap.set(record.memberId, {
        memberId: record.memberId,
        fullName: record.memberFullName,
        attendedDateKeys: new Set(),
        unresolvedDateKeys: new Set([reportingDateKey]),
        unresolvedSessions: 1,
      });
    }
  }

  const memberSummaries: WeeklyReportMemberSummary[] = Array.from(
    memberMap.values()
  )
    .map((entry) => {
      const dayIndicators: WeeklyDayAttendanceStatus[] = weekDays.map((day) => {
        if (entry.attendedDateKeys.has(day.dateKey)) {
          return "attended";
        }
        if (entry.unresolvedDateKeys.has(day.dateKey)) {
          return "unresolved";
        }
        return "none";
      });

      return {
        memberId: entry.memberId,
        fullName: entry.fullName,
        dayIndicators,
        attendanceDayCount: entry.attendedDateKeys.size,
        unresolvedSessions: entry.unresolvedSessions,
      };
    })
    .sort((a, b) => a.fullName.localeCompare(b.fullName, "tr-TR"));

  const participatingMemberCount = memberSummaries.filter(
    (row) => row.attendanceDayCount > 0
  ).length;
  const totalAttendanceDays = memberSummaries.reduce(
    (sum, row) => sum + row.attendanceDayCount,
    0
  );
  const resolveAssignment = params.lookupAssignment ?? getMemberAssignment;
  const hasMultiUnitOverlap = memberSummaries.some(
    (row) => resolveAssignment(row.memberId).unitIds.length > 1
  );

  return {
    weekKey: params.window.weekKey,
    weekLabel: params.window.weekLabel,
    startDateKey: params.window.startDateKey,
    endDateKey: params.window.endDateKey,
    timezoneLabel: REPORTING_TIMEZONE,
    scopeLabel: params.scopeLabel,
    weekDays,
    totalMembers: params.totalMembers,
    participatingMemberCount,
    totalAttendanceDays,
    activeWorkshopDayCount: activeWorkshopDays.size,
    activeSessionCount: activeEntries.length,
    unresolvedSessionCount: unresolvedEntries.length,
    hasMultiUnitOverlap,
    hasMidnightCrossingSession,
    memberSummaries,
  };
}

/**
 * Formats duration minutes for internal/personal views where duration is explicitly permitted.
 * Never used in standard captain dashboards, charts, weekly reports, or monthly PDF reports.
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
 * Derives a day-based monthly attendance report strictly from enriched attendance records.
 * - Counts distinct Europe/Istanbul calendar days per member (never session counts or hours).
 * - Multiple sessions on the same day collapse into 1 attendance day.
 * - Multi-unit members are deduplicated by session ID and calendar date.
 * - Sessions crossing midnight are provisionally attributed to their check-in calendar day.
 * - Active and unresolved ("needs_review") sessions never count as completed attendance days.
 * - Groups attendance days into exact Monday–Sunday calendar weeks clipped to the month
 *   (supporting partial weeks and months spanning 4, 5, or 6 weeks).
 * - Member summaries are sorted alphabetically (never by attendance day count).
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
  records: readonly EnrichedAttendanceRecord[];
  minDurationMinutes?: number | null;
}): MonthlyAttendanceReport {
  const minMinutes =
    params.minDurationMinutes !== undefined
      ? params.minDurationMinutes
      : PROVISIONAL_MIN_ATTENDANCE_DAY_MINUTES;

  const calendarWeeks = getCalendarWeeksForMonth(params.year, params.month);
  const seenSessionIds = new Set<string>();
  const periodEntries: Array<{
    record: EnrichedAttendanceRecord;
    reportingDateKey: string;
  }> = [];

  for (const record of params.records) {
    if (seenSessionIds.has(record.id)) {
      continue;
    }
    const reportingDateKey = getReportingDateKey(record);
    if (!reportingDateKey.startsWith(params.periodKey)) {
      continue;
    }
    seenSessionIds.add(record.id);
    periodEntries.push({ record, reportingDateKey });
  }

  const qualifyingEntries = periodEntries.filter(({ record }) =>
    qualifiesForProvisionalAttendanceDay(record, minMinutes)
  );
  const activeEntries = periodEntries.filter(
    ({ record }) => record.status === "active"
  );
  const unresolvedEntries = periodEntries.filter(
    ({ record }) => record.status === "needs_review"
  );

  const memberMap = new Map<
    string,
    {
      memberId: string;
      fullName: string;
      avatar: EnrichedAttendanceRecord["memberAvatar"];
      attendedDateKeys: Set<string>;
      unresolvedSessions: number;
    }
  >();

  const membersByDateMap = new Map<string, Set<string>>();
  let hasMidnightCrossingSession = false;

  for (const { record, reportingDateKey } of qualifyingEntries) {
    if (
      doesSessionCrossMidnightInIstanbul(record.checkInAt, record.checkOutAt)
    ) {
      hasMidnightCrossingSession = true;
    }

    const dayMembers = membersByDateMap.get(reportingDateKey);
    if (dayMembers) {
      dayMembers.add(record.memberId);
    } else {
      membersByDateMap.set(reportingDateKey, new Set([record.memberId]));
    }

    const existing = memberMap.get(record.memberId);
    if (existing) {
      existing.attendedDateKeys.add(reportingDateKey);
    } else {
      memberMap.set(record.memberId, {
        memberId: record.memberId,
        fullName: record.memberFullName,
        avatar: record.memberAvatar,
        attendedDateKeys: new Set([reportingDateKey]),
        unresolvedSessions: 0,
      });
    }
  }

  for (const { record } of unresolvedEntries) {
    const existing = memberMap.get(record.memberId);
    if (existing) {
      existing.unresolvedSessions += 1;
    } else {
      memberMap.set(record.memberId, {
        memberId: record.memberId,
        fullName: record.memberFullName,
        avatar: record.memberAvatar,
        attendedDateKeys: new Set(),
        unresolvedSessions: 1,
      });
    }
  }

  const memberSummaries: MemberMonthlyAttendanceSummary[] = Array.from(
    memberMap.values()
  )
    .map((entry) => {
      const weeklyAttendanceDays = calendarWeeks.map((week) => {
        let count = 0;
        for (const dateKey of entry.attendedDateKeys) {
          if (dateKey >= week.startDateKey && dateKey <= week.endDateKey) {
            count += 1;
          }
        }
        return count;
      });

      return {
        memberId: entry.memberId,
        fullName: entry.fullName,
        avatar: entry.avatar,
        weeklyAttendanceDays,
        totalAttendanceDays: entry.attendedDateKeys.size,
        unresolvedSessions: entry.unresolvedSessions,
      };
    })
    .sort((a, b) => a.fullName.localeCompare(b.fullName, "tr-TR"));

  const participatingMemberCount = memberSummaries.filter(
    (row) => row.totalAttendanceDays > 0
  ).length;
  const totalAttendanceDays = memberSummaries.reduce(
    (sum, row) => sum + row.totalAttendanceDays,
    0
  );

  const dailySeries: MonthlyDailyChartBar[] = Array.from(
    membersByDateMap.entries()
  )
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([dateKey, memberIds]) => ({
      id: `bar-${dateKey}`,
      label: formatDateKeyShortLabel(dateKey),
      attendingMemberCount: memberIds.size,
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
    timezoneLabel: REPORTING_TIMEZONE,
    totalMembers: params.totalMembers,
    participatingMemberCount,
    totalAttendanceDays,
    activeWorkshopDayCount: membersByDateMap.size,
    activeSessionCount: activeEntries.length,
    unresolvedSessionCount: unresolvedEntries.length,
    hasMidnightCrossingSession,
    calendarWeeks,
    dailySeries,
    memberSummaries,
    generatedAt: params.generatedAt,
    status: periodEntries.length === 0 ? "empty" : params.status,
    dataSource: "derived_from_mock_attendance",
  };
}
