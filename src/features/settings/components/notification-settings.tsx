"use client";

import { useState } from "react";
import { Bell } from "lucide-react";
import { cn } from "cn";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  INITIAL_NOTIFICATION_PREFERENCES,
  MOCK_NOTIFICATION_PREFERENCES,
} from "@/src/features/settings/data/mock-settings";
import type {
  NotificationPreferenceId,
  NotificationPreferencesState,
} from "@/src/features/settings/types/settings";

export function NotificationSettings() {
  const [preferences, setPreferences] = useState<NotificationPreferencesState>(
    INITIAL_NOTIFICATION_PREFERENCES
  );

  function togglePreference(id: NotificationPreferenceId) {
    setPreferences((previous) => ({
      ...previous,
      [id]: !previous[id],
    }));
  }

  return (
    <Card className="border border-border bg-card ring-0">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base font-semibold text-foreground">
          <Bell className="size-4 text-primary" aria-hidden="true" />
          <span>Bildirim Tercihleri</span>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="divide-y divide-border">
          {MOCK_NOTIFICATION_PREFERENCES.map((item) => {
            const enabled = preferences[item.id];
            const labelId = `notification-label-${item.id}`;
            const descId = `notification-desc-${item.id}`;

            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p
                    id={labelId}
                    className="text-sm font-medium text-foreground"
                  >
                    {item.title}
                  </p>
                  <p id={descId} className="text-xs text-muted-foreground">
                    {item.description}
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  aria-labelledby={labelId}
                  aria-describedby={descId}
                  onClick={() => togglePreference(item.id)}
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

        <p className="text-xs text-muted-foreground">
          Not: Bildirim tercihleri yalnızca geçici arayüz önizlemesidir;
          kalıcı olarak kaydedilmez ve gerçek bildirim gönderimi henüz aktif
          değildir.
        </p>
      </CardContent>
    </Card>
  );
}
