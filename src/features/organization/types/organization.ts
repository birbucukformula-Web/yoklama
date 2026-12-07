export type MemberRole =
  | "member"
  | "unit_captain"
  | "department_captain"
  | "team_captain";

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
 * from captaincy role assignment (role + optional managed unit/department ID).
 */
export interface MemberOrganizationAssignment {
  readonly memberId: string;
  readonly departmentId: string;
  readonly unitIds: readonly string[];
  readonly role: MemberRole;
  readonly managedUnitId: string | null;
  readonly managedDepartmentId: string | null;
}

export interface AccessViewer {
  readonly id: string;
  readonly role: MemberRole;
  readonly departmentId: string;
  readonly unitIds: readonly string[];
  readonly managedUnitId: string | null;
  readonly managedDepartmentId: string | null;
}

export interface CaptainCapabilities {
  readonly canAccessManagementPanel: boolean;
  readonly canViewDetailedAttendance: boolean;
  readonly canViewWeeklyReports: boolean;
  readonly canViewMonthlyReports: boolean;
  readonly canViewPdfArchive: boolean;
  readonly canManageGlobalQr: boolean;
  readonly canManageOrganization: boolean;
  readonly canViewAuditLogs: boolean;
  readonly canEditSystemSettings: boolean;
}
