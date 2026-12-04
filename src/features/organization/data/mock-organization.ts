import type {
  MemberOrganizationAssignment,
  MemberRole,
  OrganizationDepartment,
  OrganizationUnit,
} from "@/src/features/organization/types/organization";

export const ROLE_LABELS: Record<MemberRole, string> = {
  member: "Üye",
  unit_captain: "Birim Kaptanı",
  department_captain: "Departman Kaptanı",
  team_captain: "Takım Kaptanı",
};

export const ROLE_HIERARCHY_RANK: Record<MemberRole, number> = {
  member: 0,
  unit_captain: 1,
  department_captain: 2,
  team_captain: 3,
};

export function isCaptainRole(role: MemberRole): boolean {
  return role !== "member";
}

export function getRoleLabel(role: MemberRole): string {
  return ROLE_LABELS[role];
}

/**
 * Dynamic organization departments.
 * "Yazılım" reflects confirmed structure; other departments are clearly
 * marked as synthetic placeholder departments pending final team confirmation.
 */
export const MOCK_DEPARTMENTS: readonly OrganizationDepartment[] = Object.freeze([
  {
    id: "dept-yazilim",
    name: "Yazılım",
    isSyntheticPlaceholder: false,
  },
  {
    id: "dept-donanim-ornek",
    name: "Donanım (Örnek)",
    isSyntheticPlaceholder: true,
  },
  {
    id: "dept-organizasyon-ornek",
    name: "Organizasyon (Örnek)",
    isSyntheticPlaceholder: true,
  },
]);

/**
 * Dynamic units belonging to departments.
 * Confirmed Yazılım units: Web, Oyun, Otonom.
 */
export const MOCK_UNITS: readonly OrganizationUnit[] = Object.freeze([
  {
    id: "unit-web",
    departmentId: "dept-yazilim",
    name: "Web",
    isSyntheticPlaceholder: false,
  },
  {
    id: "unit-oyun",
    departmentId: "dept-yazilim",
    name: "Oyun",
    isSyntheticPlaceholder: false,
  },
  {
    id: "unit-otonom",
    departmentId: "dept-yazilim",
    name: "Otonom",
    isSyntheticPlaceholder: false,
  },
  {
    id: "unit-elektronik-ornek",
    departmentId: "dept-donanim-ornek",
    name: "Elektronik (Örnek)",
    isSyntheticPlaceholder: true,
  },
  {
    id: "unit-mekanik-ornek",
    departmentId: "dept-donanim-ornek",
    name: "Mekanik (Örnek)",
    isSyntheticPlaceholder: true,
  },
  {
    id: "unit-iletisim-ornek",
    departmentId: "dept-organizasyon-ornek",
    name: "İletişim (Örnek)",
    isSyntheticPlaceholder: true,
  },
]);

/**
 * Canonical single-account organizational assignments for all 24 synthetic members.
 * Covers all required test archetypes:
 * - Web-only member: Arda K. (member-arda)
 * - Web + Oyun multi-unit member: Lidya Su (member-lidya)
 * - Oyun-only member: Ece Y. (member-ece)
 * - Otonom-only member: Selin A. (member-selin)
 * - Yazılım member without unit assignment: Kerem B. (member-kerem)
 * - Other department member: Can Ö. (member-can, Donanım Örnek)
 * - Peer unit captain sharing Web unit: Elif N. (Oyun captain also in Web)
 * - Unit captain (Web): Mert D. (member-mert)
 * - Department captain (Yazılım): Zeynep T. (member-zeynep)
 * - Team captain: Ayşe M. (member-ayse)
 */
export const MOCK_MEMBER_ASSIGNMENTS: Readonly<
  Record<string, MemberOrganizationAssignment>
> = Object.freeze({
  "member-lidya": {
    memberId: "member-lidya",
    departmentId: "dept-yazilim",
    unitIds: ["unit-web", "unit-oyun"],
    role: "member",
    managedUnitId: null,
    managedDepartmentId: null,
  },
  "member-arda": {
    memberId: "member-arda",
    departmentId: "dept-yazilim",
    unitIds: ["unit-web"],
    role: "member",
    managedUnitId: null,
    managedDepartmentId: null,
  },
  "member-ece": {
    memberId: "member-ece",
    departmentId: "dept-yazilim",
    unitIds: ["unit-oyun"],
    role: "member",
    managedUnitId: null,
    managedDepartmentId: null,
  },
  "member-mert": {
    memberId: "member-mert",
    departmentId: "dept-yazilim",
    unitIds: ["unit-web"],
    role: "unit_captain",
    managedUnitId: "unit-web",
    managedDepartmentId: null,
  },
  "member-selin": {
    memberId: "member-selin",
    departmentId: "dept-yazilim",
    unitIds: ["unit-otonom"],
    role: "member",
    managedUnitId: null,
    managedDepartmentId: null,
  },
  "member-kerem": {
    memberId: "member-kerem",
    departmentId: "dept-yazilim",
    unitIds: [],
    role: "member",
    managedUnitId: null,
    managedDepartmentId: null,
  },
  "member-zeynep": {
    memberId: "member-zeynep",
    departmentId: "dept-yazilim",
    unitIds: ["unit-otonom"],
    role: "department_captain",
    managedUnitId: null,
    managedDepartmentId: "dept-yazilim",
  },
  "member-can": {
    memberId: "member-can",
    departmentId: "dept-donanim-ornek",
    unitIds: ["unit-elektronik-ornek"],
    role: "member",
    managedUnitId: null,
    managedDepartmentId: null,
  },
  "member-deniz": {
    memberId: "member-deniz",
    departmentId: "dept-donanim-ornek",
    unitIds: ["unit-mekanik-ornek"],
    role: "department_captain",
    managedUnitId: null,
    managedDepartmentId: "dept-donanim-ornek",
  },
  "member-burak": {
    memberId: "member-burak",
    departmentId: "dept-donanim-ornek",
    unitIds: ["unit-elektronik-ornek"],
    role: "unit_captain",
    managedUnitId: "unit-elektronik-ornek",
    managedDepartmentId: null,
  },
  "member-elif": {
    memberId: "member-elif",
    departmentId: "dept-yazilim",
    unitIds: ["unit-oyun", "unit-web"],
    role: "unit_captain",
    managedUnitId: "unit-oyun",
    managedDepartmentId: null,
  },
  "member-emre": {
    memberId: "member-emre",
    departmentId: "dept-yazilim",
    unitIds: ["unit-web"],
    role: "member",
    managedUnitId: null,
    managedDepartmentId: null,
  },
  "member-ayse": {
    memberId: "member-ayse",
    departmentId: "dept-organizasyon-ornek",
    unitIds: [],
    role: "team_captain",
    managedUnitId: null,
    managedDepartmentId: null,
  },
  "member-yusuf": {
    memberId: "member-yusuf",
    departmentId: "dept-donanim-ornek",
    unitIds: [],
    role: "member",
    managedUnitId: null,
    managedDepartmentId: null,
  },
  "member-defne": {
    memberId: "member-defne",
    departmentId: "dept-donanim-ornek",
    unitIds: ["unit-mekanik-ornek"],
    role: "member",
    managedUnitId: null,
    managedDepartmentId: null,
  },
  "member-kaan": {
    memberId: "member-kaan",
    departmentId: "dept-yazilim",
    unitIds: ["unit-otonom"],
    role: "unit_captain",
    managedUnitId: "unit-otonom",
    managedDepartmentId: null,
  },
  "member-melis": {
    memberId: "member-melis",
    departmentId: "dept-yazilim",
    unitIds: ["unit-web"],
    role: "member",
    managedUnitId: null,
    managedDepartmentId: null,
  },
  "member-onur": {
    memberId: "member-onur",
    departmentId: "dept-donanim-ornek",
    unitIds: ["unit-elektronik-ornek"],
    role: "member",
    managedUnitId: null,
    managedDepartmentId: null,
  },
  "member-sude": {
    memberId: "member-sude",
    departmentId: "dept-yazilim",
    unitIds: ["unit-oyun"],
    role: "member",
    managedUnitId: null,
    managedDepartmentId: null,
  },
  "member-baris": {
    memberId: "member-baris",
    departmentId: "dept-yazilim",
    unitIds: ["unit-otonom"],
    role: "member",
    managedUnitId: null,
    managedDepartmentId: null,
  },
  "member-irem": {
    memberId: "member-irem",
    departmentId: "dept-organizasyon-ornek",
    unitIds: ["unit-iletisim-ornek"],
    role: "member",
    managedUnitId: null,
    managedDepartmentId: null,
  },
  "member-tarik": {
    memberId: "member-tarik",
    departmentId: "dept-donanim-ornek",
    unitIds: ["unit-mekanik-ornek"],
    role: "member",
    managedUnitId: null,
    managedDepartmentId: null,
  },
  "member-naz": {
    memberId: "member-naz",
    departmentId: "dept-yazilim",
    unitIds: ["unit-web"],
    role: "member",
    managedUnitId: null,
    managedDepartmentId: null,
  },
  "member-tolga": {
    memberId: "member-tolga",
    departmentId: "dept-organizasyon-ornek",
    unitIds: ["unit-iletisim-ornek"],
    role: "member",
    managedUnitId: null,
    managedDepartmentId: null,
  },
});

const DEFAULT_ASSIGNMENT: MemberOrganizationAssignment = {
  memberId: "unknown",
  departmentId: "dept-yazilim",
  unitIds: [],
  role: "member",
  managedUnitId: null,
  managedDepartmentId: null,
};

export function getMemberAssignment(
  memberId: string
): MemberOrganizationAssignment {
  return (
    MOCK_MEMBER_ASSIGNMENTS[memberId] ?? {
      ...DEFAULT_ASSIGNMENT,
      memberId,
    }
  );
}

export function getDepartmentById(
  departmentId: string
): OrganizationDepartment | undefined {
  return MOCK_DEPARTMENTS.find((dept) => dept.id === departmentId);
}

export function getDepartmentName(departmentId: string): string {
  return getDepartmentById(departmentId)?.name ?? departmentId;
}

export function getUnitById(unitId: string): OrganizationUnit | undefined {
  return MOCK_UNITS.find((unit) => unit.id === unitId);
}

export function getUnitName(unitId: string): string {
  return getUnitById(unitId)?.name ?? unitId;
}

export function getUnitsByDepartment(
  departmentId: string
): readonly OrganizationUnit[] {
  return MOCK_UNITS.filter((unit) => unit.departmentId === departmentId);
}
