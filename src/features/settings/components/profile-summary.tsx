"use client";

import Link from "next/link";
import { Pencil } from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AvatarPreview } from "@/src/features/avatar/components/avatar-preview";
import type { AvatarConfiguration } from "@/src/features/avatar/types/avatar";
import type { MockMemberAccountInfo } from "@/src/features/settings/types/settings";

interface ProfileSummaryProps {
  avatar: AvatarConfiguration;
  account: MockMemberAccountInfo;
}

export function ProfileSummary({ avatar, account }: ProfileSummaryProps) {
  return (
    <Card className="border border-border bg-card py-0 ring-0">
      <CardContent className="flex flex-col items-center gap-4 p-5 text-center sm:flex-row sm:justify-between sm:p-6 sm:text-left">
        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <AvatarPreview config={avatar} className="size-20 shrink-0" />

          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <h2 className="text-lg font-semibold tracking-tight text-foreground">
                {account.fullName}
              </h2>
              <span className="rounded-md bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground">
                {account.roleLabel}
              </span>
            </div>
            <p className="truncate text-sm text-muted-foreground">
              {account.email}
            </p>
          </div>
        </div>

        <Link
          href="/avatar"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-9 w-full shrink-0 gap-2 px-4 text-xs font-medium sm:w-auto"
          )}
        >
          <Pencil className="size-3.5" aria-hidden="true" />
          <span>Avatarını Düzenle</span>
        </Link>
      </CardContent>
    </Card>
  );
}
