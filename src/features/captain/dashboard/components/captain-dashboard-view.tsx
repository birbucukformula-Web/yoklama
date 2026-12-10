"use client";

import { useMemo } from "react";
import { Shield } from "lucide-react";
import { useMemberAvatar } from "@/src/features/avatar/providers/member-avatar-provider";
import { AttendanceOverviewChart } from "@/src/features/captain/dashboard/components/attendance-overview-chart";
import { CaptainQrSummary } from "@/src/features/captain/dashboard/components/captain-qr-summary";
import { CaptainQuickActions } from "@/src/features/captain/dashboard/components/captain-quick-actions";
import { CaptainSummaryCards } from "@/src/features/captain/dashboard/components/captain-summary-cards";
import { CaptainWorkshopStatus } from "@/src/features/captain/dashboard/components/captain-workshop-status";
import { RecentAttendance } from "@/src/features/captain/dashboard/components/recent-attendance";
import {
  MOCK_CAPTAIN_ATTENDANCE_SERIES,
  MOCK_CAPTAIN_CURRENT_SESSION,
  MOCK_CAPTAIN_DASHBOARD_SUMMARY,
  MOCK_CAPTAIN_WEEKLY_QR,
} from "@/src/features/captain/dashboard/data/mock-captain-dashboard";
import type {
  CaptainAttendanceBarPoint,
  CaptainAttendanceRecord,
  CaptainDashboardSummary,
} from "@/src/features/captain/dashboard/types/captain-dashboard";
import { getRoleLabel } from "@/src/features/organization/data/mock-organization";
import {
  canViewMemberIdAttendance,
  getAuthorizedScopeLabel,
  getCaptainCapabilities,
  resolveEffectiveCaptainViewer,
} from "@/src/features/organization/utils/access-scope";

const TODAY_DATE_KEY = "2026-12-02";

export function CaptainDashboardView() {
  const {
    activeAccount,
    activeWorkshopMembers,
    attendanceRecords,
    authorizedRoster,
    getCanonicalAssignment,
  } = useMemberAvatar();
  const viewer = resolveEffectiveCaptainViewer(activeAccount);
  const capabilities = getCaptainCapabilities(viewer);
  const scopeLabel = getAuthorizedScopeLabel(viewer);

  const { summary, attendanceSeries, recentVisibleRecords } = useMemo(() => {
    if (!viewer || !capabilities.canAccessManagementPanel) {
      return {
        summary: MOCK_CAPTAIN_DASHBOARD_SUMMARY,
        attendanceSeries: [] as CaptainAttendanceBarPoint[],
        recentVisibleRecords: [] as CaptainAttendanceRecord[],
      };
    }

    const authorizedRecords = attendanceRecords.filter((record) =>
      canViewMemberIdAttendance(viewer, record.memberId, getCanonicalAssignment)
    );

    // Routine captain dashboard lists completed attendance only (never per-member active
    // session status or total active counts, preventing subtraction inference on hidden members).
    const todayCompletedRecords: CaptainAttendanceRecord[] = authorizedRecords
      .filter(
        (record) =>
          record.dateKey === TODAY_DATE_KEY && record.status === "completed"
      )
      .map((record) => ({
        id: record.id,
        memberId: record.memberId,
        fullName: record.memberFullName,
        avatar: record.memberAvatar,
        attendanceDate: record.dateLabel,
        checkInTime: record.checkInTime,
        checkOutTime: record.checkOutTime,
        durationMinutes: record.durationMinutes,
        status: "completed",
      }));

    const completedTodayCount = todayCompletedRecords.length;

    const liveSummary: CaptainDashboardSummary = {
      ...MOCK_CAPTAIN_DASHBOARD_SUMMARY,
      totalMembers: authorizedRoster.length,
      // Live workshop counts reflect visible participants only (consistent with /workshop)
      activeMembers: activeWorkshopMembers.length,
      todayTotalCheckIns: completedTodayCount,
      todayCompletedSessions: completedTodayCount,
    };

    const liveSeries: CaptainAttendanceBarPoint[] =
      MOCK_CAPTAIN_ATTENDANCE_SERIES.map((point) =>
        point.isCurrent
          ? { ...point, attendeeCount: completedTodayCount }
          : point
      );

    const visibleRecent: CaptainAttendanceRecord[] = todayCompletedRecords;

    return {
      summary: liveSummary,
      attendanceSeries: liveSeries,
      recentVisibleRecords: visibleRecent,
    };
  }, [
    activeWorkshopMembers.length,
    attendanceRecords,
    authorizedRoster.length,
    capabilities.canAccessManagementPanel,
    getCanonicalAssignment,
    viewer,
  ]);

  if (!viewer || !capabilities.canAccessManagementPanel) {
    return null;
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Kaptan Paneli
          </h1>
          <p className="text-sm text-muted-foreground">
            Yetkili kapsamınız dahilindeki atölye durumu, katılım özeti ve
            yönetim kısayolları.
          </p>
        </div>

        <span className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-primary/25 bg-accent px-3 py-1.5 text-xs font-medium text-accent-foreground">
          <Shield className="size-3.5 text-primary" aria-hidden="true" />
          <span>
            {getRoleLabel(viewer.role)} · {scopeLabel}
          </span>
        </span>
      </div>

      <CaptainSummaryCards
        summary={summary}
        workshopStatus={MOCK_CAPTAIN_CURRENT_SESSION.status}
        canViewDetailedAttendance={capabilities.canViewDetailedAttendance}
      />

      {attendanceSeries.length > 0 && (
        <AttendanceOverviewChart series={attendanceSeries} />
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <CaptainWorkshopStatus
          session={MOCK_CAPTAIN_CURRENT_SESSION}
          activeMembersCount={summary.activeMembers}
          todayCompletedCount={summary.todayCompletedSessions}
        />
        <CaptainQrSummary qrSummary={MOCK_CAPTAIN_WEEKLY_QR} />
      </div>

      <RecentAttendance records={recentVisibleRecords} />

      <CaptainQuickActions />
    </div>
  );
}
