"use client";

import { cn } from "cn";
import { AvatarPreview } from "@/src/features/avatar/components/avatar-preview";
import type {
  ActiveWorkshopMember,
  WorkshopCoordinate,
} from "@/src/features/workshop/types/workshop";

export type WorkshopMemberDensity = "normal" | "compact" | "dense";

interface WorkshopMemberProps {
  member: ActiveWorkshopMember;
  position: WorkshopCoordinate;
  density?: WorkshopMemberDensity;
}

export function WorkshopMember({
  member,
  position,
  density = "normal",
}: WorkshopMemberProps) {
  return (
    <div
      title={member.displayName}
      style={{
        left: `${position.x}%`,
        top: `${position.y}%`,
        zIndex: Math.round(position.y),
      }}
      className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center select-none"
    >
      <div
        className={cn(
          "shrink-0",
          density === "dense"
            ? "size-5 sm:size-7 md:size-8"
            : density === "compact"
              ? "size-8 sm:size-10"
              : "size-10 min-[375px]:size-11 sm:size-14 md:size-16"
        )}
      >
        <AvatarPreview config={member.avatar} frameless />
      </div>

      <span
        className={cn(
          "mt-0.5 max-w-20 truncate rounded-md border border-border bg-card/95 px-1.5 py-0.5 text-center font-medium text-foreground shadow-xs sm:max-w-24",
          density === "dense"
            ? "hidden text-[9px] leading-tight lg:inline-block"
            : density === "compact"
              ? "text-[10px] leading-tight"
              : "text-[10px] leading-tight min-[375px]:text-[11px]"
        )}
      >
        {member.displayName}
      </span>
    </div>
  );
}
