import type { AvatarConfiguration } from "@/src/features/avatar/types/avatar";
import type { WorkshopStatus } from "@/src/features/workshop/types/workshop";

export type CaptainAttendanceStatus = "active" | "completed";

/**
 * Captain-only synthetic attendance record.
 * Must never be imported or rendered in member-facing components.
 */
export interface CaptainAttendanceRecord {
  id: string;
  memberId: string;
  fullName: string;
  avatar: AvatarConfiguration;
  attendanceDate: string;
  checkInTime: string;
  checkOutTime: string | null;
  durationMinutes: number | null;
  status: CaptainAttendanceStatus;
}

export interface CaptainAttendanceBarPoint {
  id: string;
  label: string;
  sessionTitle: string;
  attendeeCount: number;
  isCurrent?: boolean;
}

export interface CaptainWeeklyQrSummary {
  weekRangeLabel: string;
  activeQrCount: number;
  plannedSessionCount: number;
  currentSessionTitle: string;
  currentSessionTimeRange: string | null;
  workshopStatus: WorkshopStatus;
}

export interface CaptainDashboardSummary {
  totalMembers: number;
  activeMembers: number;
  weeklyWorkshops: number;
  todayTotalCheckIns: number;
  todayCompletedSessions: number;
}
