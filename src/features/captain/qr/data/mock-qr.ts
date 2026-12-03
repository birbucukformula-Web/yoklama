import {
  formatIsoDateLabel,
  formatIsoTime,
} from "@/src/features/captain/attendance/data/mock-attendance-records";
import type {
  WeeklyQrRecord,
  WeeklyQrSessionItem,
  WeeklyQrStatus,
} from "@/src/features/captain/qr/types/qr";
import { MOCK_UPCOMING_WORKSHOPS } from "@/src/features/workshop/data/mock-workshop";

/**
 * Deterministic mock reference clock matching today's workshop date (2 Ara 2026)
 * used across Captain Dashboard and Attendance Records so remaining validity
 * never drifts or causes hydration mismatches.
 */
export const MOCK_QR_REFERENCE_NOW = "2026-12-02T18:30:00+03:00";

export const MOCK_WEEKLY_QR_BY_STATE: Record<WeeklyQrStatus, WeeklyQrRecord> = {
  active: {
    id: "qr-week-2026-w49",
    weekRangeLabel: "1 – 7 Ara 2026",
    validFrom: "2026-12-01T00:00:00+03:00",
    expiresAt: "2026-12-07T23:59:00+03:00",
    status: "active",
    placeholderCodeLabel: "YOKLAMA-ONIZLEME-W49",
  },
  expired: {
    id: "qr-week-2026-w48",
    weekRangeLabel: "24 – 30 Kas 2026",
    validFrom: "2026-11-24T00:00:00+03:00",
    expiresAt: "2026-11-30T23:59:00+03:00",
    status: "expired",
    placeholderCodeLabel: "YOKLAMA-ONIZLEME-W48",
  },
  unavailable: {
    id: "qr-week-unavailable",
    weekRangeLabel: "1 – 7 Ara 2026",
    validFrom: null,
    expiresAt: null,
    status: "unavailable",
    placeholderCodeLabel: "QR-TANIMLI-DEGIL",
  },
};

export const MOCK_ACTIVE_WEEKLY_QR = MOCK_WEEKLY_QR_BY_STATE.active;

export const INITIAL_WEEKLY_QR_SESSIONS: WeeklyQrSessionItem[] =
  MOCK_UPCOMING_WORKSHOPS.map((workshop) => ({
    id: workshop.id,
    dateLabel: workshop.dateLabel,
    timeRange: workshop.timeRange,
    title: workshop.title,
    qrEnabled: workshop.status === "active",
  }));

export function formatQrTimestamp(isoTimestamp: string | null): string {
  if (!isoTimestamp) {
    return "—";
  }

  return `${formatIsoDateLabel(isoTimestamp)}, ${formatIsoTime(isoTimestamp)}`;
}

export function formatRemainingQrValidity(
  expiresAt: string | null,
  status: WeeklyQrStatus,
  referenceNowIso: string = MOCK_QR_REFERENCE_NOW
): string {
  if (status === "unavailable" || !expiresAt) {
    return "Tanımlı değil";
  }

  const remainingMs = Date.parse(expiresAt) - Date.parse(referenceNowIso);
  if (Number.isNaN(remainingMs) || remainingMs <= 0 || status === "expired") {
    return "Süresi doldu";
  }

  const totalMinutes = Math.floor(remainingMs / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);

  if (days > 0 && hours > 0) {
    return `${days} gün ${hours} saat`;
  }

  if (days > 0) {
    return `${days} gün`;
  }

  if (hours > 0) {
    return `${hours} saat`;
  }

  return `${Math.max(1, totalMinutes)} dakika`;
}
