"use client";

import Link from "next/link";
import { Clock, QrCode, Shield, Users } from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { AvatarPreview } from "@/src/features/avatar/components/avatar-preview";
import { isCaptainRole } from "@/src/features/organization/data/mock-organization";
import { WorkshopStatusBadge } from "@/src/features/workshop/components/workshop-status";
import type {
  ActiveWorkshopMember,
  WorkshopSessionInfo,
} from "@/src/features/workshop/types/workshop";

interface WorkshopInfoPanelProps {
  session: WorkshopSessionInfo;
  members: readonly ActiveWorkshopMember[];
}

export function WorkshopInfoPanel({
  session,
  members,
}: WorkshopInfoPanelProps) {
  return (
    <Card className="border border-border bg-card ring-0">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold text-foreground">
          Atölye Bilgisi
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <WorkshopStatusBadge status={session.status} />
            {session.timeRange && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <Clock className="size-3.5" aria-hidden="true" />
                {session.timeRange}
              </span>
            )}
          </div>

          <p className="text-sm font-medium text-foreground">{session.title}</p>
          <p className="text-xs text-muted-foreground">{session.summary}</p>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-border bg-background px-3 py-2.5">
          <span className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <Users className="size-4 text-primary" aria-hidden="true" />
            <span>Atölyedeki Üye</span>
          </span>
          <span className="text-sm font-bold text-foreground">
            {members.length}
          </span>
        </div>

        <Link
          href="/attendance/scan"
          className={cn(
            buttonVariants({ variant: "default" }),
            "h-10 w-full gap-2 text-sm font-medium"
          )}
        >
          <QrCode className="size-4" aria-hidden="true" />
          <span>QR Kodu Tara</span>
        </Link>

        <Separator />

        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-foreground">
            Aktif Üyeler ({members.length})
          </p>

          {members.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Şu anda görüntülenecek aktif üye bulunmuyor.
            </p>
          ) : (
            <ul className="max-h-56 space-y-2 overflow-y-auto pr-1">
              {members.map((member) => {
                const isCaptain = isCaptainRole(member.role);

                return (
                  <li
                    key={member.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-2.5 py-1.5"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="size-7 shrink-0">
                        <AvatarPreview config={member.avatar} frameless />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-foreground">
                          {member.displayName}
                        </p>
                        <p className="truncate text-[10px] text-muted-foreground">
                          {member.departmentName}
                        </p>
                      </div>
                    </div>

                    {isCaptain && (
                      <span
                        aria-label={`${member.displayName} — Kaptan`}
                        className="inline-flex shrink-0 items-center gap-1 rounded-full border border-primary/25 bg-accent px-2 py-0.5 text-[10px] font-medium text-primary"
                      >
                        <Shield className="size-2.5" aria-hidden="true" />
                        <span>Kaptan</span>
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
