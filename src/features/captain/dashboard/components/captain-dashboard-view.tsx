"use client";

import { useMemo } from "react";
import Link from "next/link";
import { BarChart3, Shield } from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { MOCK_CAPTAIN_MEMBERS } from "@/src/features/captain/members/data/mock-members";
import {
  getMemberAssignment,
  getRoleLabel,
} from "@/src/features/organization/data/mock-organization";
import {
  canViewMemberIdAttendance,
  canViewMemberInRoster,
  getAuthorizedScopeLabel,
  getCaptainCapabilities,
  resolveEffectiveCaptainViewer,
} from "@/src/features/organization/utils/access-scope";

const TODAY_DATE_KEY = "2026-12-02";

export function CaptainDashboardView() {
  const { activeAccount, attendanceRecords } = useMemberAvatar();
  const viewer = resolveEffectiveCaptainViewer(activeAccount);
  const capabilities = getCaptainCapabilities(viewer);
  const scopeLabel = getAuthorizedScopeLabel(viewer);

  const { summary, attendanceSeries, recentVisibleRecords } = useMemo(() => {
    const authorizedRosterCount = MOCK_CAPTAIN_MEMBERS.filter((member) =>
      canViewMemberInRoster(viewer, getMemberAssignment(member.id))
    ).length;

    const authorizedRecords = attendanceRecords.filter((record) =>
      canViewMemberIdAttendance(viewer, record.memberId)
    );

    const todayRecords: CaptainAttendanceRecord[] = authorizedRecords
      .filter((record) => record.dateKey === TODAY_DATE_KEY)
      .map((record) => ({
        id: record.id,
        memberId: record.memberId,
        fullName: record.memberFullName,
        avatar: record.memberAvatar,
        attendanceDate: record.dateLabel,
        checkInTime: record.checkInTime,
        checkOutTime: record.checkOutTime,
        durationMinutes: record.durationMinutes,
        status: record.status === "active" ? "active" : "completed",
      }));

    const activeMemberIds = new Set(
      todayRecords
        .filter((record) => record.status === "active")
        .map((record) => record.memberId)
    );

    const completedTodayCount = todayRecords.filter(
      (record) => record.status === "completed"
    ).length;

    const liveSummary: CaptainDashboardSummary = {
      ...MOCK_CAPTAIN_DASHBOARD_SUMMARY,
      totalMembers: authorizedRosterCount,
      activeMembers: activeMemberIds.size,
      todayTotalCheckIns: todayRecords.length,
      todayCompletedSessions: completedTodayCount,
    };

    // Only show team-wide historical chart for team_captain so department/unit
    // captains never see another department's aggregate counts.
    const liveSeries: CaptainAttendanceBarPoint[] =
      viewer.role === "team_captain"
        ? MOCK_CAPTAIN_ATTENDANCE_SERIES.map((point) =>
            point.isCurrent
              ? { ...point, attendeeCount: todayRecords.length }
              : point
          )
        : [];

    const visibleRecent: CaptainAttendanceRecord[] = [
      ...todayRecords.filter((record) => record.status === "active").slice(0, 4),
      ...todayRecords.filter((record) => record.status === "completed"),
    ];

    return {
      summary: liveSummary,
      attendanceSeries: liveSeries,
      recentVisibleRecords: visibleRecent,
    };
  }, [attendanceRecords, viewer]);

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

      {capabilities.canViewDetailedAttendance ? (
        <RecentAttendance records={recentVisibleRecords} />
      ) : (
        <Card className="border border-border bg-card ring-0">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base font-semibold text-foreground">
              <BarChart3 className="size-4 text-primary" aria-hidden="true" />
              <span>
                {viewer.role === "department_captain"
                  ? "Gün Bazlı Departman Raporları"
                  : "Haftalık Gün Bazlı Birim Özeti"}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">
              {viewer.role === "department_captain"
                ? "Departman kaptanı yetkisiyle sorumlu olduğunuz departmandaki üyelerin haftalık ve aylık gün bazlı katılım raporlarını görüntüleyebilirsiniz. Bireysel giriş/çıkış saatleri ve oturum süreleri gizlilik kararı gereği ayrı tutulur."
                : "Birim kaptanı yetkisiyle yalnızca sorumlu olduğunuz birimdeki üyelerin haftalık gün bazlı katılım özetlerini görüntüleyebilirsiniz. Bireysel süreler, giriş/çıkış saatleri ve aylık PDF arşivi bu yetki düzeyinde kapalıdır."}
            </p>
            <Link
              href="/captain/reports"
              className={cn(
                buttonVariants({ variant: "default", size: "sm" }),
                "w-fit shrink-0 gap-1.5 text-xs"
              )}
            >
              <BarChart3 className="size-3.5" aria-hidden="true" />
              <span>
                {viewer.role === "department_captain"
                  ? "Raporları Aç"
                  : "Haftalık Raporu Aç"}
              </span>
            </Link>
          </CardContent>
        </Card>
      )}

      <CaptainQuickActions />
    </div>
  );
}
