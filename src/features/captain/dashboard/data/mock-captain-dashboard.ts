import { AVATAR_BASE_ASSET } from "@/src/features/avatar/data/starter-items";
import type {
  CaptainAttendanceBarPoint,
  CaptainAttendanceRecord,
  CaptainDashboardSummary,
  CaptainWeeklyQrSummary,
} from "@/src/features/captain/dashboard/types/captain-dashboard";
import { MOCK_CAPTAIN_MEMBERS } from "@/src/features/captain/members/data/mock-members";
import {
  MOCK_ACTIVE_WORKSHOP_MEMBERS,
  MOCK_UPCOMING_WORKSHOPS,
  MOCK_WORKSHOP_SESSIONS,
} from "@/src/features/workshop/data/mock-workshop";

const TODAY_DATE_LABEL = "2 Ara 2026";
const ACTIVE_CHECKIN_TIMES = [
  "18:02",
  "18:05",
  "18:08",
  "18:11",
  "18:14",
  "18:17",
  "18:20",
  "18:24",
];

/**
 * Active attendance records derived directly from MOCK_ACTIVE_WORKSHOP_MEMBERS
 * so active member count and identities stay 100% consistent with /workshop.
 * Active sessions always have null checkOutTime and null durationMinutes.
 */
const ACTIVE_ATTENDANCE_RECORDS: CaptainAttendanceRecord[] =
  MOCK_ACTIVE_WORKSHOP_MEMBERS.map((member, index) => ({
    id: `att-active-${member.id}`,
    memberId: member.id,
    fullName: member.displayName,
    avatar: member.avatar,
    attendanceDate: TODAY_DATE_LABEL,
    checkInTime: ACTIVE_CHECKIN_TIMES[index] ?? "18:25",
    checkOutTime: null,
    durationMinutes: null,
    status: "active",
  }));

/**
 * Earlier completed synthetic sessions from today for registered members
 * who are NOT currently active in the workshop.
 */
const COMPLETED_TODAY_RECORDS: CaptainAttendanceRecord[] = [
  {
    id: "att-completed-deniz",
    memberId: "member-deniz",
    fullName: "Deniz S.",
    avatar: {
      baseId: AVATAR_BASE_ASSET.id,
      items: {
        hair: "hair-bob",
        top: "top-tshirt",
        bottom: "bottom-pants",
        accessory: "accessory-none",
      },
      colors: {
        hair: "#4A3222",
        top: "#3F3F46",
        bottom: "#1E3A5F",
        accessory: "#27272A",
      },
    },
    attendanceDate: TODAY_DATE_LABEL,
    checkInTime: "15:10",
    checkOutTime: "17:25",
    durationMinutes: 135,
    status: "completed",
  },
  {
    id: "att-completed-burak",
    memberId: "member-burak",
    fullName: "Burak K.",
    avatar: {
      baseId: AVATAR_BASE_ASSET.id,
      items: {
        hair: "hair-short",
        top: "top-hoodie",
        bottom: "bottom-cargo",
        accessory: "accessory-glasses",
      },
      colors: {
        hair: "#27272A",
        top: "#15803D",
        bottom: "#27272A",
        accessory: "#27272A",
      },
    },
    attendanceDate: TODAY_DATE_LABEL,
    checkInTime: "14:40",
    checkOutTime: "16:30",
    durationMinutes: 110,
    status: "completed",
  },
];

/**
 * Full list of today's captain-only synthetic attendance records, ordered newest first.
 * Active count (8) + completed count (2) = 10 total check-ins today.
 */
export const MOCK_CAPTAIN_ATTENDANCE_RECORDS: CaptainAttendanceRecord[] = [
  ...ACTIVE_ATTENDANCE_RECORDS.slice().reverse(),
  ...COMPLETED_TODAY_RECORDS,
];

export const MOCK_CAPTAIN_CURRENT_SESSION = MOCK_WORKSHOP_SESSIONS.active;

export const MOCK_CAPTAIN_DASHBOARD_SUMMARY: CaptainDashboardSummary = {
  totalMembers: MOCK_CAPTAIN_MEMBERS.length,
  activeMembers: ACTIVE_ATTENDANCE_RECORDS.length,
  weeklyWorkshops: MOCK_UPCOMING_WORKSHOPS.length,
  todayTotalCheckIns: MOCK_CAPTAIN_ATTENDANCE_RECORDS.length,
  todayCompletedSessions: COMPLETED_TODAY_RECORDS.length,
};

export const MOCK_CAPTAIN_WEEKLY_QR: CaptainWeeklyQrSummary = {
  weekRangeLabel: "1 – 7 Ara 2026",
  activeQrCount: MOCK_UPCOMING_WORKSHOPS.filter((w) => w.status === "active")
    .length,
  plannedSessionCount: MOCK_UPCOMING_WORKSHOPS.length,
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
  if (minutes === null) {
    return "Devam ediyor";
  }

  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  if (hours === 0) {
    return `${mins} dk`;
  }

  if (mins === 0) {
    return `${hours} sa`;
  }

  return `${hours} sa ${mins} dk`;
}
