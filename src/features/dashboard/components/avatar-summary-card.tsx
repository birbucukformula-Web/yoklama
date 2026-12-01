import Link from "next/link";
import { Pencil } from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AvatarPreview } from "@/src/features/avatar/components/avatar-preview";
import type { AvatarConfiguration } from "@/src/features/avatar/types/avatar";

interface AvatarSummaryCardProps {
  avatar: AvatarConfiguration;
}

export function AvatarSummaryCard({ avatar }: AvatarSummaryCardProps) {
  return (
    <Card className="h-full border border-border bg-card ring-0">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold text-foreground">
          Avatarın
        </CardTitle>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col items-center justify-between gap-4">
        <AvatarPreview config={avatar} className="max-w-28" />

        <Link
          href="/avatar"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-9 w-full gap-2 text-xs font-medium"
          )}
        >
          <Pencil className="size-3.5" aria-hidden="true" />
          <span>Avatarını Düzenle</span>
        </Link>
      </CardContent>
    </Card>
  );
}
