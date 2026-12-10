"use client";

import { Eye, EyeOff } from "lucide-react";
import { cn } from "cn";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IS_DEMO_MODE } from "@/src/config/demo-mode";
import { useMemberAvatar } from "@/src/features/avatar/providers/member-avatar-provider";

/**
 * Account-level personal workshop visibility toggle (REV.06).
 * Accessible to all three roles via /settings for the active account only.
 * Never exposes or modifies other members' visibility preferences.
 */
export function WorkshopVisibilitySettings() {
  const { activeAccount, workshopVisibility, setOwnWorkshopVisibility } =
    useMemberAvatar();

  const isDisabled = !IS_DEMO_MODE || !activeAccount;
  const isVisible = workshopVisibility === "visible";
  const labelId = "workshop-visibility-toggle-label";
  const descId = "workshop-visibility-toggle-desc";

  function handleToggle() {
    if (isDisabled) return;
    setOwnWorkshopVisibility(isVisible ? "hidden" : "visible");
  }

  return (
    <Card className="border border-border bg-card ring-0">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base font-semibold text-foreground">
          {isVisible ? (
            <Eye className="size-4 text-primary" aria-hidden="true" />
          ) : (
            <EyeOff className="size-4 text-muted-foreground" aria-hidden="true" />
          )}
          <span>Atölye Görünürlüğü</span>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1 space-y-0.5">
            <p id={labelId} className="text-sm font-medium text-foreground">
              Avatarımı atölyede göster
            </p>
            <p id={descId} className="text-xs text-muted-foreground">
              {isVisible
                ? "Aktif bir yoklama oturumun varken avatarın ortak atölye görünümünde yer alır."
                : "Avatarın ortak atölye görünümünde, aramalarda ve görünür üye sayısında yer almaz."}
            </p>
          </div>

          <button
            type="button"
            role="switch"
            id="workshop-visibility-switch"
            disabled={isDisabled}
            aria-checked={isVisible}
            aria-labelledby={labelId}
            aria-describedby={descId}
            onClick={handleToggle}
            className={cn(
              "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50",
              isVisible
                ? "border-primary bg-primary"
                : "border-border bg-muted"
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none block size-4 rounded-full bg-white shadow-xs transition-transform",
                isVisible ? "translate-x-5" : "translate-x-1"
              )}
            />
          </button>
        </div>

        <p className="text-xs leading-relaxed text-muted-foreground">
          Bu tercih yalnızca ortak atölye görünümünü etkiler; yoklama kayıtlarını,
          coin bakiyeni, avatarını, envanterini ve raporları değiştirmez.
          Değişiklik yaptığında diğer üyelere veya kaptanlara bildirim
          gönderilmez.
        </p>
      </CardContent>
    </Card>
  );
}
