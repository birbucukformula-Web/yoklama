import { IS_DEMO_MODE } from "@/src/config/demo-mode";
import {
  MOCK_DEPARTMENTS,
  MOCK_UNITS,
  ROLE_HIERARCHY_RANK,
  getDepartmentName,
  getMemberAssignment,
  getUnitName,
  isCaptainRole,
} from "@/src/features/organization/data/mock-organization";
import type {
  AccessViewer,
  CaptainCapabilities,
  MemberOrganizationAssignment,
  OrganizationDepartment,
  OrganizationUnit,
} from "@/src/features/organization/types/organization";

const DEFAULT_STATIC_TEAM_CAPTAIN_VIEWER: AccessViewer = {
  id: "member-ayse",
  role: "team_captain",
  departmentId: "dept-organizasyon-ornek",
  unitIds: [],
  managedUnitId: null,
  managedDepartmentId: null,
};

/**
 * In demo mode, strictly enforces the active demo account's role and scope.
 * In normal production builds (before Phase 05 auth), falls back to a read-only
 * team_captain preview viewer so static captain routes render cleanly.
 */
export function resolveEffectiveCaptainViewer(
  activeAccount: AccessViewer
): AccessViewer {
  return IS_DEMO_MODE ? activeAccount : DEFAULT_STATIC_TEAM_CAPTAIN_VIEWER;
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
 * Provisional rolling access window for unit captains' weekly reports.
 * Kept centralized so it can be adjusted cleanly after team confirmation.
 */
export const UNIT_CAPTAIN_WEEKLY_WINDOW_WEEKS = 4;

/**
 * Neutral governance notices required on attendance reports.
 */
export const ATTENDANCE_NON_EVALUATIVE_NOTE =
  "Atölye katılım günleri, kişinin toplam çalışma süresini veya takıma katkısını temsil etmez.";

export const MULTI_UNIT_DEDUPLICATION_NOTE =
  "Birden fazla birime üye kişiler her ilgili birim özetinde görünebilir; departman ve takım toplamlarında her kişinin aynı takvim günündeki katılımı yalnızca bir kez sayılır.";

export const PROVISIONAL_DAY_CALCULATION_NOTE =
  "Geçici hesaplama kuralı (Europe/Istanbul): Geçerli bir katılım günü için minimum süre henüz belirlenmemiştir; tamamlanmış oturum içeren her takvim günü geçici olarak 1 katılım günü sayılır, aynı gündeki birden fazla oturum tek gün olarak hesaplanır ve gece yarısını aşan oturumlar geçici olarak giriş gününe yazılır. Bu rapor resmi yeterlilik veya disiplin kararı değildir.";

/**
 * Centralized frontend-only capability matrix by organizational role.
 * NOTE: Frontend scoping is strictly for demo clarity and is NOT real security.
 * Server-side authorization, RLS, and private report storage arrive in Phase 05+.
 */
export function getCaptainCapabilities(
  viewer: AccessViewer
): CaptainCapabilities {
  switch (viewer.role) {
    case "team_captain":
      return {
        canAccessManagementPanel: true,
        canViewDetailedAttendance: true,
        canViewWeeklyReports: true,
        canViewMonthlyReports: true,
        canViewPdfArchive: true,
        canManageGlobalQr: true,
        canManageOrganization: true,
        canViewAuditLogs: true,
        canEditSystemSettings: true,
      };
    case "department_captain":
      return {
        canAccessManagementPanel: true,
        canViewDetailedAttendance: false,
        canViewWeeklyReports: true,
        canViewMonthlyReports: true,
        canViewPdfArchive: true,
        canManageGlobalQr: false,
        canManageOrganization: false,
        canViewAuditLogs: false,
        canEditSystemSettings: false,
      };
    case "unit_captain":
      return {
        canAccessManagementPanel: true,
        canViewDetailedAttendance: false,
        canViewWeeklyReports: true,
        canViewMonthlyReports: false,
        canViewPdfArchive: false,
        canManageGlobalQr: false,
        canManageOrganization: false,
        canViewAuditLogs: false,
        canEditSystemSettings: false,
      };
    case "member":
    default:
      return {
        canAccessManagementPanel: false,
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
}

/**
 * Checks whether the active viewer may enter a specific /captain/* route.
 */
export function canAccessCaptainRoute(
  viewer: AccessViewer,
  pathname: string
): boolean {
  const caps = getCaptainCapabilities(viewer);
  if (!caps.canAccessManagementPanel) {
    return false;
  }

  if (pathname === "/captain" || pathname === "/captain/") {
    return true;
  }
  if (pathname.startsWith("/captain/members")) {
    return true;
  }
  if (pathname.startsWith("/captain/attendance")) {
    return caps.canViewDetailedAttendance;
  }
  if (pathname.startsWith("/captain/qr")) {
    return true; // Global renewal action itself is restricted to team_captain
  }
  if (pathname.startsWith("/captain/reports/archive")) {
    return caps.canViewPdfArchive;
  }
  if (pathname.startsWith("/captain/reports")) {
    return caps.canViewWeeklyReports || caps.canViewMonthlyReports;
  }
  if (pathname.startsWith("/captain/audit-logs")) {
    return caps.canViewAuditLogs;
  }
  if (pathname.startsWith("/captain/settings")) {
    return caps.canEditSystemSettings;
  }

  return false;
}

/**
 * Checks whether a viewer may view a target member's organizational roster entry.
 */
export function canViewMemberInRoster(
  viewer: AccessViewer,
  target: MemberOrganizationAssignment
): boolean {
  if (viewer.role === "team_captain") {
    return true;
  }

  if (viewer.role === "department_captain") {
    return (
      viewer.managedDepartmentId !== null &&
      target.departmentId === viewer.managedDepartmentId
    );
  }

  if (viewer.role === "unit_captain") {
    return (
      viewer.managedUnitId !== null &&
      target.unitIds.includes(viewer.managedUnitId)
    );
  }

  return false;
}

/**
 * Enforces organizational scope AND captain-level attendance privacy:
 * - Member: cannot view other members' attendance records.
 * - Unit Captain: ONLY non-captain regular members in their managed unit (and self).
 *   Peer unit captains (even sharing a unit!), department captains, and team captains
 *   are strictly excluded.
 * - Department Captain: members AND unit captains within their managed department (and self).
 *   Peer department captains, other departments, and team captains are strictly excluded.
 * - Team Captain: all team members and captains.
 */
export function canViewMemberAttendance(
  viewer: AccessViewer,
  target: MemberOrganizationAssignment
): boolean {
  if (viewer.role === "member") {
    return false;
  }

  if (viewer.role === "team_captain") {
    return true;
  }

  // Never allow viewing higher-level or peer-level captains' personal attendance
  // (except viewing one's own record if within scope).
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

  if (viewer.role === "unit_captain") {
    return (
      viewer.managedUnitId !== null &&
      target.unitIds.includes(viewer.managedUnitId)
    );
  }

  return false;
}

/**
 * Convenience overload accepting a memberId directly.
 */
export function canViewMemberIdAttendance(
  viewer: AccessViewer,
  targetMemberId: string
): boolean {
  return canViewMemberAttendance(viewer, getMemberAssignment(targetMemberId));
}

/**
 * Returns departments the viewer is authorized to inspect/filter in management screens.
 */
export function getAuthorizedDepartments(
  viewer: AccessViewer
): readonly OrganizationDepartment[] {
  if (viewer.role === "team_captain") {
    return MOCK_DEPARTMENTS;
  }

  if (viewer.role === "department_captain" && viewer.managedDepartmentId) {
    return MOCK_DEPARTMENTS.filter(
      (dept) => dept.id === viewer.managedDepartmentId
    );
  }

  if (viewer.role === "unit_captain") {
    return MOCK_DEPARTMENTS.filter((dept) => dept.id === viewer.departmentId);
  }

  return [];
}

/**
 * Returns units the viewer is authorized to inspect/filter.
 */
export function getAuthorizedUnits(
  viewer: AccessViewer,
  departmentIdFilter?: string
): readonly OrganizationUnit[] {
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

  if (viewer.role === "unit_captain" && viewer.managedUnitId) {
    return MOCK_UNITS.filter((unit) => unit.id === viewer.managedUnitId);
  }

  return [];
}

/**
 * Human-readable Turkish label describing the viewer's authorized scope.
 */
export function getAuthorizedScopeLabel(viewer: AccessViewer): string {
  if (viewer.role === "team_captain") {
    return "Tüm Takım";
  }
  if (viewer.role === "department_captain" && viewer.managedDepartmentId) {
    return `${getDepartmentName(viewer.managedDepartmentId)} Departmanı`;
  }
  if (viewer.role === "unit_captain" && viewer.managedUnitId) {
    return `${getDepartmentName(viewer.departmentId)} / ${getUnitName(viewer.managedUnitId)} Birimi`;
  }
  return "Kişisel Görünüm";
}

/**
 * Checks whether a viewer can view a scoped archived PDF report.
 * - Unit captains: never allowed monthly PDF archive access.
 * - Department captains: ONLY department-scoped archives matching their managed department.
 * - Team captains: all team-scoped and department-scoped archives.
 */
export function canViewArchivedReport(
  viewer: AccessViewer,
  archiveScope: {
    scopeType: "team" | "department";
    departmentId: string | null;
    isLegacyRestricted?: boolean;
  }
): boolean {
  // Incompatible legacy duration-based archives are restricted:
  // hidden from unit/department captains; visible only as restricted metadata to team_captain.
  if (archiveScope.isLegacyRestricted) {
    return viewer.role === "team_captain";
  }

  if (viewer.role === "team_captain") {
    return true;
  }

  if (viewer.role === "department_captain") {
    return (
      archiveScope.scopeType === "department" &&
      viewer.managedDepartmentId !== null &&
      archiveScope.departmentId === viewer.managedDepartmentId
    );
  }

  return false;
}

/**
 * Checks whether the viewer may edit/manage a target member's role or assignment.
 * Only team_captain has organization/role management preview, and self-promotion
 * or editing equal/higher roles is strictly blocked.
 */
export function canModifyMemberOrganization(
  viewer: AccessViewer,
  target: MemberOrganizationAssignment
): boolean {
  if (viewer.role !== "team_captain") {
    return false;
  }
  if (viewer.id === target.memberId) {
    return false; // Prevent self-modification / self-promotion
  }
  return ROLE_HIERARCHY_RANK[target.role] < ROLE_HIERARCHY_RANK[viewer.role];
}
