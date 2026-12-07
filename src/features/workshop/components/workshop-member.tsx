"use client";

import { Shield } from "lucide-react";
import { cn } from "cn";
import { AvatarPreview } from "@/src/features/avatar/components/avatar-preview";
import { isCaptainRole } from "@/src/features/organization/data/mock-organization";
import type {
  ActiveWorkshopMember,
  WorkshopCoordinate,
} from "@/src/features/workshop/types/workshop";

export type WorkshopMemberDensity = "normal" | "compact" | "dense";

interface WorkshopMemberProps {
  member: ActiveWorkshopMember;
  position: WorkshopCoordinate;
  density?: WorkshopMemberDensity;
  isCurrentUser?: boolean;
  isHighlighted?: boolean;
}

/**
 * Public live workshop participant display.
 * Shows ONLY: avatar, name, department name, subtle "Sen" marker for the active user,
 * and an identical subtle Shield icon for any captain role (never unit names,
 * seniority, timestamps, durations, or coins).
 */
export function WorkshopMember({
  member,
  position,
  density = "normal",
  isCurrentUser = false,
  isHighlighted = false,
}: WorkshopMemberProps) {
  const isCaptain = isCaptainRole(member.role);
  const accessibleTitle = [
    member.displayName,
    member.departmentName,
    isCurrentUser ? "Sen" : null,
    isCaptain ? "Kaptan" : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div
      data-workshop-member-id={member.id}
      data-current-user={isCurrentUser ? "true" : undefined}
      title={accessibleTitle}
      style={{
        left: `${position.x}%`,
        top: `${position.y}%`,
        zIndex: isHighlighted
          ? 200
          : isCurrentUser
            ? 120
            : Math.round(position.y),
      }}
      className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center select-none"
    >
      {isCurrentUser && (
        <span className="mb-0.5 inline-flex items-center rounded-full bg-primary px-1.5 py-0.5 text-[9px] font-semibold leading-none text-primary-foreground shadow-xs">
          Sen
        </span>
      )}

      <div
        className={cn(
          "shrink-0 rounded-lg transition-shadow",
          density === "dense"
            ? "size-5 sm:size-7 md:size-8"
            : density === "compact"
              ? "size-8 sm:size-10"
              : "size-10 min-[375px]:size-11 sm:size-14 md:size-16",
          isCurrentUser &&
            "ring-2 ring-primary/80 ring-offset-1 ring-offset-background",
          isHighlighted &&
            "ring-4 ring-primary ring-offset-2 ring-offset-background"
        )}
      >
        <AvatarPreview config={member.avatar} frameless />
      </div>

      <div
        className={cn(
          "mt-0.5 flex max-w-28 flex-col items-center rounded-md border bg-card/95 px-1.5 py-0.5 text-center shadow-xs sm:max-w-32",
          isCurrentUser ? "border-primary/60" : "border-border",
          density === "dense" && !isCurrentUser && "hidden lg:flex"
        )}
      >
        <span
          className={cn(
            "inline-flex max-w-full items-center gap-1 font-medium text-foreground",
            density === "dense"
              ? "text-[9px] leading-tight"
              : density === "compact"
                ? "text-[10px] leading-tight"
                : "text-[10px] leading-tight min-[375px]:text-[11px]"
          )}
        >
          {isCaptain && (
            <Shield
              className="size-2.5 shrink-0 text-primary min-[375px]:size-3"
              aria-label="Kaptan"
            />
          )}
          <span className="truncate">{member.displayName}</span>
        </span>
        {density === "normal" && (
          <span className="hidden max-w-full truncate text-[9px] leading-tight text-muted-foreground sm:block">
            {member.departmentName}
          </span>
        )}
      </div>
    </div>
  );
}
