import type { AvatarConfiguration } from "@/src/features/avatar/types/avatar";
import {
  calculateDurationMinutes,
  formatIsoDateLabel,
  formatIsoTime,
} from "@/src/features/captain/attendance/data/mock-attendance-records";
import type { EnrichedAttendanceRecord } from "@/src/features/captain/attendance/types/attendance-record";
import type { AuditLogRecord } from "@/src/features/captain/audit-logs/types/audit-log";
import type { CaptainMemberRecord } from "@/src/features/captain/members/types/member";
import { getReportingDateKey } from "@/src/features/captain/reports/utils/report-calculations";
import type { DemoNotification } from "@/src/features/notifications/types/notification";
import {
  getDepartmentName,
  getUnitName,
} from "@/src/features/organization/data/mock-organization";
import type { AccessViewer } from "@/src/features/organization/types/organization";
import type {
  AttendanceCorrectionRequest,
  AttendanceCorrectionSnapshot,
  CorrectAttendanceRecordInput,
  InspectAttendanceDetailsInput,
  ResolveCorrectionRequestInput,
} from "@/src/features/organization/types/shared-foundation";
import {
  canViewMemberAttendance,
  canViewMemberIdAttendance,
  isActiveAuthorizedViewer,
  type MemberAssignmentLookup,
} from "@/src/features/organization/utils/access-scope";
import {
  createSyntheticAuditEntry,
  memberRecordToAssignment,
} from "@/src/features/organization/utils/roster-state-helpers";

const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const CLOCK_TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export type RoutineDayStatus = "completed" | "needs_review";

/**
 * Privacy-focused routine attendance row for Team Captain's default /captain/attendance table.
 * Strictly excludes timestamps, durations, session counts, rankings, and coin data.
 */
export interface RoutineAttendanceDayRow {
  readonly key: string;
  readonly memberId: string;
  readonly memberFullName: string;
  readonly memberAvatar: AvatarConfiguration;
  readonly departmentId: string;
  readonly departmentName: string;
  readonly unitIds: readonly string[];
  readonly unitNames: readonly string[];
  readonly dateKey: string;
  readonly dateLabel: string;
  readonly dayStatus: RoutineDayStatus;
  readonly hasNeedsReview: boolean;
  readonly hasPendingCorrectionRequest: boolean;
}

export interface AttendanceInspectionData {
  readonly targetMemberId: string;
  readonly targetMemberName: string;
  readonly targetMemberAvatar: AvatarConfiguration;
  readonly departmentName: string;
  readonly dateKey: string;
  readonly dateLabel: string;
  readonly records: readonly EnrichedAttendanceRecord[];
  readonly inspectedAt: string;
  readonly note: string | null;
}

export interface AttendanceInspectionTransition {
  readonly ok: boolean;
  readonly error?: string;
  readonly data?: AttendanceInspectionData;
  readonly auditEntry?: AuditLogRecord;
}

export interface AttendanceCorrectionTransition {
  readonly ok: boolean;
  readonly error?: string;
  readonly nextRecords: readonly EnrichedAttendanceRecord[];
  readonly updatedRecord?: EnrichedAttendanceRecord;
  readonly auditEntry?: AuditLogRecord;
  readonly notification?: {
    readonly memberId: string;
    readonly item: DemoNotification;
  };
}

export interface CorrectionRequestResolutionTransition {
  readonly ok: boolean;
  readonly error?: string;
  readonly nextRequests: readonly AttendanceCorrectionRequest[];
  readonly nextRecords: readonly EnrichedAttendanceRecord[];
  readonly resolvedRequest?: AttendanceCorrectionRequest;
  readonly auditEntry?: AuditLogRecord;
  readonly notification?: {
    readonly memberId: string;
    readonly item: DemoNotification;
  };
}

export function isValidCalendarDateKey(dateKey: string): boolean {
  if (!DATE_KEY_PATTERN.test(dateKey)) {
    return false;
  }
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() + 1 === m &&
    dt.getUTCDate() === d
  );
}

function addOneDayToDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + 1));
  const year = dt.getUTCFullYear();
  const month = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const day = String(dt.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatStatusLabel(
  status: EnrichedAttendanceRecord["status"]
): string {
  if (status === "completed") return "Tamamlandı";
  if (status === "needs_review") return "Çıkış Eksik";
  return "Aktif";
}

function formatSessionWindowLabel(params: {
  checkInAt: string;
  checkOutAt: string | null;
  status: EnrichedAttendanceRecord["status"];
}): string {
  const inTime = formatIsoTime(params.checkInAt);
  const outTime = params.checkOutAt ? formatIsoTime(params.checkOutAt) : "—";
  const crossesMidnight =
    params.checkOutAt !== null &&
    params.checkInAt.slice(0, 10) !== params.checkOutAt.slice(0, 10);
  const outSuffix = crossesMidnight ? " (+1 gün)" : "";
  return `${inTime} – ${outTime}${outSuffix} (${formatStatusLabel(params.status)})`;
}

function buildSnapshot(
  record: Pick<EnrichedAttendanceRecord, "checkInAt" | "checkOutAt" | "status">
): AttendanceCorrectionSnapshot {
  return {
    checkInAt: record.checkInAt,
    checkOutAt: record.checkOutAt,
    status: record.status,
  };
}

/**
 * Builds day-based, privacy-focused routine rows for Team Captain's /captain/attendance view.
 * Multiple sessions on the same Europe/Istanbul calendar day collapse into one row without
 * exposing timestamps, durations, or session counts.
 */
export function buildRoutineAttendanceDayRows(params: {
  viewer: AccessViewer | null;
  attendanceRecords: readonly EnrichedAttendanceRecord[];
  roster: readonly CaptainMemberRecord[];
  correctionRequests: readonly AttendanceCorrectionRequest[];
  lookupAssignment: MemberAssignmentLookup;
}): RoutineAttendanceDayRow[] {
  const {
    viewer,
    attendanceRecords,
    roster,
    correctionRequests,
    lookupAssignment,
  } = params;

  if (!isActiveAuthorizedViewer(viewer) || viewer.role !== "team_captain") {
    return [];
  }

  const rosterById = new Map(roster.map((m) => [m.id, m]));
  const pendingRequestKeys = new Set(
    correctionRequests
      .filter((req) => req.status === "pending")
      .map((req) => `${req.memberId}::${req.dateKey}`)
  );

  const grouped = new Map<
    string,
    {
      memberId: string;
      memberFullName: string;
      memberAvatar: AvatarConfiguration;
      dateKey: string;
      dateLabel: string;
      hasCompleted: boolean;
      hasNeedsReview: boolean;
    }
  >();

  for (const record of attendanceRecords) {
    // Routine Team Captain attendance excludes active live sessions so per-member
    // live workshop presence of hidden/unset participants is never exposed.
    if (record.status === "active") {
      continue;
    }
    if (!canViewMemberIdAttendance(viewer, record.memberId, lookupAssignment)) {
      continue;
    }
    const reportingDateKey = getReportingDateKey(record);
    const key = `${record.memberId}::${reportingDateKey}`;
    const rosterMember = rosterById.get(record.memberId);
    const existing = grouped.get(key);

    if (existing) {
      if (record.status === "completed") existing.hasCompleted = true;
      if (record.status === "needs_review") existing.hasNeedsReview = true;
    } else {
      grouped.set(key, {
        memberId: record.memberId,
        memberFullName: rosterMember?.fullName ?? record.memberFullName,
        memberAvatar: rosterMember?.avatar ?? record.memberAvatar,
        dateKey: reportingDateKey,
        dateLabel: formatIsoDateLabel(`${reportingDateKey}T12:00:00+03:00`),
        hasCompleted: record.status === "completed",
        hasNeedsReview: record.status === "needs_review",
      });
    }
  }

  return Array.from(grouped.entries())
    .map(([key, entry]) => {
      const assignment = lookupAssignment(entry.memberId);
      const dayStatus: RoutineDayStatus = entry.hasCompleted
        ? "completed"
        : "needs_review";

      return {
        key,
        memberId: entry.memberId,
        memberFullName: entry.memberFullName,
        memberAvatar: entry.memberAvatar,
        departmentId: assignment.departmentId,
        departmentName: getDepartmentName(assignment.departmentId),
        unitIds: assignment.unitIds,
        unitNames: assignment.unitIds.map(getUnitName),
        dateKey: entry.dateKey,
        dateLabel: entry.dateLabel,
        dayStatus,
        hasNeedsReview: entry.hasNeedsReview,
        hasPendingCorrectionRequest: pendingRequestKeys.has(key),
      };
    })
    .sort((a, b) => {
      const dateDiff = b.dateKey.localeCompare(a.dateKey);
      if (dateDiff !== 0) return dateDiff;
      return a.memberFullName.localeCompare(b.memberFullName, "tr-TR");
    });
}

/**
 * Authorized, targeted detailed attendance inspection (REV.05 amended).
 * - Strictly team_captain only (active & authorized).
 * - Validates selected member and date inside the shared action layer.
 * - Optional note (never required, never fabricated when empty).
 * - Automatically appends an attendance_detail_accessed audit entry.
 * - Never creates a member notification.
 * - Reveals ONLY the selected member's attendance sessions for the selected date.
 */
export function inspectMemberDateAttendance(params: {
  actor: AccessViewer | null;
  actorName: string;
  roster: readonly CaptainMemberRecord[];
  attendanceRecords: readonly EnrichedAttendanceRecord[];
  input: InspectAttendanceDetailsInput;
  nextSequence: number;
}): AttendanceInspectionTransition {
  const {
    actor,
    actorName,
    roster,
    attendanceRecords,
    input,
    nextSequence,
  } = params;

  if (!isActiveAuthorizedViewer(actor) || actor.role !== "team_captain") {
    return {
      ok: false,
      error: "Detaylı yoklama inceleme yetkisi yalnızca aktif Takım Kaptanına aittir.",
    };
  }

  const target = roster.find((member) => member.id === input.targetMemberId);
  if (!target) {
    return { ok: false, error: "Seçilen üye bulunamadı." };
  }

  if (!canViewMemberAttendance(actor, memberRecordToAssignment(target))) {
    return {
      ok: false,
      error: "Bu üyenin yoklama detaylarını inceleme yetkiniz yok.",
    };
  }

  if (!isValidCalendarDateKey(input.dateKey)) {
    return { ok: false, error: "Geçerli bir yoklama tarihi seçilmelidir." };
  }

  const trimmedNote = (input.note ?? "").trim();
  const dateLabel = formatIsoDateLabel(`${input.dateKey}T12:00:00+03:00`);

  const scopedRecords = attendanceRecords
    .filter(
      (record) =>
        record.memberId === target.id &&
        getReportingDateKey(record) === input.dateKey
    )
    .sort((a, b) => a.checkInAt.localeCompare(b.checkInAt));

  const baseDescription = `${target.fullName} — ${dateLabel} tarihli yoklama detayları görüntülendi.`;
  const description = trimmedNote
    ? `${baseDescription} Not: ${trimmedNote}`
    : baseDescription;

  const auditEntry = createSyntheticAuditEntry({
    id: `audit-demo-${nextSequence}`,
    actorId: actor.id,
    actorName,
    actionType: "attendance_detail_accessed",
    targetType: "attendance",
    targetId: `${target.id}::${input.dateKey}`,
    targetLabel: target.fullName,
    description,
    sequenceNumber: nextSequence,
    targetMemberId: target.id,
    attendanceDateKey: input.dateKey,
    note: trimmedNote || null,
  });

  return {
    ok: true,
    data: {
      targetMemberId: target.id,
      targetMemberName: target.fullName,
      targetMemberAvatar: target.avatar,
      departmentName: getDepartmentName(target.departmentId),
      dateKey: input.dateKey,
      dateLabel,
      records: scopedRecords,
      inspectedAt: auditEntry.createdAt,
      note: trimmedNote || null,
    },
    auditEntry,
  };
}

/**
 * Reason-gated attendance correction for active, authorized team_captain only.
 * - Requires a non-empty reason (corrections remain reason-gated).
 * - Blocks modifying currently active live workshop sessions.
 * - Validates HH:mm timestamps, chronology/positive duration, overlap against
 *   the member's other sessions, and rejects no-op changes.
 * - Does not enforce an arbitrary maximum duration cap (maximum session duration
 *   policy is deferred to Phase 06; coin adjustment policy is deferred to Phase 09).
 * - Never deletes attendance records permanently.
 * - Appends an audit entry with previous -> updated values and reason.
 * - Emits a single isolated notification to the affected member (unless suppressed by
 *   an encompassing request-approval flow to avoid duplicate notifications).
 */
export function correctAttendanceRecordInState(params: {
  actor: AccessViewer | null;
  actorName: string;
  roster: readonly CaptainMemberRecord[];
  attendanceRecords: readonly EnrichedAttendanceRecord[];
  input: CorrectAttendanceRecordInput;
  nextSequence: number;
  skipNotification?: boolean;
}): AttendanceCorrectionTransition {
  const {
    actor,
    actorName,
    roster,
    attendanceRecords,
    input,
    nextSequence,
    skipNotification = false,
  } = params;

  if (!isActiveAuthorizedViewer(actor) || actor.role !== "team_captain") {
    return {
      ok: false,
      error: "Yoklama kaydı düzeltme yetkisi yalnızca aktif Takım Kaptanına aittir.",
      nextRecords: attendanceRecords,
    };
  }

  const trimmedReason = input.reason.trim();
  if (!trimmedReason) {
    return {
      ok: false,
      error: "Yoklama düzeltmesi için kısa ve geçerli bir gerekçe gereklidir.",
      nextRecords: attendanceRecords,
    };
  }

  const target = attendanceRecords.find((r) => r.id === input.recordId);
  if (!target) {
    return {
      ok: false,
      error: "Düzeltilecek yoklama kaydı bulunamadı.",
      nextRecords: attendanceRecords,
    };
  }

  const member = roster.find((m) => m.id === target.memberId);
  if (member && !canViewMemberAttendance(actor, memberRecordToAssignment(member))) {
    return {
      ok: false,
      error: "Bu üyenin yoklama kaydını düzeltme yetkiniz yok.",
      nextRecords: attendanceRecords,
    };
  }

  if (target.status === "active") {
    return {
      ok: false,
      error:
        "Devam eden aktif atölye oturumu doğrudan düzeltilemez; önce çıkış tamamlanmalıdır.",
      nextRecords: attendanceRecords,
    };
  }

  const cleanCheckIn = input.checkInTime.trim();
  if (!CLOCK_TIME_PATTERN.test(cleanCheckIn)) {
    return {
      ok: false,
      error: "Geçerli bir giriş saati girin (SS:DD).",
      nextRecords: attendanceRecords,
    };
  }

  const dateKey = getReportingDateKey(target);
  const nextCheckInAt = `${dateKey}T${cleanCheckIn}:00+03:00`;

  let nextCheckOutAt: string | null = null;
  let nextCheckOutTime: string | null = null;
  let nextDurationMinutes: number | null = null;

  if (input.nextStatus === "completed") {
    const cleanCheckOut = (input.checkOutTime ?? "").trim();
    if (!CLOCK_TIME_PATTERN.test(cleanCheckOut)) {
      return {
        ok: false,
        error: "Tamamlanan kayıt için geçerli bir çıkış saati girin (SS:DD).",
        nextRecords: attendanceRecords,
      };
    }

    const checkOutDateKey = input.checkOutNextDay
      ? addOneDayToDateKey(dateKey)
      : dateKey;
    nextCheckOutAt = `${checkOutDateKey}T${cleanCheckOut}:00+03:00`;
    nextCheckOutTime = cleanCheckOut;

    const startMs = Date.parse(nextCheckInAt);
    const endMs = Date.parse(nextCheckOutAt);
    if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) {
      return {
        ok: false,
        error: "Çıkış saati giriş saatinden sonra olmalıdır.",
        nextRecords: attendanceRecords,
      };
    }

    const duration = calculateDurationMinutes(nextCheckInAt, nextCheckOutAt);
    if (duration === null || duration <= 0) {
      return {
        ok: false,
        error: "Geçerli bir oturum süresi hesaplanamadı.",
        nextRecords: attendanceRecords,
      };
    }

    nextDurationMinutes = duration;

    // Overlap check against other sessions for the same member
    for (const other of attendanceRecords) {
      if (other.id === target.id || other.memberId !== target.memberId) {
        continue;
      }
      const otherStart = Date.parse(other.checkInAt);
      if (Number.isNaN(otherStart)) continue;

      if (other.checkOutAt) {
        const otherEnd = Date.parse(other.checkOutAt);
        if (!Number.isNaN(otherEnd) && startMs < otherEnd && otherStart < endMs) {
          return {
            ok: false,
            error:
              "Düzeltilen saat aralığı üyenin başka bir oturumu ile çakışıyor.",
            nextRecords: attendanceRecords,
          };
        }
      } else if (otherStart >= startMs && otherStart < endMs) {
        return {
          ok: false,
          error:
            "Düzeltilen saat aralığı üyenin başka bir oturumu ile çakışıyor.",
          nextRecords: attendanceRecords,
        };
      }
    }
  } else {
    // needs_review strictly has null checkout
    nextCheckOutAt = null;
    nextCheckOutTime = null;
    nextDurationMinutes = null;
  }

  // No-op protection
  if (
    nextCheckInAt === target.checkInAt &&
    nextCheckOutAt === target.checkOutAt &&
    input.nextStatus === target.status
  ) {
    return {
      ok: false,
      error: "Kayıtta herhangi bir değişiklik yapılmadı.",
      nextRecords: attendanceRecords,
    };
  }

  const updatedRecord: EnrichedAttendanceRecord = {
    ...target,
    checkInAt: nextCheckInAt,
    checkOutAt: nextCheckOutAt,
    checkInTime: cleanCheckIn,
    checkOutTime: nextCheckOutTime,
    durationMinutes: nextDurationMinutes,
    status: input.nextStatus,
  };

  const nextRecords = attendanceRecords.map((r) =>
    r.id === target.id ? updatedRecord : r
  );

  const prevSummary = formatSessionWindowLabel(target);
  const nextSummary = formatSessionWindowLabel(updatedRecord);
  const dateLabel = formatIsoDateLabel(`${dateKey}T12:00:00+03:00`);
  const memberName = member?.fullName ?? target.memberFullName;

  const auditEntry = createSyntheticAuditEntry({
    id: `audit-demo-${nextSequence}`,
    actorId: actor.id,
    actorName,
    actionType: "attendance_corrected",
    targetType: "attendance",
    targetId: target.id,
    targetLabel: memberName,
    description: `${memberName} (${dateLabel}) yoklama kaydı "${prevSummary}" → "${nextSummary}" olarak düzeltildi. Gerekçe: ${trimmedReason}`,
    sequenceNumber: nextSequence,
    targetMemberId: target.memberId,
    attendanceDateKey: dateKey,
    note: trimmedReason,
  });

  const notification = skipNotification
    ? undefined
    : {
        memberId: target.memberId,
        item: {
          id: `demo-notif-att-corr-${nextSequence}`,
          category: "attendance_updates" as const,
          categoryLabel: "Yoklama Güncellemesi",
          title: "Yoklama Kaydın Güncellendi",
          body: `${dateLabel} tarihli yoklama kaydın Takım Kaptanı tarafından "${nextSummary}" olarak güncellendi. Gerekçe: ${trimmedReason}`,
          timeLabel: "Az önce",
          read: false,
          isSyntheticDemo: true as const,
        },
      };

  return {
    ok: true,
    nextRecords,
    updatedRecord,
    auditEntry,
    notification,
  };
}

/**
 * Reason-gated correction request acceptance / rejection for active team_captain only.
 * - Rejects duplicate resolution when status !== "pending".
 * - Requires a non-empty resolutionReason for both approve and reject.
 * - On approval, applies the validated attendance record correction (atomic check) and
 *   emits ONE unified notification to the affected member (no duplicate notification).
 * - On rejection, leaves attendance records untouched and emits ONE notification to
 *   the affected member.
 */
export function resolveAttendanceCorrectionRequestInState(params: {
  actor: AccessViewer | null;
  actorName: string;
  roster: readonly CaptainMemberRecord[];
  attendanceRecords: readonly EnrichedAttendanceRecord[];
  requests: readonly AttendanceCorrectionRequest[];
  input: ResolveCorrectionRequestInput;
  nextSequence: number;
}): CorrectionRequestResolutionTransition {
  const {
    actor,
    actorName,
    roster,
    attendanceRecords,
    requests,
    input,
    nextSequence,
  } = params;

  if (!isActiveAuthorizedViewer(actor) || actor.role !== "team_captain") {
    return {
      ok: false,
      error: "Düzeltme taleplerini sonuçlandırma yetkisi yalnızca aktif Takım Kaptanına aittir.",
      nextRequests: requests,
      nextRecords: attendanceRecords,
    };
  }

  const trimmedReason = input.resolutionReason.trim();
  if (!trimmedReason) {
    return {
      ok: false,
      error: "Talep kararı için kısa ve geçerli bir gerekçe gereklidir.",
      nextRequests: requests,
      nextRecords: attendanceRecords,
    };
  }

  const targetRequest = requests.find((req) => req.id === input.requestId);
  if (!targetRequest) {
    return {
      ok: false,
      error: "Düzeltme talebi bulunamadı.",
      nextRequests: requests,
      nextRecords: attendanceRecords,
    };
  }

  if (targetRequest.status !== "pending") {
    return {
      ok: false,
      error: "Bu düzeltme talebi daha önce sonuçlandırılmıştır.",
      nextRequests: requests,
      nextRecords: attendanceRecords,
    };
  }

  const member = roster.find((m) => m.id === targetRequest.memberId);
  const memberName = member?.fullName ?? targetRequest.memberId;
  const dateLabel = formatIsoDateLabel(`${targetRequest.dateKey}T12:00:00+03:00`);

  if (input.decision === "approved") {
    if (!input.correction) {
      return {
        ok: false,
        error: "Onaylanan talep için geçerli düzeltme değerleri gereklidir.",
        nextRequests: requests,
        nextRecords: attendanceRecords,
      };
    }

    const targetRecord = attendanceRecords.find(
      (r) => r.id === input.correction?.recordId
    );
    if (!targetRecord || targetRecord.memberId !== targetRequest.memberId) {
      return {
        ok: false,
        error: "Talep ile eşleşen yoklama kaydı bulunamadı.",
        nextRequests: requests,
        nextRecords: attendanceRecords,
      };
    }

    const originalSnapshot = buildSnapshot(targetRecord);
    const correctionOutcome = correctAttendanceRecordInState({
      actor,
      actorName,
      roster,
      attendanceRecords,
      input: {
        ...input.correction,
        reason: trimmedReason,
      },
      nextSequence,
      // Prevent duplicate member notification; send one unified approval notification below
      skipNotification: true,
    });

    if (!correctionOutcome.ok || !correctionOutcome.updatedRecord) {
      return {
        ok: false,
        error: correctionOutcome.error ?? "Yoklama düzeltmesi uygulanamadı.",
        nextRequests: requests,
        nextRecords: attendanceRecords,
      };
    }

    const correctedSnapshot = buildSnapshot(correctionOutcome.updatedRecord);
    const prevSummary = formatSessionWindowLabel(targetRecord);
    const nextSummary = formatSessionWindowLabel(correctionOutcome.updatedRecord);

    const auditEntry = createSyntheticAuditEntry({
      id: `audit-demo-${nextSequence}`,
      actorId: actor.id,
      actorName,
      actionType: "attendance_request_resolved",
      targetType: "attendance",
      targetId: targetRequest.id,
      targetLabel: memberName,
      description: `${memberName} (${dateLabel}) düzeltme talebi onaylandı: "${prevSummary}" → "${nextSummary}". Gerekçe: ${trimmedReason}`,
      sequenceNumber: nextSequence,
      targetMemberId: targetRequest.memberId,
      attendanceDateKey: targetRequest.dateKey,
      note: trimmedReason,
    });

    const resolvedRequest: AttendanceCorrectionRequest = {
      ...targetRequest,
      status: "approved",
      resolvedAt: auditEntry.createdAt,
      resolvedByActorId: actor.id,
      resolutionReason: trimmedReason,
      originalSnapshot,
      correctedSnapshot,
    };

    const nextRequests = requests.map((req) =>
      req.id === targetRequest.id ? resolvedRequest : req
    );

    const notification = {
      memberId: targetRequest.memberId,
      item: {
        id: `demo-notif-att-req-${nextSequence}`,
        category: "attendance_updates" as const,
        categoryLabel: "Yoklama Güncellemesi",
        title: "Yoklama Düzeltme Talebin Onaylandı",
        body: `${dateLabel} tarihli yoklama düzeltme talebin onaylandı ve kaydın "${nextSummary}" olarak güncellendi. Gerekçe: ${trimmedReason}`,
        timeLabel: "Az önce",
        read: false,
        isSyntheticDemo: true as const,
      },
    };

    return {
      ok: true,
      nextRequests,
      nextRecords: correctionOutcome.nextRecords,
      resolvedRequest,
      auditEntry,
      notification,
    };
  }

  // Rejection path: leaves attendance records untouched
  const auditEntry = createSyntheticAuditEntry({
    id: `audit-demo-${nextSequence}`,
    actorId: actor.id,
    actorName,
    actionType: "attendance_request_resolved",
    targetType: "attendance",
    targetId: targetRequest.id,
    targetLabel: memberName,
    description: `${memberName} (${dateLabel}) düzeltme talebi reddedildi (kayıt değiştirilmedi). Gerekçe: ${trimmedReason}`,
    sequenceNumber: nextSequence,
    targetMemberId: targetRequest.memberId,
    attendanceDateKey: targetRequest.dateKey,
    note: trimmedReason,
  });

  const resolvedRequest: AttendanceCorrectionRequest = {
    ...targetRequest,
    status: "rejected",
    resolvedAt: auditEntry.createdAt,
    resolvedByActorId: actor.id,
    resolutionReason: trimmedReason,
  };

  const nextRequests = requests.map((req) =>
    req.id === targetRequest.id ? resolvedRequest : req
  );

  const notification = {
    memberId: targetRequest.memberId,
    item: {
      id: `demo-notif-att-req-${nextSequence}`,
      category: "attendance_updates" as const,
      categoryLabel: "Yoklama Güncellemesi",
      title: "Yoklama Düzeltme Talebin Reddedildi",
      body: `${dateLabel} tarihli yoklama düzeltme talebin reddedildi. Gerekçe: ${trimmedReason}`,
      timeLabel: "Az önce",
      read: false,
      isSyntheticDemo: true as const,
    },
  };

  return {
    ok: true,
    nextRequests,
    nextRecords: attendanceRecords,
    resolvedRequest,
    auditEntry,
    notification,
  };
}

/**
 * Seeded synthetic demo correction requests for Team Captain review in REV.05.
 * Member-facing submission UI remains reserved for REV.07.
 */
export function createInitialDemoCorrectionRequests(): readonly AttendanceCorrectionRequest[] {
  return [
    {
      id: "req-demo-kaan-2026-11-30",
      memberId: "member-kaan",
      attendanceRecordId: "att-2026-11-30-member-kaan",
      dateKey: "2026-11-30",
      memberReason:
        "30 Kas akşamı çıkış QR taramasını yapmayı unuttum, atölyeden 20:30'da ayrıldım.",
      status: "pending",
      createdAt: "2026-12-01T09:40:00+03:00",
      resolvedAt: null,
      resolvedByActorId: null,
      resolutionReason: null,
      originalSnapshot: {
        checkInAt: "2026-11-30T18:04:00+03:00",
        checkOutAt: null,
        status: "needs_review",
      },
      correctedSnapshot: null,
    },
    {
      id: "req-demo-mert-2026-11-29",
      memberId: "member-mert",
      attendanceRecordId: "att-2026-11-29-member-mert",
      dateKey: "2026-11-29",
      memberReason:
        "29 Kas oturumundan 17:15'te ayrıldım, çıkış saatinin güncellenmesini rica ediyorum.",
      status: "pending",
      createdAt: "2026-11-30T11:15:00+03:00",
      resolvedAt: null,
      resolvedByActorId: null,
      resolutionReason: null,
      originalSnapshot: {
        checkInAt: "2026-11-29T14:00:00+03:00",
        checkOutAt: "2026-11-29T16:45:00+03:00",
        status: "completed",
      },
      correctedSnapshot: null,
    },
  ];
}
