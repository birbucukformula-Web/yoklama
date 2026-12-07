import { DEFAULT_AVATAR_CONFIG } from "@/src/features/avatar/data/starter-items";
import type {
  AttendanceRecord,
  EnrichedAttendanceRecord,
} from "@/src/features/captain/attendance/types/attendance-record";
import { MOCK_CAPTAIN_MEMBERS } from "@/src/features/captain/members/data/mock-members";
import {
  MOCK_ACTIVE_WORKSHOP_MEMBERS,
  MOCK_WORKSHOP_SESSIONS,
} from "@/src/features/workshop/data/mock-workshop";

const TURKISH_MONTHS_SHORT: Record<string, string> = {
  "01": "Oca",
  "02": "Şub",
  "03": "Mar",
  "04": "Nis",
  "05": "May",
  "06": "Haz",
  "07": "Tem",
  "08": "Ağu",
  "09": "Eyl",
  "10": "Eki",
  "11": "Kas",
  "12": "Ara",
};

const TODAY_ISO_DATE = "2026-12-02";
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
 * Active sessions for today derived directly from MOCK_ACTIVE_WORKSHOP_MEMBERS.
 * Active sessions always have checkOutAt: null and status: "active".
 */
const TODAY_ACTIVE_RECORDS: AttendanceRecord[] =
  MOCK_ACTIVE_WORKSHOP_MEMBERS.map((member, index) => ({
    id: `att-2026-12-02-active-${member.id}`,
    memberId: member.id,
    sessionTitle: MOCK_WORKSHOP_SESSIONS.active.title,
    checkInAt: `${TODAY_ISO_DATE}T${ACTIVE_CHECKIN_TIMES[index] ?? "18:25"}:00+03:00`,
    checkOutAt: null,
    status: "active",
  }));

/**
 * Completed sessions from earlier today (members not currently in the workshop).
 */
const TODAY_COMPLETED_RECORDS: AttendanceRecord[] = [
  {
    id: "att-2026-12-02-member-deniz",
    memberId: "member-deniz",
    sessionTitle: MOCK_WORKSHOP_SESSIONS.active.title,
    checkInAt: "2026-12-02T15:10:00+03:00",
    checkOutAt: "2026-12-02T17:25:00+03:00",
    status: "completed",
  },
  {
    id: "att-2026-12-02-member-burak",
    memberId: "member-burak",
    sessionTitle: MOCK_WORKSHOP_SESSIONS.active.title,
    checkInAt: "2026-12-02T14:40:00+03:00",
    checkOutAt: "2026-12-02T16:30:00+03:00",
    status: "completed",
  },
];

/**
 * Synthetic historical attendance records from recent neutral team sessions,
 * including forgotten-checkout records marked as "needs_review" with checkOutAt: null.
 */
const RECENT_HISTORICAL_RECORDS: AttendanceRecord[] = [
  {
    id: "att-2026-11-30-member-lidya",
    memberId: "member-lidya",
    sessionTitle: "Atölye Hazırlığı",
    checkInAt: "2026-11-30T18:05:00+03:00",
    checkOutAt: "2026-11-30T20:50:00+03:00",
    status: "completed",
  },
  {
    // Same-day second session for Lidya Su: preserved internally, must count as 1 day total on 2026-11-30.
    id: "att-2026-11-30-member-lidya-morning",
    memberId: "member-lidya",
    sessionTitle: "Sabah Atölye Hazırlığı",
    checkInAt: "2026-11-30T10:15:00+03:00",
    checkOutAt: "2026-11-30T11:45:00+03:00",
    status: "completed",
  },
  {
    id: "att-2026-11-30-member-arda",
    memberId: "member-arda",
    sessionTitle: "Atölye Hazırlığı",
    checkInAt: "2026-11-30T18:02:00+03:00",
    checkOutAt: "2026-11-30T20:42:00+03:00",
    status: "completed",
  },
  {
    id: "att-2026-11-30-member-kaan",
    memberId: "member-kaan",
    sessionTitle: "Atölye Hazırlığı",
    checkInAt: "2026-11-30T18:04:00+03:00",
    checkOutAt: null,
    status: "needs_review",
  },
  {
    id: "att-2026-11-30-member-emre",
    memberId: "member-emre",
    sessionTitle: "Atölye Hazırlığı",
    checkInAt: "2026-11-30T18:12:00+03:00",
    checkOutAt: null,
    status: "needs_review",
  },
  {
    id: "att-2026-11-30-member-ece",
    memberId: "member-ece",
    sessionTitle: "Atölye Hazırlığı",
    checkInAt: "2026-11-30T17:58:00+03:00",
    checkOutAt: "2026-11-30T20:15:00+03:00",
    status: "completed",
  },
  {
    id: "att-2026-11-30-member-elif",
    memberId: "member-elif",
    sessionTitle: "Atölye Hazırlığı",
    checkInAt: "2026-11-30T18:20:00+03:00",
    checkOutAt: "2026-11-30T20:35:00+03:00",
    status: "completed",
  },
  {
    id: "att-2026-11-29-member-ayse",
    memberId: "member-ayse",
    sessionTitle: "Ekip Senkronizasyonu",
    checkInAt: "2026-11-29T13:55:00+03:00",
    checkOutAt: "2026-11-29T17:10:00+03:00",
    status: "completed",
  },
  {
    id: "att-2026-11-29-member-onur",
    memberId: "member-onur",
    sessionTitle: "Ekip Senkronizasyonu",
    checkInAt: "2026-11-29T14:05:00+03:00",
    checkOutAt: null,
    status: "needs_review",
  },
  {
    id: "att-2026-11-29-member-mert",
    memberId: "member-mert",
    sessionTitle: "Ekip Senkronizasyonu",
    checkInAt: "2026-11-29T14:00:00+03:00",
    checkOutAt: "2026-11-29T16:45:00+03:00",
    status: "completed",
  },
  {
    id: "att-2026-11-29-member-selin",
    memberId: "member-selin",
    sessionTitle: "Ekip Senkronizasyonu",
    checkInAt: "2026-11-29T14:15:00+03:00",
    checkOutAt: "2026-11-29T17:00:00+03:00",
    status: "completed",
  },
  {
    id: "att-2026-11-29-member-defne",
    memberId: "member-defne",
    sessionTitle: "Ekip Senkronizasyonu",
    checkInAt: "2026-11-29T14:10:00+03:00",
    checkOutAt: "2026-11-29T16:20:00+03:00",
    status: "completed",
  },
  {
    id: "att-2026-11-29-member-yusuf",
    memberId: "member-yusuf",
    sessionTitle: "Ekip Senkronizasyonu",
    checkInAt: "2026-11-29T14:25:00+03:00",
    checkOutAt: "2026-11-29T16:55:00+03:00",
    status: "completed",
  },
  {
    // Midnight-crossing session in Europe/Istanbul: provisionally attributed to check-in date (2026-11-28).
    id: "att-2026-11-28-member-arda-midnight",
    memberId: "member-arda",
    sessionTitle: "Gece Prototipleme Çalışması",
    checkInAt: "2026-11-28T23:20:00+03:00",
    checkOutAt: "2026-11-29T01:10:00+03:00",
    status: "completed",
  },
  {
    id: "att-2026-11-27-member-zeynep",
    memberId: "member-zeynep",
    sessionTitle: "Donanım İncelemesi",
    checkInAt: "2026-11-27T17:30:00+03:00",
    checkOutAt: "2026-11-27T20:00:00+03:00",
    status: "completed",
  },
  {
    id: "att-2026-11-27-member-kerem",
    memberId: "member-kerem",
    sessionTitle: "Donanım İncelemesi",
    checkInAt: "2026-11-27T17:45:00+03:00",
    checkOutAt: "2026-11-27T19:50:00+03:00",
    status: "completed",
  },
  {
    id: "att-2026-11-27-member-melis",
    memberId: "member-melis",
    sessionTitle: "Donanım İncelemesi",
    checkInAt: "2026-11-27T17:40:00+03:00",
    checkOutAt: "2026-11-27T20:10:00+03:00",
    status: "completed",
  },
  {
    id: "att-2026-11-27-member-sude",
    memberId: "member-sude",
    sessionTitle: "Donanım İncelemesi",
    checkInAt: "2026-11-27T18:00:00+03:00",
    checkOutAt: "2026-11-27T19:45:00+03:00",
    status: "completed",
  },
];

export const MOCK_ATTENDANCE_RECORDS: AttendanceRecord[] = [
  ...TODAY_ACTIVE_RECORDS.slice().reverse(),
  ...TODAY_COMPLETED_RECORDS,
  ...RECENT_HISTORICAL_RECORDS,
];

const MEMBERS_BY_ID = new Map(
  MOCK_CAPTAIN_MEMBERS.map((member) => [member.id, member])
);

export function extractDateKey(isoTimestamp: string): string {
  return isoTimestamp.slice(0, 10);
}

export function formatIsoDateLabel(isoTimestamp: string): string {
  const datePart = extractDateKey(isoTimestamp);
  const [year, month, day] = datePart.split("-");
  const monthLabel = TURKISH_MONTHS_SHORT[month] ?? month;
  const numericDay = Number(day);
  return `${numericDay} ${monthLabel} ${year}`;
}

export function formatIsoTime(isoTimestamp: string): string {
  return isoTimestamp.slice(11, 16);
}

export function calculateDurationMinutes(
  checkInAt: string,
  checkOutAt: string | null
): number | null {
  if (!checkOutAt) {
    return null;
  }

  const startMs = Date.parse(checkInAt);
  const endMs = Date.parse(checkOutAt);

  if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs < startMs) {
    return null;
  }

  return Math.round((endMs - startMs) / 60000);
}

export function formatAttendanceDuration(
  durationMinutes: number | null,
  status: AttendanceRecord["status"]
): string {
  if (status === "active") {
    return "Devam ediyor";
  }

  if (status === "needs_review" || durationMinutes === null) {
    return "Çıkış eksik";
  }

  const hours = Math.floor(durationMinutes / 60);
  const mins = durationMinutes % 60;

  if (hours === 0) {
    return `${mins} dk`;
  }

  if (mins === 0) {
    return `${hours} sa`;
  }

  return `${hours} sa ${mins} dk`;
}

export function enrichAttendanceRecord(
  record: AttendanceRecord
): EnrichedAttendanceRecord {
  const member = MEMBERS_BY_ID.get(record.memberId);

  return {
    ...record,
    memberFullName: member?.fullName ?? record.memberId,
    memberAvatar: member?.avatar ?? DEFAULT_AVATAR_CONFIG,
    dateKey: extractDateKey(record.checkInAt),
    dateLabel: formatIsoDateLabel(record.checkInAt),
    checkInTime: formatIsoTime(record.checkInAt),
    checkOutTime: record.checkOutAt ? formatIsoTime(record.checkOutAt) : null,
    durationMinutes:
      record.status === "completed"
        ? calculateDurationMinutes(record.checkInAt, record.checkOutAt)
        : null,
  };
}

export const ENRICHED_MOCK_ATTENDANCE_RECORDS: EnrichedAttendanceRecord[] =
  MOCK_ATTENDANCE_RECORDS.map(enrichAttendanceRecord);

export const AVAILABLE_ATTENDANCE_DATES: {
  dateKey: string;
  label: string;
}[] = Array.from(
  new Map(
    ENRICHED_MOCK_ATTENDANCE_RECORDS.map((record) => [
      record.dateKey,
      record.dateLabel,
    ])
  ).entries()
).map(([dateKey, label]) => ({ dateKey, label }));

export const TODAY_ENRICHED_ATTENDANCE_RECORDS: EnrichedAttendanceRecord[] =
  ENRICHED_MOCK_ATTENDANCE_RECORDS.filter(
    (record) => record.dateKey === TODAY_ISO_DATE
  );
