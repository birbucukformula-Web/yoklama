import type { AvatarConfiguration } from "@/src/features/avatar/types/avatar";

export type WorkshopStatus = "active" | "planned" | "closed";

export interface WorkshopCoordinate {
  /** Horizontal percentage within the workshop scene (0-100). */
  x: number;
  /** Vertical percentage within the workshop scene (0-100). */
  y: number;
}

/**
 * Member-facing active workshop participant model.
 * Intentionally omits private attendance data (coin balances, check-in/out
 * timestamps, session durations, attendance history or statistics).
 */
export interface ActiveWorkshopMember {
  id: string;
  displayName: string;
  avatar: AvatarConfiguration;
  position: WorkshopCoordinate;
}

export interface UpcomingWorkshopActivity {
  id: string;
  dateLabel: string;
  timeRange: string;
  title: string;
  status: Extract<WorkshopStatus, "active" | "planned">;
}

export interface WorkshopSessionInfo {
  status: WorkshopStatus;
  title: string;
  timeRange: string | null;
  summary: string;
}

export interface CurrentMemberSummary {
  id: string;
  displayName: string;
  firstName: string;
  initials: string;
  roleLabel: string;
  coinBalance: number;
  avatar: AvatarConfiguration;
}
