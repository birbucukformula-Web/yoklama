import type { AvatarConfiguration } from "@/src/features/avatar/types/avatar";

export type MemberRole = "member" | "captain";

export type MemberAccountStatus = "active" | "inactive";

export type MemberRoleFilter = "all" | MemberRole;

export type MemberStatusFilter = "all" | MemberAccountStatus;

/**
 * Captain-only member management record following the single-account,
 * role-based model (a captain is a member with management permissions).
 * Account status ("active" | "inactive") is strictly separate from live
 * workshop attendance status.
 */
export interface CaptainMemberRecord {
  id: string;
  fullName: string;
  email: string;
  role: MemberRole;
  accountStatus: MemberAccountStatus;
  avatar: AvatarConfiguration;
}
