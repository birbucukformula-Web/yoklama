import { IS_DEMO_MODE } from "@/src/config/demo-mode";
import {
  MOCK_DEPARTMENTS,
  MOCK_UNITS,
  ROLE_HIERARCHY_RANK,
  getDepartmentName,
  getMemberAssignment,
  isCaptainRole,
} from "@/src/features/organization/data/mock-organization";
import type {
  AccessViewer,
  AccountDeactivationSource,
  CaptainCapabilities,
  MemberOrganizationAssignment,
  OrganizationDepartment,
  OrganizationUnit,
} from "@/src/features/organization/types/organization";

export type MemberAssignmentLookup = (
  memberId: string
) => MemberOrganizationAssignment;

/**
 * Validates that a viewer is present, active, and holds a canonical 3-role identity.
 * Missing, invalid, or inactive viewers fail closed and receive zero privileges.
 */
export function isActiveAuthorizedViewer(
  viewer: AccessViewer | null | undefined
): viewer is AccessViewer {
  if (!viewer || !viewer.id) {
    return false;
  }

  if (viewer.accountStatus !== "active") {
    return false;
  }

  if (
    viewer.role !== "member" &&
    viewer.role !== "department_captain" &&
    viewer.role !== "team_captain"
  ) {
    return false;
  }

  if (viewer.role === "department_captain" && !viewer.managedDepartmentId) {
    return false;
  }

  return true;
}

/**
 * Resolves the effective frontend viewer for management and scoped surfaces.
 *
 * FAIL-CLOSED BEHAVIOR:
 * - In demo mode (local development or explicit NEXT_PUBLIC_DEMO_MODE="true"):
 *   returns the active demo viewer only if valid and active; otherwise null.
 * - In normal production builds (before Phase 05 real auth):
 *   ALWAYS returns null (unauthenticated). Never falls back to a synthetic captain.
 *
 * NOTE: Frontend access helpers are UI flow guards only and do NOT provide real
 * backend authorization. Server-side session verification and PostgreSQL RLS are
 * required in Phases 04–05.
 */
export function resolveEffectiveCaptainViewer(
  activeAccount: AccessViewer | null | undefined
): AccessViewer | null {
  if (!IS_DEMO_MODE) {
    return null;
  }
  return isActiveAuthorizedViewer(activeAccount) ? activeAccount : null;
}

/**
 * Official reporting timezone for calendar day, week, and month boundaries.
 */
export const REPORTING_TIMEZONE = "Europe/Istanbul" as const;

/**
 * Minimum attendance duration (in minutes) required for a valid attendance day.
 * Explicitly `null` (undecided by team); kept configurable so future team policy
 * can be applied without refactoring reporting calculations.
 */
export const PROVISIONAL_MIN_ATTENDANCE_DAY_MINUTES: number | null = null;

/**
 * Provisional handling for completed sessions crossing midnight in Europe/Istanbul:
 * attributed to the session's check-in calendar date so a single late-night session
 * never inflates into two attendance days.
 */
export const PROVISIONAL_MIDNIGHT_CROSSING_POLICY = "check_in_day" as const;

/**
 * Rolling weekly attendance window (current week + previous 3 weeks = 4 weeks)
 * used for weekly day-based attendance views.
 */
export const DEPARTMENT_WEEKLY_ATTENDANCE_WINDOW_WEEKS = 4;

/**
 * Neutral governance notices required on attendance reports.
 */
export const ATTENDANCE_NON_EVALUATIVE_NOTE =
  "Atölye katılım günleri, kişinin toplam çalışma süresini veya takıma katkısını temsil etmez.";

export const MULTI_UNIT_DEDUPLICATION_NOTE =
  "Birden fazla birime üye kişiler her ilgili birim özetinde görünebilir; departman ve takım toplamlarında her kişinin aynı takvim günündeki katılımı yalnızca bir kez sayılır.";

export const PROVISIONAL_DAY_CALCULATION_NOTE =
  "Geçici hesaplama kuralı (Europe/Istanbul): Geçerli bir katılım günü için minimum süre henüz belirlenmemiştir; tamamlanmış oturum içeren her takvim günü geçici olarak 1 katılım günü sayılır, aynı gündeki birden fazla oturum tek gün olarak hesaplanır ve gece yarısını aşan oturumlar geçici olarak giriş gününe yazılır. Bu rapor resmi yeterlilik veya disiplin kararı değildir.";

const NO_CAPABILITIES: CaptainCapabilities = Object.freeze({
  canAccessManagementPanel: false,
  canAccessDepartmentWorkspace: false,
  canManageDepartmentMembers: false,
  canViewDepartmentWeeklyAttendance: false,
  canViewDetailedAttendance: false,
  canViewWeeklyReports: false,
  canViewMonthlyReports: false,
  canViewPdfArchive: false,
  canManageGlobalQr: false,
  canManageOrganization: false,
  canViewAuditLogs: false,
  canEditSystemSettings: false,
});

/**
 * Centralized frontend-only capability matrix for the three-role model:
 * - member: member shell only; zero management capabilities.
 * - department_captain: member shell + dedicated /department workspace (REV.04);
 *   zero /captain/* management panel access.
 * - team_captain: member shell + full /captain/* management panel; does not use /department.
 *
 * NOTE: Frontend scoping is strictly for demo/UI clarity and is NOT real security.
 * Server-side authorization, RLS, and private report storage arrive in Phases 04–05.
 */
export function getCaptainCapabilities(
  viewer: AccessViewer | null | undefined
): CaptainCapabilities {
  if (!isActiveAuthorizedViewer(viewer)) {
    return NO_CAPABILITIES;
  }

  switch (viewer.role) {
    case "team_captain":
      return {
        canAccessManagementPanel: true,
        canAccessDepartmentWorkspace: false,
        canManageDepartmentMembers: false,
        canViewDepartmentWeeklyAttendance: false,
        canViewDetailedAttendance: true,
        canViewWeeklyReports: true,
        canViewMonthlyReports: true,
        canViewPdfArchive: true,
        canManageGlobalQr: true,
        canManageOrganization: true,
        canViewAuditLogs: true,
        canEditSystemSettings: true,
      };
    case "department_captain": {
      const hasManagedDept = viewer.managedDepartmentId !== null;
      return {
        canAccessManagementPanel: false,
        canAccessDepartmentWorkspace: hasManagedDept,
        canManageDepartmentMembers: hasManagedDept,
        canViewDepartmentWeeklyAttendance: hasManagedDept,
        canViewDetailedAttendance: false,
        canViewWeeklyReports: false,
        canViewMonthlyReports: false,
        canViewPdfArchive: false,
        canManageGlobalQr: false,
        canManageOrganization: false,
        canViewAuditLogs: false,
        canEditSystemSettings: false,
      };
    }
    case "member":
    default:
      return NO_CAPABILITIES;
  }
}

const TEAM_CAPTAIN_ROUTE_PREFIXES = [
  "/captain/members",
  "/captain/attendance",
  "/captain/qr",
  "/captain/reports/archive",
  "/captain/reports",
  "/captain/audit-logs",
  "/captain/settings",
] as const;

/**
 * Checks whether the active viewer may enter a specific /captain/* route.
 * Strictly restricted to active team_captain accounts.
 * Ordinary members, department captains, inactive users, and null viewers are denied.
 */
export function canAccessCaptainRoute(
  viewer: AccessViewer | null | undefined,
  pathname: string
): boolean {
  const caps = getCaptainCapabilities(viewer);
  if (!caps.canAccessManagementPanel) {
    return false;
  }

  if (pathname === "/captain" || pathname === "/captain/") {
    return true;
  }

  return TEAM_CAPTAIN_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

/**
 * Checks whether the active viewer may enter the /department workspace (REV.04 foundation).
 * Exclusively restricted to active department_captain accounts with a managedDepartmentId.
 */
export function canAccessDepartmentRoute(
  viewer: AccessViewer | null | undefined
): boolean {
  const caps = getCaptainCapabilities(viewer);
  return caps.canAccessDepartmentWorkspace;
}

/**
 * Checks whether a viewer may view a target member's organizational roster entry.
 */
export function canViewMemberInRoster(
  viewer: AccessViewer | null | undefined,
  target: MemberOrganizationAssignment
): boolean {
  if (!isActiveAuthorizedViewer(viewer)) {
    return false;
  }

  if (viewer.role === "team_captain") {
    return true;
  }

  if (viewer.role === "department_captain") {
    return (
      viewer.managedDepartmentId !== null &&
      target.departmentId === viewer.managedDepartmentId
    );
  }

  return false;
}

/**
 * Checks whether a department_captain may view/manage an ordinary member inside
 * the /department workspace (Üyeler tab, summary counts, and Yoklama grid).
 * Strictly excludes peer captains, team captains, self, and other departments.
 */
export function canViewDepartmentManageableMember(
  viewer: AccessViewer | null | undefined,
  target: MemberOrganizationAssignment
): boolean {
  if (
    !isActiveAuthorizedViewer(viewer) ||
    viewer.role !== "department_captain" ||
    viewer.managedDepartmentId === null
  ) {
    return false;
  }

  if (viewer.id === target.memberId) {
    return false;
  }

  return (
    target.departmentId === viewer.managedDepartmentId &&
    target.role === "member"
  );
}

/**
 * Enforces organizational scope AND captain-level attendance privacy:
 * - Unauthenticated / inactive / member: cannot view other members' attendance records.
 * - Department Captain: ordinary members within their managed department (and self);
 *   peer department captains, other departments, and team captains are strictly excluded.
 * - Team Captain: all team members and captains.
 */
export function canViewMemberAttendance(
  viewer: AccessViewer | null | undefined,
  target: MemberOrganizationAssignment
): boolean {
  if (!isActiveAuthorizedViewer(viewer)) {
    return false;
  }

  if (viewer.role === "member") {
    return false;
  }

  if (viewer.role === "team_captain") {
    return true;
  }

  const isSelf = viewer.id === target.memberId;
  if (!isSelf && isCaptainRole(target.role)) {
    if (ROLE_HIERARCHY_RANK[target.role] >= ROLE_HIERARCHY_RANK[viewer.role]) {
      return false;
    }
  }

  if (viewer.role === "department_captain") {
    return (
      viewer.managedDepartmentId !== null &&
      target.departmentId === viewer.managedDepartmentId
    );
  }

  return false;
}

/**
 * Convenience overload accepting a memberId and optional live roster assignment lookup.
 */
export function canViewMemberIdAttendance(
  viewer: AccessViewer | null | undefined,
  targetMemberId: string,
  lookupAssignment: MemberAssignmentLookup = getMemberAssignment
): boolean {
  return canViewMemberAttendance(viewer, lookupAssignment(targetMemberId));
}

/**
 * Returns departments the viewer is authorized to inspect/filter in management screens.
 */
export function getAuthorizedDepartments(
  viewer: AccessViewer | null | undefined
): readonly OrganizationDepartment[] {
  if (!isActiveAuthorizedViewer(viewer)) {
    return [];
  }

  if (viewer.role === "team_captain") {
    return MOCK_DEPARTMENTS;
  }

  if (viewer.role === "department_captain" && viewer.managedDepartmentId) {
    return MOCK_DEPARTMENTS.filter(
      (dept) => dept.id === viewer.managedDepartmentId
    );
  }

  return [];
}

/**
 * Returns units the viewer is authorized to inspect/filter.
 */
export function getAuthorizedUnits(
  viewer: AccessViewer | null | undefined,
  departmentIdFilter?: string
): readonly OrganizationUnit[] {
  if (!isActiveAuthorizedViewer(viewer)) {
    return [];
  }

  if (viewer.role === "team_captain") {
    if (departmentIdFilter && departmentIdFilter !== "all") {
      return MOCK_UNITS.filter(
        (unit) => unit.departmentId === departmentIdFilter
      );
    }
    return MOCK_UNITS;
  }

  if (viewer.role === "department_captain" && viewer.managedDepartmentId) {
    return MOCK_UNITS.filter(
      (unit) => unit.departmentId === viewer.managedDepartmentId
    );
  }

  return [];
}

/**
 * Human-readable Turkish label describing the viewer's authorized scope.
 */
export function getAuthorizedScopeLabel(
  viewer: AccessViewer | null | undefined
): string {
  if (!isActiveAuthorizedViewer(viewer)) {
    return "Yetkisiz";
  }

  if (viewer.role === "team_captain") {
    return "Tüm Takım";
  }
  if (viewer.role === "department_captain" && viewer.managedDepartmentId) {
    return `${getDepartmentName(viewer.managedDepartmentId)} Departmanı`;
  }
  return "Kişisel Görünüm";
}

/**
 * Checks whether a viewer can view a scoped archived PDF report.
 * Under Revision v1.2, report archives (including historical department snapshots
 * and restricted legacy duration archives) are accessible ONLY to team_captain.
 */
export function canViewArchivedReport(
  viewer: AccessViewer | null | undefined,
  archiveScope: {
    scopeType: "team" | "department";
    departmentId: string | null;
    isLegacyRestricted?: boolean;
  }
): boolean {
  if (!isActiveAuthorizedViewer(viewer)) {
    return false;
  }

  void archiveScope;
  return viewer.role === "team_captain";
}

/**
 * Checks whether the viewer may edit/manage a target member's role or organization assignment.
 * Only team_captain has team-wide organization/role management, and self-modification
 * or editing equal/higher roles is strictly blocked.
 */
export function canModifyMemberOrganization(
  viewer: AccessViewer | null | undefined,
  target: MemberOrganizationAssignment
): boolean {
  if (!isActiveAuthorizedViewer(viewer) || viewer.role !== "team_captain") {
    return false;
  }
  if (viewer.id === target.memberId) {
    return false;
  }
  return ROLE_HIERARCHY_RANK[target.role] < ROLE_HIERARCHY_RANK[viewer.role];
}

/**
 * Checks whether a department_captain may manage a target member (unit updates or
 * activation/deactivation) within their own department.
 * - Blocks self-modification/self-deactivation.
 * - Blocks cross-department management.
 * - Blocks managing any captain account (ordinary members only).
 * - Blocks overriding a security-related deactivation performed by a team_captain.
 */
export function canDepartmentCaptainManageMember(
  viewer: AccessViewer | null | undefined,
  target: MemberOrganizationAssignment & {
    readonly deactivationSource?: AccountDeactivationSource;
  },
  action: "update_units" | "activate" | "deactivate"
): boolean {
  if (
    !isActiveAuthorizedViewer(viewer) ||
    viewer.role !== "department_captain" ||
    viewer.managedDepartmentId === null
  ) {
    return false;
  }

  if (viewer.id === target.memberId) {
    return false;
  }

  if (target.role !== "member") {
    return false;
  }

  if (target.departmentId !== viewer.managedDepartmentId) {
    return false;
  }

  if (
    action === "activate" &&
    target.deactivationSource === "team_captain_security"
  ) {
    return false;
  }

  return true;
}
