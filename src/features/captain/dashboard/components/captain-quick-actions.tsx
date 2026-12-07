"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IS_DEMO_MODE } from "@/src/config/demo-mode";
import { captainNavigation } from "@/src/config/navigation";
import { useMemberAvatar } from "@/src/features/avatar/providers/member-avatar-provider";
import {
  canAccessCaptainRoute,
  resolveEffectiveCaptainViewer,
} from "@/src/features/organization/utils/access-scope";

const ALL_QUICK_ACTION_ITEMS = captainNavigation.filter(
  (item) => item.href !== "/captain"
);

export function CaptainQuickActions() {
  const { activeAccount } = useMemberAvatar();
  const viewer = resolveEffectiveCaptainViewer(activeAccount);

  const visibleItems = IS_DEMO_MODE
    ? ALL_QUICK_ACTION_ITEMS.filter((item) =>
        canAccessCaptainRoute(viewer, item.href)
      )
    : ALL_QUICK_ACTION_ITEMS;

  return (
    <Card className="border border-border bg-card ring-0">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold text-foreground">
          Yönetim Kısayolları
        </CardTitle>
      </CardHeader>

      <CardContent className="grid grid-cols-1 gap-2.5 pt-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {visibleItems.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background px-3.5 py-3 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-accent/40 focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <Icon
                  className="size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span className="truncate">{item.title}</span>
              </span>
              <ChevronRight
                className="size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
            </Link>
          );
        })}
      </CardContent>
    </Card>
  );
}
