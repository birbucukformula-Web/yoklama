import type { EnrichedAttendanceRecord } from "@/src/features/captain/attendance/types/attendance-record";
import type { CaptainMemberRecord } from "@/src/features/captain/members/types/member";
import { getDepartmentName } from "@/src/features/organization/data/mock-organization";
import type {
  AccessViewer,
  MemberOrganizationAssignment,
} from "@/src/features/organization/types/organization";
import type { WorkshopVisibilityPreference } from "@/src/features/organization/types/shared-foundation";
import type {
  ActiveWorkshopMember,
  WorkshopCoordinate,
} from "@/src/features/workshop/types/workshop";

export interface FindSelfStatus {
  readonly canLocate: boolean;
  readonly reason: "visible_active" | "visibility_off" | "not_checked_in";
}

/**
 * Shared privacy-first selector for live social workshop participants.
 *
 * A member appears in the shared workshop ONLY when ALL conditions hold:
 * 1. An authenticated active viewer is present (fail-closed in normal production).
 * 2. The member has a valid active account (`accountStatus === "active"`).
 * 3. The member has a valid active attendance session (`status === "active"`).
 * 4. The member's private visibility preference is explicitly `"visible"`
 *    (`"unset"` and `"hidden"` are strictly excluded — never silently treated as visible).
 *
 * Applies identically across all three roles (`member`, `department_captain`, `team_captain`).
 * Returns public social fields ONLY (displayName, avatar, departmentName, role, deterministic
 * department-oriented placement) — never units, timestamps, durations, last-seen, coins,
 * or private visibility flags.
 */
export function selectVisibleWorkshopParticipants(params: {
  viewer: Pick<AccessViewer, "id" | "accountStatus"> | null;
  attendanceRecords: readonly EnrichedAttendanceRecord[];
  rosterById: ReadonlyMap<string, CaptainMemberRecord>;
  visibilityByMemberId: Readonly<Record<string, WorkshopVisibilityPreference>>;
  lookupAssignment: (memberId: string) => MemberOrganizationAssignment;
  presetSlotsByMemberId: ReadonlyMap<string, WorkshopCoordinate>;
  getFallbackPosition: (slotIndex: number) => WorkshopCoordinate;
}): ActiveWorkshopMember[] {
  const {
    viewer,
    attendanceRecords,
    rosterById,
    visibilityByMemberId,
    lookupAssignment,
    presetSlotsByMemberId,
    getFallbackPosition,
  } = params;

  if (!viewer || viewer.accountStatus !== "active") {
    return [];
  }

  const seen = new Set<string>();
  const visible: ActiveWorkshopMember[] = [];
  let dynamicSlotOffset = 0;

  for (const record of attendanceRecords) {
    if (record.status !== "active" || seen.has(record.memberId)) {
      continue;
    }
    seen.add(record.memberId);

    const rosterMember = rosterById.get(record.memberId);
    if (rosterMember && rosterMember.accountStatus !== "active") {
      continue;
    }

    const preference = visibilityByMemberId[record.memberId] ?? "unset";
    if (preference !== "visible") {
      continue;
    }

    const assignment = lookupAssignment(record.memberId);
    const presetPosition = presetSlotsByMemberId.get(record.memberId);
    const position =
      presetPosition ??
      getFallbackPosition(presetSlotsByMemberId.size + dynamicSlotOffset++);

    visible.push({
      id: record.memberId,
      displayName: rosterMember?.fullName ?? record.memberFullName,
      departmentName: getDepartmentName(assignment.departmentId),
      role: assignment.role,
      avatar: rosterMember?.avatar ?? record.memberAvatar,
      position,
    });
  }

  return visible;
}

/**
 * Filters ONLY already-authorized visible workshop participants by search query and department.
 * Hidden and unset participants are never passed into this list and cannot be discovered.
 */
export function filterVisibleWorkshopMembers(
  visibleMembers: readonly ActiveWorkshopMember[],
  params: { searchQuery: string; departmentName: string }
): ActiveWorkshopMember[] {
  const normalizedQuery = params.searchQuery.trim().toLocaleLowerCase("tr-TR");
  const { departmentName } = params;

  return visibleMembers.filter((member) => {
    if (departmentName !== "all" && member.departmentName !== departmentName) {
      return false;
    }
    if (normalizedQuery.length > 0) {
      return member.displayName
        .toLocaleLowerCase("tr-TR")
        .includes(normalizedQuery);
    }
    return true;
  });
}

/**
 * Evaluates whether the active account may use "Karakterimi Bul" (Find Self).
 * Never temporarily reveals a hidden or unset member's avatar.
 */
export function evaluateFindSelfStatus(params: {
  workshopVisibility: WorkshopVisibilityPreference;
  isCurrentUserCheckedIn: boolean;
  visibleMembers: readonly ActiveWorkshopMember[];
  currentUserId: string | undefined;
}): FindSelfStatus {
  const {
    workshopVisibility,
    isCurrentUserCheckedIn,
    visibleMembers,
    currentUserId,
  } = params;

  if (workshopVisibility !== "visible") {
    return { canLocate: false, reason: "visibility_off" };
  }

  if (
    isCurrentUserCheckedIn &&
    Boolean(currentUserId) &&
    visibleMembers.some((member) => member.id === currentUserId)
  ) {
    return { canLocate: true, reason: "visible_active" };
  }

  return { canLocate: false, reason: "not_checked_in" };
}
