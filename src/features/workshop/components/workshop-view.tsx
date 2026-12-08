"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { IS_DEMO_MODE } from "@/src/config/demo-mode";
import { useMemberAvatar } from "@/src/features/avatar/providers/member-avatar-provider";
import { WorkshopInfoPanel } from "@/src/features/workshop/components/workshop-info-panel";
import { WorkshopScene } from "@/src/features/workshop/components/workshop-scene";
import {
  MOCK_WORKSHOP_SESSIONS,
  buildSyntheticWorkshopCrowd,
} from "@/src/features/workshop/data/mock-workshop";
import type { WorkshopStatus } from "@/src/features/workshop/types/workshop";
import { evaluateFindSelfStatus } from "@/src/features/workshop/utils/workshop-visibility";

type WorkshopPreviewMode = WorkshopStatus | "empty";
type WorkshopCrowdPreview = "live" | 25 | 50 | 100;

const PREVIEW_OPTIONS: { value: WorkshopPreviewMode; label: string }[] = [
  { value: "active", label: "Aktif" },
  { value: "planned", label: "Planlandı" },
  { value: "closed", label: "Kapalı" },
  { value: "empty", label: "Boş Atölye" },
];

const CROWD_PREVIEW_OPTIONS: { value: WorkshopCrowdPreview; label: string }[] = [
  { value: "live", label: "Canlı" },
  { value: 25, label: "25 Üye" },
  { value: 50, label: "50 Üye" },
  { value: 100, label: "100 Üye" },
];

export function WorkshopView() {
  const {
    activeAccount,
    activeWorkshopMembers,
    isCurrentUserCheckedIn,
    workshopVisibility,
  } = useMemberAvatar();
  const [previewMode, setPreviewMode] =
    useState<WorkshopPreviewMode>("active");
  const [crowdPreview, setCrowdPreview] =
    useState<WorkshopCrowdPreview>("live");
  const [isLocatingSelf, setIsLocatingSelf] = useState(false);
  const [locateFeedback, setLocateFeedback] = useState<string | null>(null);
  const sceneWrapperRef = useRef<HTMLDivElement | null>(null);
  const highlightTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  const status: WorkshopStatus =
    previewMode === "empty" ? "active" : previewMode;
  const session = MOCK_WORKSHOP_SESSIONS[status];

  const visibleMembers = useMemo(() => {
    if (previewMode !== "active") {
      return [];
    }
    if (!IS_DEMO_MODE || crowdPreview === "live") {
      return activeWorkshopMembers;
    }
    return buildSyntheticWorkshopCrowd(activeWorkshopMembers, crowdPreview);
  }, [activeWorkshopMembers, crowdPreview, previewMode]);

  const findSelfStatus = useMemo(
    () =>
      previewMode !== "active"
        ? { canLocate: false, reason: "not_checked_in" as const }
        : evaluateFindSelfStatus({
            workshopVisibility,
            isCurrentUserCheckedIn,
            visibleMembers,
            currentUserId: activeAccount?.id,
          }),
    [
      activeAccount?.id,
      isCurrentUserCheckedIn,
      previewMode,
      visibleMembers,
      workshopVisibility,
    ]
  );

  const effectiveIsLocatingSelf = isLocatingSelf && findSelfStatus.canLocate;
  const effectiveLocateFeedback = findSelfStatus.canLocate
    ? locateFeedback
    : null;

  function handleLocateMyAvatar() {
    if (!findSelfStatus.canLocate || !activeAccount) {
      return;
    }

    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
    }

    setIsLocatingSelf(true);
    setLocateFeedback("Avatarın atölye sahnesinde işaretlendi.");

    const selfNode = sceneWrapperRef.current?.querySelector(
      `[data-workshop-member-id="${activeAccount.id}"]`
    );
    if (selfNode instanceof HTMLElement) {
      selfNode.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } else {
      sceneWrapperRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }

    highlightTimerRef.current = window.setTimeout(() => {
      setIsLocatingSelf(false);
      highlightTimerRef.current = null;
    }, 3000);
  }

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
        <div ref={sceneWrapperRef}>
          <WorkshopScene
            members={visibleMembers}
            status={status}
            currentUserId={activeAccount?.id}
            isCurrentUserHighlighted={effectiveIsLocatingSelf}
          />
        </div>

        <WorkshopInfoPanel
          session={session}
          members={visibleMembers}
          currentUserId={activeAccount?.id}
          findSelfStatus={findSelfStatus}
          onLocateMyAvatar={handleLocateMyAvatar}
          locateFeedback={effectiveLocateFeedback}
        />
      </div>

      {IS_DEMO_MODE && (
        <div
          aria-label="Demo atölye durum önizlemesi"
          className="flex flex-col gap-3 rounded-xl border border-dashed border-border bg-card px-4 py-3 text-xs sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-muted-foreground">
              Demo Önizleme — Atölye Durumu:
            </span>
            {PREVIEW_OPTIONS.map((option) => (
              <Button
                key={option.value}
                type="button"
                size="sm"
                variant={previewMode === option.value ? "secondary" : "outline"}
                onClick={() => {
                  setPreviewMode(option.value);
                  setLocateFeedback(null);
                  setIsLocatingSelf(false);
                }}
              >
                {option.label}
              </Button>
            ))}
          </div>

          {previewMode === "active" && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium text-muted-foreground">
                Kalabalık Önizleme:
              </span>
              {CROWD_PREVIEW_OPTIONS.map((option) => (
                <Button
                  key={String(option.value)}
                  type="button"
                  size="sm"
                  variant={
                    crowdPreview === option.value ? "secondary" : "outline"
                  }
                  onClick={() => {
                    setCrowdPreview(option.value);
                    setLocateFeedback(null);
                  }}
                >
                  {option.label}
                </Button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
