import type { AvatarConfiguration } from "@/src/features/avatar/types/avatar";
import type {
  AccountDeactivationSource,
  MemberAccountStatus,
  MemberRole,
} from "@/src/features/organization/types/organization";

export type { AccountDeactivationSource, MemberAccountStatus, MemberRole };

export type MemberRoleFilter = "all" | MemberRole;

export type MemberStatusFilter = "all" | MemberAccountStatus;

/**
 * Canonical member management record following the single-account,
 * three-role organizational model (Team -> Departments -> Units -> Members).
 * Role assignments and unit memberships are stored separately.
 */
export interface CaptainMemberRecord {
  id: string;
  fullName: string;
  email: string;
  departmentId: string;
  unitIds: readonly string[];
  role: MemberRole;
  managedDepartmentId: string | null;
  accountStatus: MemberAccountStatus;
  deactivationSource: AccountDeactivationSource;
  deactivationReason: string | null;
  avatar: AvatarConfiguration;
}
