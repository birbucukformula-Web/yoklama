import type { AvatarConfiguration } from "@/src/features/avatar/types/avatar";

export type AttendanceRecordStatus = "active" | "completed" | "needs_review";

export type AttendanceStatusFilter = "all" | AttendanceRecordStatus;

/**
 * Captain-only attendance record stored with ISO-8601 timestamps.
 * Attendance dates, times, and session durations are derived deterministically
 * from checkInAt and checkOutAt so displayed values never contradict.
 */
export interface AttendanceRecord {
  id: string;
  memberId: string;
  sessionTitle: string;
  checkInAt: string;
  checkOutAt: string | null;
  status: AttendanceRecordStatus;
}

export interface EnrichedAttendanceRecord extends AttendanceRecord {
  memberFullName: string;
  memberAvatar: AvatarConfiguration;
  dateKey: string;
  dateLabel: string;
  checkInTime: string;
  checkOutTime: string | null;
  durationMinutes: number | null;
}
