import { DEFAULT_AVATAR_CONFIG } from "@/src/features/avatar/data/starter-items";
import type {
  AuditActionType,
  AuditLogRecord,
  AuditTargetType,
} from "@/src/features/captain/audit-logs/types/audit-log";
import type { CaptainMemberRecord } from "@/src/features/captain/members/types/member";
import {
  MOCK_DEPARTMENTS,
  getDepartmentName,
  getRoleLabel,
  getUnitName,
  getUnitsByDepartment,
} from "@/src/features/organization/data/mock-organization";
import type {
  AccessViewer,
  AccountDeactivationSource,
  MemberOrganizationAssignment,
  MemberRole,
} from "@/src/features/organization/types/organization";
import type {
  CreateRosterMemberInput,
  UpdateMemberStatusInput,
  UpdateMemberUnitsInput,
} from "@/src/features/organization/types/shared-foundation";
import {
  canDepartmentCaptainManageMember,
  canModifyMemberOrganization,
  isActiveAuthorizedViewer,
} from "@/src/features/organization/utils/access-scope";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DEMO_AUDIT_DATE_KEY = "2026-12-02";
const DEMO_AUDIT_DATE_LABEL = "2 Ara 2026";

export interface RosterTransitionResult {
  readonly ok: boolean;
  readonly error?: string;
  readonly nextRoster: readonly CaptainMemberRecord[];
  readonly createdMember?: CaptainMemberRecord;
  readonly auditEntry?: AuditLogRecord;
}

export function memberRecordToAssignment(
  member: Pick<
    CaptainMemberRecord,
    "id" | "departmentId" | "unitIds" | "role" | "managedDepartmentId"
  >
): MemberOrganizationAssignment {
  return {
    memberId: member.id,
    departmentId: member.departmentId,
    unitIds: member.unitIds,
    role: member.role,
    managedDepartmentId: member.managedDepartmentId,
  };
}

export function buildMemberAssignmentMap(
  roster: readonly CaptainMemberRecord[]
): ReadonlyMap<string, MemberOrganizationAssignment> {
  const map = new Map<string, MemberOrganizationAssignment>();
  for (const member of roster) {
    map.set(member.id, memberRecordToAssignment(member));
  }
  return map;
}

export function validateDepartmentUnitIds(
  departmentId: string,
  unitIds: readonly string[]
): { readonly ok: boolean; readonly sanitizedUnitIds: readonly string[]; readonly error?: string } {
  const validDept = MOCK_DEPARTMENTS.some((dept) => dept.id === departmentId);
  if (!validDept) {
    return {
      ok: false,
      sanitizedUnitIds: [],
      error: "Geçersiz departman seçimi.",
    };
  }

  const allowedUnitIdSet = new Set(
    getUnitsByDepartment(departmentId).map((unit) => unit.id)
  );
  const deduplicated: string[] = [];

  for (const unitId of unitIds) {
    if (!allowedUnitIdSet.has(unitId)) {
      return {
        ok: false,
        sanitizedUnitIds: [],
        error: "Seçilen birim bu departmana ait değil.",
      };
    }
    if (!deduplicated.includes(unitId)) {
      deduplicated.push(unitId);
    }
  }

  return { ok: true, sanitizedUnitIds: deduplicated };
}

export function createSyntheticAuditEntry(params: {
  id: string;
  actorId: string;
  actorName: string;
  actionType: AuditActionType;
  targetType: AuditTargetType;
  targetId: string;
  targetLabel: string;
  description: string;
  sequenceNumber: number;
  targetMemberId?: string;
  attendanceDateKey?: string;
  note?: string | null;
}): AuditLogRecord {
  const totalMinutes = 18 * 60 + 40 + (params.sequenceNumber % 90);
  const hh = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
  const mm = String(totalMinutes % 60).padStart(2, "0");
  const timeLabel = `${hh}:${mm}`;

  return {
    id: params.id,
    actorId: params.actorId,
    actorName: params.actorName,
    actionType: params.actionType,
    targetType: params.targetType,
    targetId: params.targetId,
    targetLabel: params.targetLabel,
    description: params.description,
    createdAt: `${DEMO_AUDIT_DATE_KEY}T${timeLabel}:00+03:00`,
    dateKey: DEMO_AUDIT_DATE_KEY,
    dateLabel: DEMO_AUDIT_DATE_LABEL,
    timeLabel,
    ...(params.targetMemberId !== undefined
      ? { targetMemberId: params.targetMemberId }
      : {}),
    ...(params.attendanceDateKey !== undefined
      ? { attendanceDateKey: params.attendanceDateKey }
      : {}),
    ...(params.note !== undefined ? { note: params.note } : {}),
  };
}

/**
 * Guarded roster member creation shared across team_captain and (in REV.04) department_captain.
 * - team_captain: may add member or department_captain to any valid department.
 * - department_captain: restricted strictly to own managedDepartmentId and role "member".
 * - Enforces duplicate email rejection, department/unit integrity, and zero password fields.
 */
export function addMemberToRoster(params: {
  roster: readonly CaptainMemberRecord[];
  actor: AccessViewer | null;
  actorName: string;
  input: CreateRosterMemberInput;
  nextSequence: number;
}): RosterTransitionResult {
  const { roster, actor, actorName, input, nextSequence } = params;

  if (!isActiveAuthorizedViewer(actor)) {
    return { ok: false, error: "Yetkisiz işlem.", nextRoster: roster };
  }

  const isTeamCaptain = actor.role === "team_captain";
  const isDeptCaptain =
    actor.role === "department_captain" && actor.managedDepartmentId !== null;

  if (!isTeamCaptain && !isDeptCaptain) {
    return {
      ok: false,
      error: "Bu rol yeni üye ekleme yetkisine sahip değildir.",
      nextRoster: roster,
    };
  }

  const trimmedName = input.fullName.trim();
  const trimmedEmail = input.email.trim().toLowerCase();

  if (!trimmedName) {
    return { ok: false, error: "Ad soyad alanı gereklidir.", nextRoster: roster };
  }

  if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail)) {
    return {
      ok: false,
      error: "Geçerli bir ekip e-posta adresi girin (örn. ad.soyad@example.com).",
      nextRoster: roster,
    };
  }

  const emailExists = roster.some(
    (member) => member.email.toLowerCase() === trimmedEmail
  );
  if (emailExists) {
    return {
      ok: false,
      error: "Bu e-posta adresi üye listesinde zaten mevcut.",
      nextRoster: roster,
    };
  }

  // Enforce strict department & role boundaries
  const targetDepartmentId = isDeptCaptain
    ? (actor.managedDepartmentId as string)
    : input.departmentId;

  if (isDeptCaptain && input.departmentId !== targetDepartmentId) {
    return {
      ok: false,
      error: "Departman kaptanı yalnızca kendi departmanına üye ekleyebilir.",
      nextRoster: roster,
    };
  }

  const requestedRole: MemberRole = input.role ?? "member";
  if (isDeptCaptain && requestedRole !== "member") {
    return {
      ok: false,
      error: "Departman kaptanı yalnızca standart Üye rolü atayabilir.",
      nextRoster: roster,
    };
  }

  if (requestedRole === "team_captain") {
    return {
      ok: false,
      error: "Takım Kaptanı rolü bu arayüzden atanamaz.",
      nextRoster: roster,
    };
  }

  const unitCheck = validateDepartmentUnitIds(targetDepartmentId, input.unitIds);
  if (!unitCheck.ok) {
    return { ok: false, error: unitCheck.error, nextRoster: roster };
  }

  const createdMember: CaptainMemberRecord = {
    id: `member-preview-${nextSequence}`,
    fullName: trimmedName,
    email: trimmedEmail,
    departmentId: targetDepartmentId,
    unitIds: unitCheck.sanitizedUnitIds,
    role: requestedRole,
    managedDepartmentId:
      requestedRole === "department_captain" ? targetDepartmentId : null,
    accountStatus: "active",
    deactivationSource: "none",
    deactivationReason: null,
    avatar: DEFAULT_AVATAR_CONFIG,
  };

  const auditEntry = createSyntheticAuditEntry({
    id: `audit-demo-${nextSequence}`,
    actorId: actor.id,
    actorName,
    actionType: "member_created",
    targetType: "member",
    targetId: createdMember.id,
    targetLabel: createdMember.fullName,
    description: `${getDepartmentName(targetDepartmentId)} departmanına "${getRoleLabel(createdMember.role)}" rolüyle davetli üye eklendi (geçici demo önizlemesi).`,
    sequenceNumber: nextSequence,
  });

  return {
    ok: true,
    nextRoster: [createdMember, ...roster],
    createdMember,
    auditEntry,
  };
}

/**
 * Guarded role update: strictly team_captain only, blocks self-edit and escalation to team_captain.
 */
export function updateMemberRoleInRoster(params: {
  roster: readonly CaptainMemberRecord[];
  actor: AccessViewer | null;
  actorName: string;
  targetMemberId: string;
  nextRole: MemberRole;
  nextSequence: number;
}): RosterTransitionResult {
  const { roster, actor, actorName, targetMemberId, nextRole, nextSequence } =
    params;

  if (!isActiveAuthorizedViewer(actor) || actor.role !== "team_captain") {
    return {
      ok: false,
      error: "Rol değişikliği yalnızca Takım Kaptanı tarafından yapılabilir.",
      nextRoster: roster,
    };
  }

  if (nextRole === "team_captain") {
    return {
      ok: false,
      error: "Takım Kaptanı rolüne terfi bu arayüzden yapılamaz.",
      nextRoster: roster,
    };
  }

  const target = roster.find((member) => member.id === targetMemberId);
  if (!target) {
    return { ok: false, error: "Üye bulunamadı.", nextRoster: roster };
  }

  if (!canModifyMemberOrganization(actor, memberRecordToAssignment(target))) {
    return {
      ok: false,
      error: "Kendi hesabınızın veya korumalı rollerin yetkisi değiştirilemez.",
      nextRoster: roster,
    };
  }

  if (target.role === nextRole) {
    return { ok: true, nextRoster: roster };
  }

  const nextRoster = roster.map((member) =>
    member.id === targetMemberId
      ? {
          ...member,
          role: nextRole,
          managedDepartmentId:
            nextRole === "department_captain" ? member.departmentId : null,
        }
      : member
  );

  const auditEntry = createSyntheticAuditEntry({
    id: `audit-demo-${nextSequence}`,
    actorId: actor.id,
    actorName,
    actionType: "member_role_updated",
    targetType: "member",
    targetId: target.id,
    targetLabel: target.fullName,
    description: `${target.fullName} rolü "${getRoleLabel(target.role)}" → "${getRoleLabel(nextRole)}" olarak güncellendi (geçici demo önizlemesi).`,
    sequenceNumber: nextSequence,
  });

  return { ok: true, nextRoster, auditEntry };
}

/**
 * Guarded unit membership update for team_captain (any subordinate) and
 * department_captain (ordinary member in own managed department only).
 * Supports an optional note and always logs previous -> updated unit assignments.
 */
export function updateMemberUnitsInRoster(params: {
  roster: readonly CaptainMemberRecord[];
  actor: AccessViewer | null;
  actorName: string;
  targetMemberId: string;
  input: UpdateMemberUnitsInput;
  nextSequence: number;
}): RosterTransitionResult {
  const { roster, actor, actorName, targetMemberId, input, nextSequence } =
    params;

  if (!isActiveAuthorizedViewer(actor)) {
    return { ok: false, error: "Yetkisiz işlem.", nextRoster: roster };
  }

  const trimmedNote = (input.note ?? "").trim();

  const target = roster.find((member) => member.id === targetMemberId);
  if (!target) {
    return { ok: false, error: "Üye bulunamadı.", nextRoster: roster };
  }

  const assignment = memberRecordToAssignment(target);
  const allowed =
    actor.role === "team_captain"
      ? canModifyMemberOrganization(actor, assignment)
      : canDepartmentCaptainManageMember(
          actor,
          { ...assignment, deactivationSource: target.deactivationSource },
          "update_units"
        );

  if (!allowed) {
    return {
      ok: false,
      error: "Bu üyenin birim üyeliklerini güncelleme yetkiniz yok.",
      nextRoster: roster,
    };
  }

  const unitCheck = validateDepartmentUnitIds(
    target.departmentId,
    input.nextUnitIds
  );
  if (!unitCheck.ok) {
    return { ok: false, error: unitCheck.error, nextRoster: roster };
  }

  const prevUnitsLabel =
    target.unitIds.length > 0
      ? target.unitIds.map(getUnitName).join(", ")
      : "Birimsiz";
  const nextUnitsLabel =
    unitCheck.sanitizedUnitIds.length > 0
      ? unitCheck.sanitizedUnitIds.map(getUnitName).join(", ")
      : "Birimsiz";

  const nextRoster = roster.map((member) =>
    member.id === targetMemberId
      ? { ...member, unitIds: unitCheck.sanitizedUnitIds }
      : member
  );

  const baseDescription = `${target.fullName} birim üyelikleri "${prevUnitsLabel}" → "${nextUnitsLabel}" olarak güncellendi.`;
  const description = trimmedNote
    ? `${baseDescription} Not: ${trimmedNote}`
    : baseDescription;

  const auditEntry = createSyntheticAuditEntry({
    id: `audit-demo-${nextSequence}`,
    actorId: actor.id,
    actorName,
    actionType: "member_units_updated",
    targetType: "member",
    targetId: target.id,
    targetLabel: target.fullName,
    description,
    sequenceNumber: nextSequence,
  });

  return { ok: true, nextRoster, auditEntry };
}

/**
 * Guarded account activation/deactivation preserving attendance history.
 * - Optional note for routine department_captain activation/deactivation.
 * - Mandatory reason preserved for team_captain status changes and security deactivations.
 * - Prevents self-deactivation.
 * - Prevents department_captain from modifying captains, cross-department members,
 *   or overriding security-related deactivation performed by a team_captain.
 */
export function updateMemberStatusInRoster(params: {
  roster: readonly CaptainMemberRecord[];
  actor: AccessViewer | null;
  actorName: string;
  targetMemberId: string;
  input: UpdateMemberStatusInput;
  nextSequence: number;
}): RosterTransitionResult {
  const { roster, actor, actorName, targetMemberId, input, nextSequence } =
    params;

  if (!isActiveAuthorizedViewer(actor)) {
    return { ok: false, error: "Yetkisiz işlem.", nextRoster: roster };
  }

  const trimmedNote = (input.note ?? input.reason ?? "").trim();
  const requiresMandatoryReason =
    actor.role === "team_captain" || Boolean(input.isSecurityDeactivation);

  if (requiresMandatoryReason && !trimmedNote) {
    return {
      ok: false,
      error: "Hesap durumu değişikliği için geçerli bir gerekçe gereklidir.",
      nextRoster: roster,
    };
  }

  const target = roster.find((member) => member.id === targetMemberId);
  if (!target) {
    return { ok: false, error: "Üye bulunamadı.", nextRoster: roster };
  }

  if (actor.id === target.id) {
    return {
      ok: false,
      error: "Kendi hesabınızı bu yönetim ekranından pasifleştiremezsiniz.",
      nextRoster: roster,
    };
  }

  const assignment = memberRecordToAssignment(target);
  const actionKind = input.nextStatus === "active" ? "activate" : "deactivate";

  const allowed =
    actor.role === "team_captain"
      ? canModifyMemberOrganization(actor, assignment)
      : canDepartmentCaptainManageMember(
          actor,
          { ...assignment, deactivationSource: target.deactivationSource },
          actionKind
        );

  if (!allowed) {
    const isSecurityLock =
      actor.role === "department_captain" &&
      input.nextStatus === "active" &&
      target.deactivationSource === "team_captain_security";

    return {
      ok: false,
      error: isSecurityLock
        ? "Takım Kaptanı tarafından güvenlik gerekçesiyle pasifleştirilen bir hesap departman kaptanı tarafından yeniden aktifleştirilemez."
        : "Bu üyenin hesap durumunu değiştirme yetkiniz yok.",
      nextRoster: roster,
    };
  }

  if (target.accountStatus === input.nextStatus) {
    return {
      ok: false,
      error: "Üye zaten seçilen hesap durumunda.",
      nextRoster: roster,
    };
  }

  const prevStatusLabel =
    target.accountStatus === "active" ? "Aktif" : "Pasif";
  const nextStatusLabel = input.nextStatus === "active" ? "Aktif" : "Pasif";
  const nextDeactivationSource: AccountDeactivationSource =
    input.nextStatus === "active"
      ? "none"
      : actor.role === "team_captain"
        ? input.isSecurityDeactivation
          ? "team_captain_security"
          : "team_captain_standard"
        : "department_captain";

  const nextRoster = roster.map((member) =>
    member.id === targetMemberId
      ? {
          ...member,
          accountStatus: input.nextStatus,
          deactivationSource: nextDeactivationSource,
          deactivationReason:
            input.nextStatus === "inactive" ? trimmedNote || null : null,
        }
      : member
  );

  const baseDescription = `${target.fullName} hesap durumu "${prevStatusLabel}" → "${nextStatusLabel}" olarak güncellendi.`;
  const noteSuffix = trimmedNote
    ? requiresMandatoryReason
      ? ` Gerekçe: ${trimmedNote}`
      : ` Not: ${trimmedNote}`
    : "";

  const auditEntry = createSyntheticAuditEntry({
    id: `audit-demo-${nextSequence}`,
    actorId: actor.id,
    actorName,
    actionType: "member_status_updated",
    targetType: "member",
    targetId: target.id,
    targetLabel: target.fullName,
    description: `${baseDescription}${noteSuffix}`,
    sequenceNumber: nextSequence,
  });

  return { ok: true, nextRoster, auditEntry };
}
