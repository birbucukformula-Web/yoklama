"use client";

import Image from "next/image";
import { Users } from "lucide-react";
import { Card } from "@/components/ui/card";
import { WorkshopMember } from "@/src/features/workshop/components/workshop-member";
import {
  WORKSHOP_BACKGROUND_ASSET,
  getWorkshopMemberPosition,
} from "@/src/features/workshop/data/mock-workshop";
import type {
  ActiveWorkshopMember,
  WorkshopStatus,
} from "@/src/features/workshop/types/workshop";

interface WorkshopSceneProps {
  members: readonly ActiveWorkshopMember[];
  status: WorkshopStatus;
  currentUserId?: string;
  isCurrentUserHighlighted?: boolean;
}

export function WorkshopScene({
  members,
  status,
  currentUserId,
  isCurrentUserHighlighted = false,
}: WorkshopSceneProps) {
  const isEmpty = members.length === 0;
  const density =
    members.length > 40
      ? "dense"
      : members.length > 16
        ? "compact"
        : "normal";

  return (
    <Card className="overflow-hidden border border-border bg-card py-0 ring-0">
      <div className="relative isolate aspect-[16/10] min-h-[260px] w-full overflow-hidden bg-background sm:min-h-[340px]">
        {/* Independent visual layer 1: Pixel-art workshop background */}
        <Image
          src={WORKSHOP_BACKGROUND_ASSET.path}
          alt={WORKSHOP_BACKGROUND_ASSET.alt}
          fill
          unoptimized
          priority
          className="object-cover [image-rendering:pixelated]"
        />

        {/* Independent visual layer 2: Positioned active member avatars */}
        {!isEmpty && (
          <div
            aria-label={`Atölyede görünen üyeler (${members.length})`}
            className="absolute inset-0"
          >
            {members.map((member, index) => {
              const isCurrentUser =
                Boolean(currentUserId) && member.id === currentUserId;

              return (
                <WorkshopMember
                  key={member.id}
                  member={member}
                  position={getWorkshopMemberPosition(
                    index,
                    member.position,
                    members.length
                  )}
                  density={density}
                  isCurrentUser={isCurrentUser}
                  isHighlighted={isCurrentUser && isCurrentUserHighlighted}
                />
              );
            })}
          </div>
        )}

        {/* Empty workshop state */}
        {isEmpty && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/70 p-4 backdrop-blur-[1px]">
            <div className="w-full max-w-xs space-y-2 rounded-xl border border-border bg-card p-5 text-center shadow-xs">
              <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <Users className="size-5" aria-hidden="true" />
              </div>
              <p className="text-sm font-semibold text-foreground">
                {status === "closed"
                  ? "Atölye şu anda kapalı."
                  : "Şu anda görünen üye yok."}
              </p>
              <p className="text-xs text-muted-foreground">
                {status === "closed"
                  ? "Yeni çalışma oturumu açıldığında görünür üyeler burada yer alacaktır."
                  : "Atölyede görünür olmayı seçen aktif üyeler burada yer alır."}
              </p>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
