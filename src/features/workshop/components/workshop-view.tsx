"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { IS_DEMO_MODE } from "@/src/config/demo-mode";
import { useMemberAvatar } from "@/src/features/avatar/providers/member-avatar-provider";
import { WorkshopInfoPanel } from "@/src/features/workshop/components/workshop-info-panel";
import { WorkshopScene } from "@/src/features/workshop/components/workshop-scene";
import { MOCK_WORKSHOP_SESSIONS } from "@/src/features/workshop/data/mock-workshop";
import type { WorkshopStatus } from "@/src/features/workshop/types/workshop";

type WorkshopPreviewMode = WorkshopStatus | "empty";

const PREVIEW_OPTIONS: { value: WorkshopPreviewMode; label: string }[] = [
  { value: "active", label: "Aktif" },
  { value: "planned", label: "Planlandı" },
  { value: "closed", label: "Kapalı" },
  { value: "empty", label: "Boş Atölye" },
];

export function WorkshopView() {
  const { activeWorkshopMembers } = useMemberAvatar();
  const [previewMode, setPreviewMode] =
    useState<WorkshopPreviewMode>("active");

  const status: WorkshopStatus =
    previewMode === "empty" ? "active" : previewMode;
  const session = MOCK_WORKSHOP_SESSIONS[status];
  const visibleMembers =
    previewMode === "active" ? activeWorkshopMembers : [];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          Atölye
        </h1>
        <p className="text-sm text-muted-foreground">
          Atölyedeki aktif üyeleri ve güncel çalışma durumunu takip et.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
        <WorkshopScene members={visibleMembers} status={status} />
        <WorkshopInfoPanel session={session} members={visibleMembers} />
      </div>

      {IS_DEMO_MODE && (
        <div
          aria-label="Demo atölye durum önizlemesi"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-border bg-card px-4 py-3 text-xs"
        >
          <span className="font-medium text-muted-foreground">
            Demo Önizleme — Atölye Görünümü:
          </span>
          <div className="flex flex-wrap gap-2">
            {PREVIEW_OPTIONS.map((option) => (
              <Button
                key={option.value}
                type="button"
                size="sm"
                variant={previewMode === option.value ? "secondary" : "outline"}
                onClick={() => setPreviewMode(option.value)}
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
