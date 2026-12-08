import type {
  AuditActionType,
  AuditDateOption,
  AuditLogRecord,
} from "@/src/features/captain/audit-logs/types/audit-log";

export const AUDIT_ACTION_LABELS: Record<AuditActionType, string> = {
  member_created: "Üye Oluşturma",
  member_role_updated: "Rol Güncelleme",
  member_units_updated: "Birim Güncelleme",
  member_status_updated: "Durum Güncelleme",
  attendance_detail_accessed: "Detaylı Kayıt İnceleme",
  attendance_corrected: "Yoklama Düzeltme",
  attendance_request_resolved: "Düzeltme Talebi Kararı",
  qr_renewed: "Manuel QR Yenileme",
  monthly_report_generated: "Aylık Rapor",
  report_archived: "Rapor Arşivleme",
  captain_settings_updated: "Ayar Güncelleme",
};

/**
 * Synthetic captain-only audit log fixtures aligned with the three-role model
 * (member, department_captain, team_captain).
 * - Team-wide privileged operations (QR renewal, reports/archive, role changes,
 *   attendance corrections, system settings) are attributed solely to team_captain (Ayşe M.).
 * - Department-scoped ordinary-member unit/status fixtures are attributed only to
 *   authorized department_captain accounts within their own managed department.
 * - Former unit_captain identities (e.g., Mert D.) never appear as privileged actors.
 * - Strictly excludes passwords, auth tokens, QR secrets, GPS coordinates, and
 *   private workshop visibility preferences.
 */
export const MOCK_AUDIT_LOGS: readonly AuditLogRecord[] = Object.freeze([
  {
    id: "audit-2026-12-02-01",
    actorId: "member-ayse",
    actorName: "Ayşe M.",
    actionType: "qr_renewed",
    targetType: "qr",
    targetId: "qr-week-2026-w49",
    targetLabel: "Haftalık Yoklama QR",
    description:
      "Haftalık atölye yoklama QR kodu Takım Kaptanı tarafından manuel olarak yenilendi (sentetik örnek).",
    createdAt: "2026-12-02T17:45:00+03:00",
    dateKey: "2026-12-02",
    dateLabel: "2 Ara 2026",
    timeLabel: "17:45",
  },
  {
    id: "audit-2026-12-02-02",
    actorId: "member-ayse",
    actorName: "Ayşe M.",
    actionType: "attendance_corrected",
    targetType: "attendance",
    targetId: "att-2026-11-30-member-kaan",
    targetLabel: "Kaan U.",
    description:
      "30 Kas 2026 tarihli eksik çıkış taraması için inceleme notu Takım Kaptanı tarafından güncellendi (sentetik örnek).",
    createdAt: "2026-12-02T16:20:00+03:00",
    dateKey: "2026-12-02",
    dateLabel: "2 Ara 2026",
    timeLabel: "16:20",
  },
  {
    id: "audit-2026-12-02-03",
    actorId: "member-ayse",
    actorName: "Ayşe M.",
    actionType: "captain_settings_updated",
    targetType: "settings",
    targetId: "settings-workshop-info",
    targetLabel: "Atölye Bilgileri",
    description:
      "Atölye çalışma alanı açıklama metni güncellendi (sentetik örnek).",
    createdAt: "2026-12-02T14:10:00+03:00",
    dateKey: "2026-12-02",
    dateLabel: "2 Ara 2026",
    timeLabel: "14:10",
  },
  {
    id: "audit-2026-12-01-01",
    actorId: "member-ayse",
    actorName: "Ayşe M.",
    actionType: "report_archived",
    targetType: "report",
    targetId: "archive-2026-11-day",
    targetLabel: "Kasım 2026 Gün Bazlı Raporu",
    description:
      "Kasım 2026 aylık gün bazlı katılım raporu salt okunur arşiv kaydına alındı (sentetik örnek).",
    createdAt: "2026-12-01T10:15:00+03:00",
    dateKey: "2026-12-01",
    dateLabel: "1 Ara 2026",
    timeLabel: "10:15",
  },
  {
    id: "audit-2026-12-01-02",
    actorId: "member-ayse",
    actorName: "Ayşe M.",
    actionType: "monthly_report_generated",
    targetType: "report",
    targetId: "report-2026-11",
    targetLabel: "Kasım 2026 Gün Bazlı Raporu",
    description:
      "Kasım 2026 dönemi için aylık gün bazlı atölye katılım raporu oluşturuldu (sentetik örnek).",
    createdAt: "2026-12-01T10:08:00+03:00",
    dateKey: "2026-12-01",
    dateLabel: "1 Ara 2026",
    timeLabel: "10:08",
  },
  {
    id: "audit-2026-11-30-01",
    actorId: "member-ayse",
    actorName: "Ayşe M.",
    actionType: "attendance_corrected",
    targetType: "attendance",
    targetId: "att-2026-11-29-member-onur",
    targetLabel: "Onur G.",
    description:
      "29 Kas 2026 oturumu için eksik çıkış kaydı inceleme listesine eklendi (sentetik örnek).",
    createdAt: "2026-11-30T19:12:00+03:00",
    dateKey: "2026-11-30",
    dateLabel: "30 Kas 2026",
    timeLabel: "19:12",
  },
  {
    id: "audit-2026-11-30-02",
    actorId: "member-ayse",
    actorName: "Ayşe M.",
    actionType: "member_created",
    targetType: "member",
    targetId: "member-irem",
    targetLabel: "İrem L.",
    description:
      "Davetli ekip üyesi için yeni üye hesabı oluşturuldu (sentetik örnek).",
    createdAt: "2026-11-30T18:05:00+03:00",
    dateKey: "2026-11-30",
    dateLabel: "30 Kas 2026",
    timeLabel: "18:05",
  },
  {
    id: "audit-2026-11-30-03",
    actorId: "member-ayse",
    actorName: "Ayşe M.",
    actionType: "member_status_updated",
    targetType: "member",
    targetId: "member-tolga",
    targetLabel: "Tolga Ç.",
    description:
      "Üye hesap durumu Takım Kaptanı tarafından aktif durumundan pasif durumuna alındı (sentetik örnek).",
    createdAt: "2026-11-30T17:58:00+03:00",
    dateKey: "2026-11-30",
    dateLabel: "30 Kas 2026",
    timeLabel: "17:58",
  },
  {
    id: "audit-2026-11-29-01",
    actorId: "member-zeynep",
    actorName: "Zeynep T.",
    actionType: "member_units_updated",
    targetType: "member",
    targetId: "member-lidya",
    targetLabel: "Lidya Su",
    description:
      "Yazılım Departmanı üyesinin birim üyelikleri (Web, Oyun) Departman Kaptanı tarafından güncellendi (sentetik örnek).",
    createdAt: "2026-11-29T15:30:00+03:00",
    dateKey: "2026-11-29",
    dateLabel: "29 Kas 2026",
    timeLabel: "15:30",
  },
  {
    id: "audit-2026-11-29-02",
    actorId: "member-ayse",
    actorName: "Ayşe M.",
    actionType: "captain_settings_updated",
    targetType: "settings",
    targetId: "settings-notifications",
    targetLabel: "Bildirim Ayarları",
    description:
      "Kaptan bildirim tercihleri güncellendi (sentetik örnek).",
    createdAt: "2026-11-29T13:40:00+03:00",
    dateKey: "2026-11-29",
    dateLabel: "29 Kas 2026",
    timeLabel: "13:40",
  },
  {
    id: "audit-2026-11-25-01",
    actorId: "member-ayse",
    actorName: "Ayşe M.",
    actionType: "qr_renewed",
    targetType: "qr",
    targetId: "qr-week-2026-w48",
    targetLabel: "Haftalık Yoklama QR",
    description:
      "48. hafta atölye yoklaması için yeni haftalık QR kodu aktif edildi (sentetik örnek).",
    createdAt: "2026-11-25T09:15:00+03:00",
    dateKey: "2026-11-25",
    dateLabel: "25 Kas 2026",
    timeLabel: "09:15",
  },
  {
    id: "audit-2026-11-25-02",
    actorId: "member-deniz",
    actorName: "Deniz S.",
    actionType: "member_status_updated",
    targetType: "member",
    targetId: "member-tarik",
    targetLabel: "Tarık F.",
    description:
      "Donanım (Örnek) Departmanı üyesinin hesap durumu Departman Kaptanı tarafından pasif olarak güncellendi (sentetik örnek).",
    createdAt: "2026-11-25T09:02:00+03:00",
    dateKey: "2026-11-25",
    dateLabel: "25 Kas 2026",
    timeLabel: "09:02",
  },
  {
    id: "audit-2026-11-01-01",
    actorId: "member-ayse",
    actorName: "Ayşe M.",
    actionType: "report_archived",
    targetType: "report",
    targetId: "archive-2026-10-day",
    targetLabel: "Ekim 2026 Gün Bazlı Raporu",
    description:
      "Ekim 2026 aylık gün bazlı katılım raporu arşiv kaydına eklendi (sentetik örnek).",
    createdAt: "2026-11-01T11:20:00+03:00",
    dateKey: "2026-11-01",
    dateLabel: "1 Kas 2026",
    timeLabel: "11:20",
  },
  {
    id: "audit-2026-11-01-02",
    actorId: "member-ayse",
    actorName: "Ayşe M.",
    actionType: "monthly_report_generated",
    targetType: "report",
    targetId: "report-2026-10",
    targetLabel: "Ekim 2026 Gün Bazlı Raporu",
    description:
      "Ekim 2026 dönemi aylık gün bazlı katılım raporu oluşturuldu (sentetik örnek).",
    createdAt: "2026-11-01T11:12:00+03:00",
    dateKey: "2026-11-01",
    dateLabel: "1 Kas 2026",
    timeLabel: "11:12",
  },
]);

export function extractAvailableAuditDates(
  logs: readonly AuditLogRecord[]
): readonly AuditDateOption[] {
  return Array.from(
    new Map(logs.map((record) => [record.dateKey, record.dateLabel])).entries()
  ).map(([dateKey, label]) => ({ dateKey, label }));
}

export const AVAILABLE_AUDIT_DATES: readonly AuditDateOption[] = Object.freeze(
  extractAvailableAuditDates(MOCK_AUDIT_LOGS)
);
