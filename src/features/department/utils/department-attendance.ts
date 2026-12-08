import type { AvatarConfiguration } from "@/src/features/avatar/types/avatar";
import type { EnrichedAttendanceRecord } from "@/src/features/captain/attendance/types/attendance-record";
import type { CaptainMemberRecord } from "@/src/features/captain/members/types/member";
import type { WeeklyReportDayColumn } from "@/src/features/captain/reports/types/report";
import {
  ROLLING_WEEK_WINDOWS,
  buildWeekDayColumns,
  getReportingDateKey,
  qualifiesForProvisionalAttendanceDay,
  type RollingWeekWindow,
} from "@/src/features/captain/reports/utils/report-calculations";
import type { AccessViewer } from "@/src/features/organization/types/organization";
import {
  REPORTING_TIMEZONE,
  canAccessDepartmentRoute,
  canViewDepartmentManageableMember,
} from "@/src/features/organization/utils/access-scope";
import { memberRecordToAssignment } from "@/src/features/organization/utils/roster-state-helpers";

/**
 * Anchored synthetic current calendar date in Europe/Istanbul matching
 * the demo dataset ("2 Ara 2026").
 */
export const DEMO_CURRENT_DATE_KEY = "2026-12-02";

export type DepartmentAttendanceDayState =
  | "attended"
  | "none"
  | "unfinished_or_future";

export interface DepartmentAttendanceRow {
  readonly memberId: string;
  readonly fullName: string;
  readonly avatar: AvatarConfiguration;
  readonly unitIds: readonly string[];
  /** 7 Monday–Sunday states aligned with DepartmentWeeklyAttendanceGrid.weekDays. */
  readonly dayStates: readonly DepartmentAttendanceDayState[];
  /** Distinct completed attendance days in the selected week (0..7). */
  readonly attendanceDayCount: number;
}

export interface DepartmentWeeklyAttendanceGrid {
  readonly weekIndex: number;
  readonly window: RollingWeekWindow;
  readonly weekDays: readonly WeeklyReportDayColumn[];
  readonly timezoneLabel: string;
  readonly rows: readonly DepartmentAttendanceRow[];
  readonly hasMultiUnitMember: boolean;
}

export const DEPARTMENT_WEEK_RELATIVE_LABELS: readonly string[] = [
  "Bu Hafta",
  "1 Hafta Önce",
  "2 Hafta Önce",
  "3 Hafta Önce",
];

/**
 * Clamps requested week index strictly to the approved 4-week window
 * (0 = current week, 1..3 = previous three weeks). Rejects earlier or future weeks.
 */
export function clampDepartmentWeekIndex(requestedIndex: number): number {
  if (!Number.isInteger(requestedIndex)) {
    return 0;
  }
  return Math.max(0, Math.min(ROLLING_WEEK_WINDOWS.length - 1, requestedIndex));
}

/**
 * Builds a privacy-stripped weekly day-based attendance grid exclusively for
 * authorized ordinary members of a department_captain's managed department.
 *
 * Privacy & calculation invariants:
 * - Authorization filtering runs BEFORE any row or total computation.
 * - Excludes peer captains, team captains, self, and other departments.
 * - Deduplicates multi-unit members (each member appears exactly once).
 * - Deduplicates multiple same-day completed sessions into 1 attendance day.
 * - Active and unresolved sessions never count as completed attendance.
 * - Overnight sessions use the existing provisional check-in day rule (Europe/Istanbul).
 * - Exposes zero timestamps, zero durations, and zero session counts.
 */
export function buildDepartmentWeeklyAttendanceGrid(params: {
  viewer: AccessViewer | null;
  manageableMembers: readonly CaptainMemberRecord[];
  attendanceRecords: readonly EnrichedAttendanceRecord[];
  weekIndex: number;
  todayDateKey?: string;
}): DepartmentWeeklyAttendanceGrid {
  const safeWeekIndex = clampDepartmentWeekIndex(params.weekIndex);
  const selectedWindow = ROLLING_WEEK_WINDOWS[safeWeekIndex];
  const weekDays = buildWeekDayColumns(selectedWindow.startDateKey);
  const todayDateKey = params.todayDateKey ?? DEMO_CURRENT_DATE_KEY;

  if (!canAccessDepartmentRoute(params.viewer)) {
    return {
      weekIndex: safeWeekIndex,
      window: selectedWindow,
      weekDays,
      timezoneLabel: REPORTING_TIMEZONE,
      rows: [],
      hasMultiUnitMember: false,
    };
  }

  // Strictly enforce authorization & deduplicate multi-unit members by memberId
  const authorizedMemberMap = new Map<string, CaptainMemberRecord>();
  for (const member of params.manageableMembers) {
    if (authorizedMemberMap.has(member.id)) continue;
    if (
      canViewDepartmentManageableMember(
        params.viewer,
        memberRecordToAssignment(member)
      )
    ) {
      authorizedMemberMap.set(member.id, member);
    }
  }

  // Collect distinct qualifying completed reporting dateKeys per authorized member
  const attendedDaysByMemberId = new Map<string, Set<string>>();
  const seenSessionIds = new Set<string>();

  for (const record of params.attendanceRecords) {
    if (seenSessionIds.has(record.id)) continue;
    if (!authorizedMemberMap.has(record.memberId)) continue;

    const reportingDateKey = getReportingDateKey(record);
    if (
      reportingDateKey < selectedWindow.startDateKey ||
      reportingDateKey > selectedWindow.endDateKey
    ) {
      continue;
    }

    seenSessionIds.add(record.id);

    if (!qualifiesForProvisionalAttendanceDay(record)) {
      continue;
    }

    const existingDays = attendedDaysByMemberId.get(record.memberId);
    if (existingDays) {
      existingDays.add(reportingDateKey);
    } else {
      attendedDaysByMemberId.set(record.memberId, new Set([reportingDateKey]));
    }
  }

  // Alphabetical ordering by member name (tr-TR) — never ranked by attendance
  const sortedMembers = Array.from(authorizedMemberMap.values()).sort((a, b) =>
    a.fullName.localeCompare(b.fullName, "tr-TR")
  );

  const rows: DepartmentAttendanceRow[] = sortedMembers.map((member) => {
    const attendedDays = attendedDaysByMemberId.get(member.id);
    const dayStates: DepartmentAttendanceDayState[] = weekDays.map((day) => {
      if (attendedDays?.has(day.dateKey)) {
        return "attended";
      }
      if (day.dateKey >= todayDateKey) {
        return "unfinished_or_future";
      }
      return "none";
    });

    return {
      memberId: member.id,
      fullName: member.fullName,
      avatar: member.avatar,
      unitIds: member.unitIds,
      dayStates,
      attendanceDayCount: attendedDays?.size ?? 0,
    };
  });

  const hasMultiUnitMember = sortedMembers.some(
    (member) => member.unitIds.length > 1
  );

  return {
    weekIndex: safeWeekIndex,
    window: selectedWindow,
    weekDays,
    timezoneLabel: REPORTING_TIMEZONE,
    rows,
    hasMultiUnitMember,
  };
}
