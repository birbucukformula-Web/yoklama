export type WeeklyQrStatus = "active" | "expired" | "unavailable";

/**
 * Captain-only mock representation of the weekly workshop QR code.
 * Never holds a real scannable attendance token or credential.
 */
export interface WeeklyQrRecord {
  id: string;
  weekRangeLabel: string;
  /** ISO-8601 timestamp with explicit +03:00 offset, or null when unavailable */
  validFrom: string | null;
  /** ISO-8601 timestamp with explicit +03:00 offset, or null when unavailable */
  expiresAt: string | null;
  status: WeeklyQrStatus;
  placeholderCodeLabel: string;
}

export interface WeeklyQrSessionItem {
  id: string;
  dateLabel: string;
  timeRange: string;
  title: string;
  qrEnabled: boolean;
}
