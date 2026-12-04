import type { AvatarConfiguration } from "@/src/features/avatar/types/avatar";
import type { MemberRole } from "@/src/features/organization/types/organization";

export type { MemberRole };

export type MemberAccountStatus = "active" | "inactive";

export type MemberRoleFilter = "all" | MemberRole;

export type MemberStatusFilter = "all" | MemberAccountStatus;

/**
 * Captain-only member management record following the single-account,
 * 4-role organizational model (Team -> Departments -> Units -> Members).
 * Role assignments and unit memberships are stored separately.
 */
export interface CaptainMemberRecord {
  id: string;
  fullName: string;
  email: string;
  departmentId: string;
  unitIds: readonly string[];
  role: MemberRole;
  managedUnitId: string | null;
  managedDepartmentId: string | null;
  accountStatus: MemberAccountStatus;
  avatar: AvatarConfiguration;
}
