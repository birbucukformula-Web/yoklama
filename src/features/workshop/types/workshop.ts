import type { AvatarConfiguration } from "@/src/features/avatar/types/avatar";
import type { MemberRole } from "@/src/features/members/data/canonical-roles";

export type WorkshopStatus = "active" | "planned" | "closed";

export interface WorkshopCoordinate {
  /** Horizontal percentage within the workshop scene (0-100). */
  x: number;
  /** Vertical percentage within the workshop scene (0-100). */
  y: number;
}

/**
 * Member-facing active workshop participant model.
 * Publicly exposes ONLY: name, avatar, department name, and canonical role
 * (rendered identically as a subtle Shield icon for any captain role).
 * Intentionally omits unit memberships, seniority/new-member labels,
 * coin balances, check-in/out timestamps, durations, and attendance history.
 */
export interface ActiveWorkshopMember {
  id: string;
  displayName: string;
  departmentName: string;
  role: MemberRole;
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
