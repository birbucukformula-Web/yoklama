"use client";

import { cn } from "cn";
import { AvatarPreview } from "@/src/features/avatar/components/avatar-preview";
import type {
  ActiveWorkshopMember,
  WorkshopCoordinate,
} from "@/src/features/workshop/types/workshop";

interface WorkshopMemberProps {
  member: ActiveWorkshopMember;
  position: WorkshopCoordinate;
  compact?: boolean;
}

export function WorkshopMember({
  member,
  position,
  compact = false,
}: WorkshopMemberProps) {
  return (
    <div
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
          compact
            ? "size-8 sm:size-10"
            : "size-11 sm:size-14 md:size-16"
        )}
      >
        <AvatarPreview config={member.avatar} frameless />
      </div>

      <span
        className={cn(
          "mt-0.5 max-w-20 truncate rounded-md border border-border bg-card/95 px-1.5 py-0.5 text-center font-medium text-foreground shadow-xs sm:max-w-24",
          compact ? "text-[10px] leading-tight" : "text-[11px] leading-tight"
        )}
      >
        {member.displayName}
      </span>
    </div>
  );
}
