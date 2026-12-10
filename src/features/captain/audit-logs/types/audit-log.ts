export type AuditActionType =
  | "member_created"
  | "member_role_updated"
  | "member_units_updated"
  | "member_status_updated"
  | "attendance_detail_accessed"
  | "attendance_corrected"
  | "attendance_request_resolved"
  | "qr_renewed"
  | "monthly_report_generated"
  | "report_archived"
  | "captain_settings_updated";

export type AuditActionFilter = "all" | AuditActionType;

export type AuditTargetType =
  | "member"
  | "attendance"
  | "qr"
  | "report"
  | "settings";

/**
 * Strongly typed synthetic captain audit log record.
 * Strictly excludes credentials, auth tokens, QR secrets, and GPS coordinates.
 */
export interface AuditLogRecord {
  readonly id: string;
  readonly actorId: string;
  readonly actorName: string;
  readonly actionType: AuditActionType;
  readonly targetType: AuditTargetType;
  readonly targetId: string;
  readonly targetLabel: string;
  readonly description: string;
  readonly createdAt: string;
  readonly dateKey: string;
  readonly dateLabel: string;
  readonly timeLabel: string;
  /** Optional structured audit metadata for attendance governance actions. */
  readonly targetMemberId?: string;
  readonly attendanceDateKey?: string;
  readonly note?: string | null;
}

export interface AuditDateOption {
  readonly dateKey: string;
  readonly label: string;
}
