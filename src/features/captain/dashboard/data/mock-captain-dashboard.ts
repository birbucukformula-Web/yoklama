import {
  TODAY_ENRICHED_ATTENDANCE_RECORDS,
  formatAttendanceDuration,
} from "@/src/features/captain/attendance/data/mock-attendance-records";
import type {
  CaptainAttendanceBarPoint,
  CaptainAttendanceRecord,
  CaptainDashboardSummary,
  CaptainWeeklyQrSummary,
} from "@/src/features/captain/dashboard/types/captain-dashboard";
import { MOCK_CAPTAIN_MEMBERS } from "@/src/features/captain/members/data/mock-members";
import {
  INITIAL_WEEKLY_QR_SESSIONS,
  MOCK_ACTIVE_WEEKLY_QR,
} from "@/src/features/captain/qr/data/mock-qr";
import {
  MOCK_UPCOMING_WORKSHOPS,
  MOCK_WORKSHOP_SESSIONS,
} from "@/src/features/workshop/data/mock-workshop";

/**
 * Full list of today's captain-only synthetic attendance records, derived
 * directly from TODAY_ENRICHED_ATTENDANCE_RECORDS so Captain Dashboard,
 * Attendance Records, Member Management, and Live Workshop stay 100% consistent.
 */
export const MOCK_CAPTAIN_ATTENDANCE_RECORDS: CaptainAttendanceRecord[] =
  TODAY_ENRICHED_ATTENDANCE_RECORDS.map((record) => ({
    id: record.id,
    memberId: record.memberId,
    fullName: record.memberFullName,
    avatar: record.memberAvatar,
    attendanceDate: record.dateLabel,
    checkInTime: record.checkInTime,
    checkOutTime: record.checkOutTime,
    durationMinutes: record.durationMinutes,
    status: record.status === "active" ? "active" : "completed",
  }));

const ACTIVE_TODAY_COUNT = MOCK_CAPTAIN_ATTENDANCE_RECORDS.filter(
  (record) => record.status === "active"
).length;

const COMPLETED_TODAY_COUNT = MOCK_CAPTAIN_ATTENDANCE_RECORDS.filter(
  (record) => record.status === "completed"
).length;

export const MOCK_CAPTAIN_CURRENT_SESSION = MOCK_WORKSHOP_SESSIONS.active;

export const MOCK_CAPTAIN_DASHBOARD_SUMMARY: CaptainDashboardSummary = {
  totalMembers: MOCK_CAPTAIN_MEMBERS.length,
  activeMembers: ACTIVE_TODAY_COUNT,
  weeklyWorkshops: MOCK_UPCOMING_WORKSHOPS.length,
  todayTotalCheckIns: MOCK_CAPTAIN_ATTENDANCE_RECORDS.length,
  todayCompletedSessions: COMPLETED_TODAY_COUNT,
};

export const MOCK_CAPTAIN_WEEKLY_QR: CaptainWeeklyQrSummary = {
  weekRangeLabel: MOCK_ACTIVE_WEEKLY_QR.weekRangeLabel,
  activeQrCount: INITIAL_WEEKLY_QR_SESSIONS.filter((s) => s.qrEnabled).length,
  plannedSessionCount: INITIAL_WEEKLY_QR_SESSIONS.length,
  currentSessionTitle: MOCK_CAPTAIN_CURRENT_SESSION.title,
  currentSessionTimeRange: MOCK_CAPTAIN_CURRENT_SESSION.timeRange,
  workshopStatus: MOCK_CAPTAIN_CURRENT_SESSION.status,
};

/**
 * Team-level session attendance counts for the Screen #9 overview chart.
 * Latest bar ("2 Ara") matches todayTotalCheckIns (10).
 * Aggregate team totals only — no individual rankings or comparisons.
 */
export const MOCK_CAPTAIN_ATTENDANCE_SERIES: CaptainAttendanceBarPoint[] = [
  {
    id: "sess-1",
    label: "14 Kas",
    sessionTitle: "Planlama Oturumu",
    attendeeCount: 9,
  },
  {
    id: "sess-2",
    label: "18 Kas",
    sessionTitle: "Tasarım Çalışması",
    attendeeCount: 11,
  },
  {
    id: "sess-3",
    label: "21 Kas",
    sessionTitle: "Prototipleme Atölyesi",
    attendeeCount: 13,
  },
  {
    id: "sess-4",
    label: "25 Kas",
    sessionTitle: "Yazılım Geliştirme",
    attendeeCount: 12,
  },
  {
    id: "sess-5",
    label: "27 Kas",
    sessionTitle: "Donanım İncelemesi",
    attendeeCount: 15,
  },
  {
    id: "sess-6",
    label: "29 Kas",
    sessionTitle: "Ekip Senkronizasyonu",
    attendeeCount: 18,
  },
  {
    id: "sess-7",
    label: "30 Kas",
    sessionTitle: "Atölye Hazırlığı",
    attendeeCount: 14,
  },
  {
    id: "sess-8",
    label: "2 Ara",
    sessionTitle: MOCK_CAPTAIN_CURRENT_SESSION.title,
    attendeeCount: MOCK_CAPTAIN_DASHBOARD_SUMMARY.todayTotalCheckIns,
    isCurrent: true,
  },
];

export function formatSessionDuration(minutes: number | null): string {
  return formatAttendanceDuration(
    minutes,
    minutes === null ? "active" : "completed"
  );
}
