"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Archive,
  BarChart3,
  ChevronDown,
  FileBarChart,
  Info,
  Shield,
} from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useMemberAvatar } from "@/src/features/avatar/providers/member-avatar-provider";
import { MOCK_CAPTAIN_MEMBERS } from "@/src/features/captain/members/data/mock-members";
import { MemberAttendanceSummary } from "@/src/features/captain/reports/components/member-attendance-summary";
import {
  ReportActions,
  type ReportActionFeedback,
} from "@/src/features/captain/reports/components/report-actions";
import { ReportPeriodSelector } from "@/src/features/captain/reports/components/report-period-selector";
import { ReportSummaryCards } from "@/src/features/captain/reports/components/report-summary-cards";
import { WeeklyReportsPanel } from "@/src/features/captain/reports/components/weekly-reports-panel";
import {
  DEFAULT_REPORT_PERIOD_KEY,
  MOCK_MONTHLY_REPORTS,
  getMonthlyReportByPeriod,
} from "@/src/features/captain/reports/data/mock-reports";
import {
  PdfBlobUrlRegistry,
  downloadReportPdf,
  openReportPdfInNewTab,
} from "@/src/features/captain/reports/pdf/client-pdf-actions";
import type { MonthlyAttendanceReport } from "@/src/features/captain/reports/types/report";
import {
  buildMonthlyReportFromAttendance,
  buildPdfPayloadFromMonthlyReport,
} from "@/src/features/captain/reports/utils/report-calculations";
import {
  getDepartmentName,
  getMemberAssignment,
  getRoleLabel,
  getUnitName,
} from "@/src/features/organization/data/mock-organization";
import {
  ATTENDANCE_NON_EVALUATIVE_NOTE,
  MULTI_UNIT_DEDUPLICATION_NOTE,
  PROVISIONAL_DAY_CALCULATION_NOTE,
  canViewMemberAttendance,
  canViewMemberIdAttendance,
  getAuthorizedDepartments,
  getAuthorizedScopeLabel,
  getAuthorizedUnits,
  getCaptainCapabilities,
  resolveEffectiveCaptainViewer,
} from "@/src/features/organization/utils/access-scope";

type ReportViewTab = "weekly" | "monthly";

export function MonthlyReportsContent({
  initialPeriodKey = DEFAULT_REPORT_PERIOD_KEY,
}: {
  initialPeriodKey?: string;
}) {
  const { activeAccount, attendanceRecords } = useMemberAvatar();
  const viewer = resolveEffectiveCaptainViewer(activeAccount);
  const capabilities = getCaptainCapabilities(viewer);
  const baseScopeLabel = getAuthorizedScopeLabel(viewer);

  const [activeTab, setActiveTab] = useState<ReportViewTab>(
    capabilities.canViewMonthlyReports ? "monthly" : "weekly"
  );
  const [selectedPeriodKey, setSelectedPeriodKey] =
    useState<string>(initialPeriodKey);
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");
  const [unitFilter, setUnitFilter] = useState<string>("all");
  const [busyAction, setBusyAction] = useState<"generate" | "download" | null>(
    null
  );
  const [actionFeedback, setActionFeedback] =
    useState<ReportActionFeedback | null>(null);
  const blobRegistryRef = useRef<PdfBlobUrlRegistry | null>(null);

  function getBlobRegistry(): PdfBlobUrlRegistry {
    if (!blobRegistryRef.current) {
      blobRegistryRef.current = new PdfBlobUrlRegistry();
    }
    return blobRegistryRef.current;
  }

  useEffect(() => {
    return () => {
      blobRegistryRef.current?.dispose();
    };
  }, []);

  // Force weekly-only view if active account cannot view monthly reports (e.g. unit_captain)
  const effectiveTab: ReportViewTab = capabilities.canViewMonthlyReports
    ? activeTab
    : "weekly";

  const authorizedDepartments = useMemo(
    () => getAuthorizedDepartments(viewer),
    [viewer]
  );

  // Strictly clamp department & unit filters to viewer's authorized scope
  const effectiveDepartmentId =
    viewer.role === "team_captain"
      ? authorizedDepartments.some((d) => d.id === departmentFilter)
        ? departmentFilter
        : "all"
      : viewer.managedDepartmentId ?? viewer.departmentId;

  const authorizedUnits = useMemo(
    () => getAuthorizedUnits(viewer, effectiveDepartmentId),
    [effectiveDepartmentId, viewer]
  );

  const effectiveUnitId =
    viewer.role === "unit_captain"
      ? viewer.managedUnitId ?? "all"
      : unitFilter === "unassigned" ||
          authorizedUnits.some((u) => u.id === unitFilter)
        ? unitFilter
        : "all";

  const selectedScopeLabel = useMemo(() => {
    if (viewer.role === "unit_captain") {
      return baseScopeLabel;
    }

    const deptPart =
      effectiveDepartmentId === "all"
        ? "Tüm Takım"
        : `${getDepartmentName(effectiveDepartmentId)} Departmanı`;

    if (effectiveUnitId === "all") {
      return deptPart;
    }
    if (effectiveUnitId === "unassigned") {
      return `${deptPart} · Birimsiz Üyeler`;
    }
    return `${deptPart} · ${getUnitName(effectiveUnitId)} Birimi`;
  }, [baseScopeLabel, effectiveDepartmentId, effectiveUnitId, viewer.role]);

  // Filter records & member counts strictly through centralized privacy + org scope
  const {
    scopedAttendanceRecords,
    scopedTotalMembers,
    hasMultiUnitOverlapInScope,
  } = useMemo(() => {
    const matchesOrgFilter = (memberId: string) => {
      const assignment = getMemberAssignment(memberId);
      if (
        effectiveDepartmentId !== "all" &&
        assignment.departmentId !== effectiveDepartmentId
      ) {
        return false;
      }
      if (effectiveUnitId === "unassigned") {
        return assignment.unitIds.length === 0;
      }
      if (effectiveUnitId !== "all") {
        return assignment.unitIds.includes(effectiveUnitId);
      }
      return true;
    };

    const allowedRoster = MOCK_CAPTAIN_MEMBERS.filter(
      (member) =>
        canViewMemberAttendance(viewer, getMemberAssignment(member.id)) &&
        matchesOrgFilter(member.id)
    );

    const allowedRecords = attendanceRecords.filter(
      (record) =>
        canViewMemberIdAttendance(viewer, record.memberId) &&
        matchesOrgFilter(record.memberId)
    );

    const hasMultiUnit = allowedRoster.some((m) => m.unitIds.length > 1);

    return {
      scopedAttendanceRecords: allowedRecords,
      scopedTotalMembers: allowedRoster.length,
      hasMultiUnitOverlapInScope: hasMultiUnit,
    };
  }, [attendanceRecords, effectiveDepartmentId, effectiveUnitId, viewer]);

  const baseReport =
    getMonthlyReportByPeriod(selectedPeriodKey) ?? MOCK_MONTHLY_REPORTS[0];

  /**
   * Scopes the selected monthly report strictly to authorized & deduplicated members
   * so department captains or filtered views NEVER receive or export unauthorized data.
   */
  const scopedMonthlyReport = useMemo<MonthlyAttendanceReport>(() => {
    if (baseReport.status === "empty") {
      return {
        ...baseReport,
        totalMembers: scopedTotalMembers,
      };
    }

    if (baseReport.dataSource === "derived_from_mock_attendance") {
      return buildMonthlyReportFromAttendance({
        id: baseReport.id,
        periodKey: baseReport.periodKey,
        periodLabel: baseReport.periodLabel,
        year: baseReport.year,
        month: baseReport.month,
        totalMembers: scopedTotalMembers,
        generatedAt: baseReport.generatedAt,
        status: baseReport.status,
        records: [...scopedAttendanceRecords],
      });
    }

    // For synthetic historical periods (Oct / Sep), filter memberSummaries strictly
    // through viewer privacy + selected org scope and recompute deduplicated totals.
    const matchesOrgFilter = (memberId: string) => {
      const assignment = getMemberAssignment(memberId);
      if (
        effectiveDepartmentId !== "all" &&
        assignment.departmentId !== effectiveDepartmentId
      ) {
        return false;
      }
      if (effectiveUnitId === "unassigned") {
        return assignment.unitIds.length === 0;
      }
      if (effectiveUnitId !== "all") {
        return assignment.unitIds.includes(effectiveUnitId);
      }
      return true;
    };

    const allowedSummaries = baseReport.memberSummaries.filter(
      (summary) =>
        canViewMemberIdAttendance(viewer, summary.memberId) &&
        matchesOrgFilter(summary.memberId)
    );

    const totalAttendanceDays = allowedSummaries.reduce(
      (sum, item) => sum + item.totalAttendanceDays,
      0
    );
    const unresolvedSessionCount = allowedSummaries.reduce(
      (sum, item) => sum + item.unresolvedSessions,
      0
    );
    const participatingMemberCount = allowedSummaries.filter(
      (item) => item.totalAttendanceDays > 0
    ).length;

    const activeWeeksCount = baseReport.calendarWeeks.filter((_, weekIdx) =>
      allowedSummaries.some((item) => (item.weeklyAttendanceDays[weekIdx] ?? 0) > 0)
    ).length;

    const isUnfilteredTeam =
      viewer.role === "team_captain" &&
      effectiveDepartmentId === "all" &&
      effectiveUnitId === "all";

    return {
      ...baseReport,
      totalMembers: scopedTotalMembers,
      participatingMemberCount,
      totalAttendanceDays,
      activeWorkshopDayCount: isUnfilteredTeam
        ? baseReport.activeWorkshopDayCount
        : Math.min(baseReport.activeWorkshopDayCount, Math.max(activeWeeksCount, participatingMemberCount > 0 ? 1 : 0)),
      unresolvedSessionCount,
      // Hide team-wide daily series when viewing a scoped subset so team counts cannot leak
      dailySeries: isUnfilteredTeam ? baseReport.dailySeries : [],
      memberSummaries: allowedSummaries,
      status:
        allowedSummaries.length === 0 ? "empty" : baseReport.status,
    };
  }, [
    baseReport,
    effectiveDepartmentId,
    effectiveUnitId,
    scopedAttendanceRecords,
    scopedTotalMembers,
    viewer,
  ]);

  const isEmpty = scopedMonthlyReport.status === "empty";
  const maxBar = Math.max(
    ...scopedMonthlyReport.dailySeries.map((bar) => bar.attendingMemberCount),
    1
  );

  function handleSelectPeriod(periodKey: string) {
    setSelectedPeriodKey(periodKey);
    setActionFeedback(null);
  }

  async function handleGeneratePdf() {
    if (
      !capabilities.canViewMonthlyReports ||
      isEmpty ||
      busyAction !== null
    ) {
      return;
    }

    setBusyAction("generate");
    setActionFeedback(null);

    try {
      const payload = buildPdfPayloadFromMonthlyReport(
        scopedMonthlyReport,
        undefined,
        selectedScopeLabel
      );
      const result = await openReportPdfInNewTab(payload, getBlobRegistry());

      if (result.openedInNewTab) {
        setActionFeedback({
          tone: "info",
          message: `Örnek / demo PDF raporu (${result.filename} · ${selectedScopeLabel}) yeni sekmede açıldı. Yalnızca yetkili kapsamınızdaki veriler dahil edildi.`,
        });
      } else {
        setActionFeedback({
          tone: "info",
          message: `Tarayıcı açılır pencereyi engelledi. Hazırlanan örnek / demo PDF raporunu (${result.filename}) doğrudan yeni sekmede açabilir veya indirebilirsin.`,
          fallbackUrl: result.blobUrl,
          fallbackFilename: result.filename,
        });
      }
    } catch {
      setActionFeedback({
        tone: "error",
        message: `${scopedMonthlyReport.periodLabel} için geçici PDF raporu oluşturulurken bir hata oluştu. Lütfen tekrar dene.`,
      });
    } finally {
      setBusyAction(null);
    }
  }

  async function handleDownloadPdf() {
    if (
      !capabilities.canViewMonthlyReports ||
      isEmpty ||
      busyAction !== null
    ) {
      return;
    }

    setBusyAction("download");
    setActionFeedback(null);

    try {
      const payload = buildPdfPayloadFromMonthlyReport(
        scopedMonthlyReport,
        undefined,
        selectedScopeLabel
      );
      const result = await downloadReportPdf(payload, getBlobRegistry());

      setActionFeedback({
        tone: "info",
        message: `Örnek / demo PDF raporu (${result.filename} · ${selectedScopeLabel}) indirildi. Bu belge geçici önizleme amaçlıdır.`,
      });
    } catch {
      setActionFeedback({
        tone: "error",
        message: `${scopedMonthlyReport.periodLabel} PDF raporu indirilirken bir hata oluştu. Lütfen tekrar dene.`,
      });
    } finally {
      setBusyAction(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            {capabilities.canViewMonthlyReports
              ? "Haftalık & Aylık Raporlar"
              : "Haftalık Birim Raporları"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {capabilities.canViewMonthlyReports
              ? "Yetkili kapsamınız dahilindeki haftalık ve aylık gün bazlı katılım raporları."
              : "Sorumlu olduğunuz birime ait haftalık gün bazlı katılım özetleri."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-primary/25 bg-accent px-3 text-xs font-medium text-accent-foreground">
            <Shield className="size-3.5 text-primary" aria-hidden="true" />
            <span>
              {getRoleLabel(viewer.role)} · {baseScopeLabel}
            </span>
          </span>

          {capabilities.canViewPdfArchive && (
            <Link
              href="/captain/reports/archive"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-9 w-fit gap-2 px-3.5 text-xs font-medium"
              )}
            >
              <Archive className="size-4" aria-hidden="true" />
              <span>Rapor Arşivi</span>
            </Link>
          )}
        </div>
      </div>

      {/* Report Mode Switch (Department & Team Captains only) + Authorized Org Scope Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        {capabilities.canViewMonthlyReports && (
          <div
            role="tablist"
            aria-label="Rapor görünümü"
            className="inline-flex w-fit items-center gap-1 rounded-lg border border-border bg-card p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={effectiveTab === "weekly"}
              onClick={() => {
                setActiveTab("weekly");
                setActionFeedback(null);
              }}
              className={cn(
                "h-7 rounded-md px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                effectiveTab === "weekly"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              Haftalık Özet
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={effectiveTab === "monthly"}
              onClick={() => {
                setActiveTab("monthly");
                setActionFeedback(null);
              }}
              className={cn(
                "h-7 rounded-md px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                effectiveTab === "monthly"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              Aylık Raporlar
            </button>
          </div>
        )}

        {(viewer.role === "team_captain" ||
          viewer.role === "department_captain") && (
          <div className="flex flex-wrap items-center gap-2">
            {viewer.role === "team_captain" && (
              <div className="relative w-full sm:w-48">
                <label htmlFor="report-dept-filter" className="sr-only">
                  Departmana göre filtrele
                </label>
                <select
                  id="report-dept-filter"
                  value={effectiveDepartmentId}
                  onChange={(event) => {
                    setDepartmentFilter(event.target.value);
                    setUnitFilter("all");
                    setActionFeedback(null);
                  }}
                  className="h-9 w-full appearance-none rounded-lg border border-border bg-card pr-8 pl-3 text-xs font-medium text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <option value="all">Tüm Departmanlar</option>
                  {authorizedDepartments.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
              </div>
            )}

            <div className="relative w-full sm:w-48">
              <label htmlFor="report-unit-filter" className="sr-only">
                Birime göre filtrele
              </label>
              <select
                id="report-unit-filter"
                value={effectiveUnitId}
                onChange={(event) => {
                  setUnitFilter(event.target.value);
                  setActionFeedback(null);
                }}
                className="h-9 w-full appearance-none rounded-lg border border-border bg-card pr-8 pl-3 text-xs font-medium text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                <option value="all">Tüm Birimler</option>
                {authorizedUnits.map((unit) => (
                  <option key={unit.id} value={unit.id}>
                    {unit.name}
                  </option>
                ))}
                <option value="unassigned">Birimsiz Üyeler</option>
              </select>
              <ChevronDown
                className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
            </div>
          </div>
        )}
      </div>

      {effectiveTab === "weekly" ? (
        <WeeklyReportsPanel
          scopeLabel={selectedScopeLabel}
          authorizedTotalMembers={scopedTotalMembers}
          authorizedRecords={scopedAttendanceRecords}
          isUnitCaptain={viewer.role === "unit_captain"}
        />
      ) : (
        <>
          <ReportPeriodSelector
            reports={MOCK_MONTHLY_REPORTS}
            selectedPeriodKey={scopedMonthlyReport.periodKey}
            onSelectPeriod={handleSelectPeriod}
          />

          <ReportSummaryCards report={scopedMonthlyReport} />

          {(scopedMonthlyReport.activeSessionCount > 0 ||
            scopedMonthlyReport.unresolvedSessionCount > 0) && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-xl border border-border bg-card px-4 py-3 text-xs text-muted-foreground"
            >
              <AlertCircle
                className="mt-0.5 size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span>
                {scopedMonthlyReport.activeSessionCount > 0 &&
                  `${scopedMonthlyReport.activeSessionCount} devam eden aktif oturum tamamlanan katılım günlerine dahil edilmedi. `}
                {scopedMonthlyReport.unresolvedSessionCount > 0 &&
                  `Çıkış taraması eksik ${scopedMonthlyReport.unresolvedSessionCount} kayıt tamamlanan günlere dahil edilmedi ve ayrıca işaretlendi.`}
              </span>
            </div>
          )}

          {isEmpty ? (
            <Card className="border border-border bg-card ring-0">
              <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
                <div className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <FileBarChart className="size-5" aria-hidden="true" />
                </div>
                <p className="text-sm font-semibold text-foreground">
                  {scopedMonthlyReport.periodLabel} ({selectedScopeLabel}) için
                  kayıt bulunmuyor.
                </p>
                <p className="max-w-sm text-xs text-muted-foreground">
                  Bu dönem ve yetkili kapsam için tamamlanmış atölye katılım
                  günü kaydı bulunmadığından rapor özeti oluşturulamıyor.
                </p>
              </CardContent>
            </Card>
          ) : (
            <>
              {scopedMonthlyReport.dailySeries.length > 0 && (
                <Card className="border border-border bg-card ring-0">
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-base font-semibold text-foreground">
                      <BarChart3
                        className="size-4 text-primary"
                        aria-hidden="true"
                      />
                      <span>
                        Günlük Katılımcı Dağılımı —{" "}
                        {scopedMonthlyReport.periodLabel}
                      </span>
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="space-y-3 pt-2">
                    <div
                      role="img"
                      aria-label={`${scopedMonthlyReport.periodLabel} günlük ayrık katılımcı dağılımı grafiği`}
                      className="flex h-40 items-end justify-around gap-3 rounded-xl border border-border bg-background px-4 pt-6 pb-3"
                    >
                      {scopedMonthlyReport.dailySeries.map((bar) => {
                        const heightPercent = Math.max(
                          16,
                          Math.round((bar.attendingMemberCount / maxBar) * 100)
                        );

                        return (
                          <div
                            key={bar.id}
                            className="flex h-full min-w-0 max-w-20 flex-1 flex-col items-center justify-end gap-1.5"
                          >
                            <span className="text-[11px] font-semibold text-foreground tabular-nums">
                              {bar.attendingMemberCount}
                            </span>
                            <div className="flex w-full flex-1 items-end">
                              <div
                                style={{ height: `${heightPercent}%` }}
                                className="w-full rounded-t-md bg-primary/70 dark:bg-primary/80"
                              />
                            </div>
                            <span className="max-w-full truncate text-[11px] font-medium text-muted-foreground">
                              {bar.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              )}

              <MemberAttendanceSummary
                periodLabel={`${scopedMonthlyReport.periodLabel} · ${selectedScopeLabel}`}
                calendarWeeks={scopedMonthlyReport.calendarWeeks}
                summaries={scopedMonthlyReport.memberSummaries}
              />
            </>
          )}

          <ReportActions
            periodLabel={scopedMonthlyReport.periodLabel}
            isEmpty={isEmpty}
            busyAction={busyAction}
            feedback={actionFeedback}
            onGeneratePdf={handleGeneratePdf}
            onDownloadPdf={handleDownloadPdf}
          />

          <div className="space-y-1.5 rounded-xl border border-border bg-card px-4 py-3 text-xs text-muted-foreground">
            <div className="flex items-start gap-2">
              <Info
                className="mt-0.5 size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <p className="font-medium text-foreground">
                  {ATTENDANCE_NON_EVALUATIVE_NOTE}
                </p>
                <p>{PROVISIONAL_DAY_CALCULATION_NOTE}</p>
                {hasMultiUnitOverlapInScope && (
                  <p>{MULTI_UNIT_DEDUPLICATION_NOTE}</p>
                )}
                <p>
                  PDF belgeleri yalnızca yetkili kapsamınızdaki ({selectedScopeLabel})
                  verilerle oluşturulan geçici gün bazlı demo çıktılarıdır;
                  bireysel süreler, coin bakiyeleri, sıralamalar, XP ve
                  seviyeler yer almaz.
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export function MonthlyReportsView() {
  const searchParams = useSearchParams();
  const requestedPeriod = searchParams.get("period");
  const resolvedPeriod =
    requestedPeriod && getMonthlyReportByPeriod(requestedPeriod)
      ? requestedPeriod
      : DEFAULT_REPORT_PERIOD_KEY;

  return (
    <MonthlyReportsContent
      key={resolvedPeriod}
      initialPeriodKey={resolvedPeriod}
    />
  );
}
