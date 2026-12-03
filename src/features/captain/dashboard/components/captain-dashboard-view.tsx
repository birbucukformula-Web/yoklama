import { AttendanceOverviewChart } from "@/src/features/captain/dashboard/components/attendance-overview-chart";
import { CaptainQrSummary } from "@/src/features/captain/dashboard/components/captain-qr-summary";
import { CaptainQuickActions } from "@/src/features/captain/dashboard/components/captain-quick-actions";
import { CaptainSummaryCards } from "@/src/features/captain/dashboard/components/captain-summary-cards";
import { CaptainWorkshopStatus } from "@/src/features/captain/dashboard/components/captain-workshop-status";
import { RecentAttendance } from "@/src/features/captain/dashboard/components/recent-attendance";
import {
  MOCK_CAPTAIN_ATTENDANCE_RECORDS,
  MOCK_CAPTAIN_ATTENDANCE_SERIES,
  MOCK_CAPTAIN_CURRENT_SESSION,
  MOCK_CAPTAIN_DASHBOARD_SUMMARY,
  MOCK_CAPTAIN_WEEKLY_QR,
} from "@/src/features/captain/dashboard/data/mock-captain-dashboard";

const RECENT_VISIBLE_RECORDS = [
  ...MOCK_CAPTAIN_ATTENDANCE_RECORDS.filter(
    (record) => record.status === "active"
  ).slice(0, 4),
  ...MOCK_CAPTAIN_ATTENDANCE_RECORDS.filter(
    (record) => record.status === "completed"
  ),
];

export function CaptainDashboardView() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          Kaptan Paneli
        </h1>
        <p className="text-sm text-muted-foreground">
          Atölye durumu, günlük yoklama özeti ve ekip yönetimi kısayolları.
        </p>
      </div>

      <CaptainSummaryCards
        summary={MOCK_CAPTAIN_DASHBOARD_SUMMARY}
        workshopStatus={MOCK_CAPTAIN_CURRENT_SESSION.status}
      />

      <AttendanceOverviewChart series={MOCK_CAPTAIN_ATTENDANCE_SERIES} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <CaptainWorkshopStatus
          session={MOCK_CAPTAIN_CURRENT_SESSION}
          activeMembersCount={MOCK_CAPTAIN_DASHBOARD_SUMMARY.activeMembers}
          todayCompletedCount={
            MOCK_CAPTAIN_DASHBOARD_SUMMARY.todayCompletedSessions
          }
        />
        <CaptainQrSummary qrSummary={MOCK_CAPTAIN_WEEKLY_QR} />
      </div>

      <RecentAttendance records={RECENT_VISIBLE_RECORDS} />

      <CaptainQuickActions />
    </div>
  );
}
