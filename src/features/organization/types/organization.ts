export type MemberRole = "member" | "department_captain" | "team_captain";

export type MemberAccountStatus = "active" | "inactive";

/**
 * Tracks who deactivated an account so department captains cannot override
 * security-related deactivations performed by a team captain.
 */
export type AccountDeactivationSource =
  | "none"
  | "department_captain"
  | "team_captain_standard"
  | "team_captain_security";

export interface OrganizationDepartment {
  readonly id: string;
  readonly name: string;
  readonly isSyntheticPlaceholder: boolean;
}

export interface OrganizationUnit {
  readonly id: string;
  readonly departmentId: string;
  readonly name: string;
  readonly isSyntheticPlaceholder: boolean;
}

/**
 * Separates organizational membership (department + 0..N units within department)
 * from captaincy role assignment (role + optional managed department ID).
 */
export interface MemberOrganizationAssignment {
  readonly memberId: string;
  readonly departmentId: string;
  readonly unitIds: readonly string[];
  readonly role: MemberRole;
  readonly managedDepartmentId: string | null;
}

export interface AccessViewer {
  readonly id: string;
  readonly role: MemberRole;
  readonly departmentId: string;
  readonly unitIds: readonly string[];
  readonly managedDepartmentId: string | null;
  readonly accountStatus: MemberAccountStatus;
}

export interface CaptainCapabilities {
  readonly canAccessManagementPanel: boolean;
  readonly canAccessDepartmentWorkspace: boolean;
  readonly canManageDepartmentMembers: boolean;
  readonly canViewDepartmentWeeklyAttendance: boolean;
  readonly canViewDetailedAttendance: boolean;
  readonly canViewWeeklyReports: boolean;
  readonly canViewMonthlyReports: boolean;
  readonly canViewPdfArchive: boolean;
  readonly canManageGlobalQr: boolean;
  readonly canManageOrganization: boolean;
  readonly canViewAuditLogs: boolean;
  readonly canEditSystemSettings: boolean;
}
