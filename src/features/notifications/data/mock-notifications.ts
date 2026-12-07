import type { DemoNotification } from "@/src/features/notifications/types/notification";

/**
 * Creates a fresh, isolated set of clearly labeled synthetic demo notifications
 * per demo account. Contains strictly neutral team announcements, upcoming
 * workshop schedules, and gentle personal reminders — never disciplinary warnings,
 * missed-day counters, or attendance pressure.
 */
export function createInitialDemoNotifications(): DemoNotification[] {
  return [
    {
      id: "demo-notif-upcoming-workshop",
      category: "workshop_reminders",
      categoryLabel: "Atölye Etkinliği",
      title: "Yaklaşan Atölye Çalışması",
      body: "Prototipleme ve Donanım Oturumu 5 Ara Cuma 10:00 – 16:00 saatleri arasında planlandı.",
      timeLabel: "Bugün",
      read: false,
      isSyntheticDemo: true,
    },
    {
      id: "demo-notif-personal-reminder",
      category: "checkout_reminders",
      categoryLabel: "Kişisel Hatırlatma",
      title: "Atölye Çıkış Hatırlatması",
      body: "Atölyeden ayrılırken çıkış QR taramasını yapmayı unutma.",
      timeLabel: "Bugün",
      read: false,
      isSyntheticDemo: true,
    },
    {
      id: "demo-notif-team-announcement",
      category: "team_announcements",
      categoryLabel: "Ekip Duyurusu",
      title: "Genel Ekip Duyurusu",
      body: "Yeni dönem atölye çalışma programı ekip takviminde paylaşıldı.",
      timeLabel: "Dün",
      read: true,
      isSyntheticDemo: true,
    },
  ];
}
