"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ActiveMembersCard } from "@/src/features/dashboard/components/active-members-card";
import { AttendanceCard } from "@/src/features/dashboard/components/attendance-card";
import { AvatarSummaryCard } from "@/src/features/dashboard/components/avatar-summary-card";
import { CoinBalanceCard } from "@/src/features/dashboard/components/coin-balance-card";
import { ShopPreviewCard } from "@/src/features/dashboard/components/shop-preview-card";
import { UpcomingWorkshops } from "@/src/features/dashboard/components/upcoming-workshops";
import { WelcomeBanner } from "@/src/features/dashboard/components/welcome-banner";
import { useMemberAvatar } from "@/src/features/avatar/providers/member-avatar-provider";
import {
  MOCK_ACTIVE_WORKSHOP_MEMBERS,
  MOCK_CURRENT_MEMBER,
  MOCK_UPCOMING_WORKSHOPS,
  MOCK_WORKSHOP_SESSIONS,
} from "@/src/features/workshop/data/mock-workshop";
import type { WorkshopStatus } from "@/src/features/workshop/types/workshop";

const IS_DEVELOPMENT = process.env.NODE_ENV === "development";

const STATUS_OPTIONS: { value: WorkshopStatus; label: string }[] = [
  { value: "active", label: "Aktif" },
  { value: "planned", label: "Planlandı" },
  { value: "closed", label: "Kapalı" },
];

export function DashboardView() {
  const { savedAvatar, coinBalance } = useMemberAvatar();
  const [status, setStatus] = useState<WorkshopStatus>("active");

  const session = MOCK_WORKSHOP_SESSIONS[status];
  const activeCount =
    status === "active" ? MOCK_ACTIVE_WORKSHOP_MEMBERS.length : 0;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <WelcomeBanner firstName={MOCK_CURRENT_MEMBER.firstName} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ActiveMembersCard count={activeCount} status={status} />
        <CoinBalanceCard balance={coinBalance} />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-12">
        <div className="md:col-span-2 xl:col-span-6">
          <AttendanceCard session={session} />
        </div>
        <div className="xl:col-span-3">
          <AvatarSummaryCard avatar={savedAvatar} />
        </div>
        <div className="xl:col-span-3">
          <ShopPreviewCard />
        </div>
      </div>

      <UpcomingWorkshops activities={MOCK_UPCOMING_WORKSHOPS} />

      {IS_DEVELOPMENT && (
        <div
          aria-label="Geliştirme durum önizlemesi"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-border bg-card px-4 py-3 text-xs"
        >
          <span className="font-medium text-muted-foreground">
            Geliştirme Önizleme — Atölye Durumu:
          </span>
          <div className="flex flex-wrap gap-2">
            {STATUS_OPTIONS.map((option) => (
              <Button
                key={option.value}
                type="button"
                size="sm"
                variant={status === option.value ? "secondary" : "outline"}
                onClick={() => setStatus(option.value)}
              >
                {option.label}
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
