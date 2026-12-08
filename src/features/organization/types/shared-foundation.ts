import type { AttendanceRecordStatus } from "@/src/features/captain/attendance/types/attendance-record";
import type {
  AccountDeactivationSource,
  MemberAccountStatus,
  MemberRole,
} from "@/src/features/organization/types/organization";

/**
 * Per-account workshop social visibility preference.
 * - "unset": user has not yet made an explicit choice (fail-closed: NOT publicly visible).
 * - "visible": user explicitly opted in to appear in the live workshop.
 * - "hidden": user opted out of live workshop social visibility while keeping normal attendance.
 *
 * Strictly private to the owning account; never exposed to captains or other members.
 */
export type WorkshopVisibilityPreference = "unset" | "visible" | "hidden";

export type AttendanceCorrectionRequestStatus =
  | "pending"
  | "approved"
  | "rejected";

export interface AttendanceCorrectionSnapshot {
  readonly checkInAt: string;
  readonly checkOutAt: string | null;
  readonly status: AttendanceRecordStatus;
}

/**
 * Minimal shared-state foundation for member attendance correction requests
 * and team-captain resolutions (full UI workflow implemented in REV.05 & REV.07).
 */
export interface AttendanceCorrectionRequest {
  readonly id: string;
  readonly memberId: string;
  readonly attendanceRecordId: string | null;
  readonly dateKey: string;
  readonly memberReason: string;
  readonly status: AttendanceCorrectionRequestStatus;
  readonly createdAt: string;
  readonly resolvedAt: string | null;
  readonly resolvedByActorId: string | null;
  readonly resolutionReason: string | null;
  readonly originalSnapshot: AttendanceCorrectionSnapshot | null;
  readonly correctedSnapshot: AttendanceCorrectionSnapshot | null;
}

export interface CreateRosterMemberInput {
  readonly fullName: string;
  readonly email: string;
  readonly departmentId: string;
  readonly unitIds: readonly string[];
  readonly role?: MemberRole;
}

export interface UpdateMemberUnitsInput {
  readonly nextUnitIds: readonly string[];
  readonly note?: string;
}

export interface UpdateMemberStatusInput {
  readonly nextStatus: MemberAccountStatus;
  readonly note?: string;
  readonly reason?: string;
  readonly isSecurityDeactivation?: boolean;
}

export interface RosterMutationOutcome<T = undefined> {
  readonly ok: boolean;
  readonly error?: string;
  readonly data?: T;
}

export interface InspectAttendanceDetailsInput {
  readonly targetMemberId: string;
  readonly dateKey: string;
  readonly note?: string;
}

export interface CorrectAttendanceRecordInput {
  readonly recordId: string;
  readonly checkInTime: string;
  readonly checkOutTime: string | null;
  readonly checkOutNextDay?: boolean;
  readonly nextStatus: Extract<
    AttendanceRecordStatus,
    "completed" | "needs_review"
  >;
  readonly reason: string;
}

export interface ResolveCorrectionRequestInput {
  readonly requestId: string;
  readonly decision: "approved" | "rejected";
  readonly resolutionReason: string;
  /** Required when decision === "approved" to apply the validated attendance update. */
  readonly correction?: Omit<CorrectAttendanceRecordInput, "reason">;
}

export type ResolvedDeactivationSource = AccountDeactivationSource;
