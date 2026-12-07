export {
  getRoleLabel,
  isCaptainRole,
} from "@/src/features/organization/data/mock-organization";
export type { MemberRole } from "@/src/features/organization/types/organization";

import { getMemberAssignment } from "@/src/features/organization/data/mock-organization";
import type { MemberRole } from "@/src/features/organization/types/organization";

export function getCanonicalMemberRole(memberId: string): MemberRole {
  return getMemberAssignment(memberId).role;
}
