"use client";

import { Bell } from "lucide-react";
import { cn } from "cn";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CAPTAIN_NOTIFICATION_OPTIONS } from "@/src/features/captain/settings/data/mock-captain-settings";
import type {
  CaptainNotificationPreferenceKey,
  CaptainNotificationSettingsState,
} from "@/src/features/captain/settings/types/captain-settings";

interface CaptainNotificationSectionProps {
  value: CaptainNotificationSettingsState;
  onChange: (next: CaptainNotificationSettingsState) => void;
}

export function CaptainNotificationSection({
  value,
  onChange,
}: CaptainNotificationSectionProps) {
  function toggleKey(key: CaptainNotificationPreferenceKey) {
    onChange({
      ...value,
      [key]: !value[key],
    });
  }

  return (
    <Card className="border border-border bg-card ring-0">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base font-semibold text-foreground">
          <Bell className="size-4 text-primary" aria-hidden="true" />
          <span>Bildirim Ayarları</span>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="text-xs text-muted-foreground">
          Kaptan yönetim süreçlerine yönelik bildirim tercihlerini önizle. Bu
          tercihler kişisel üye bildirimlerinden ayrıdır; gerçek bildirim veya
          e-posta gönderimi henüz aktif değildir.
        </p>

        <div className="divide-y divide-border">
          {CAPTAIN_NOTIFICATION_OPTIONS.map((option) => {
            const enabled = value[option.key];
            const labelId = `captain-notif-label-${option.key}`;
            const descId = `captain-notif-desc-${option.key}`;

            return (
              <div
                key={option.key}
                className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p
                    id={labelId}
                    className="text-sm font-medium text-foreground"
                  >
                    {option.title}
                  </p>
                  <p id={descId} className="text-xs text-muted-foreground">
                    {option.description}
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  aria-labelledby={labelId}
                  aria-describedby={descId}
                  onClick={() => toggleKey(option.key)}
                  className={cn(
                    "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    enabled
                      ? "border-primary bg-primary"
                      : "border-border bg-muted"
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none block size-4 rounded-full bg-white shadow-xs transition-transform",
                      enabled ? "translate-x-5" : "translate-x-1"
                    )}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
