"use client";

import { Shield } from "lucide-react";
import { cn } from "cn";
import { AvatarPreview } from "@/src/features/avatar/components/avatar-preview";
import { isCaptainRole } from "@/src/features/organization/data/mock-organization";
import type {
  NameplatePlacement,
  SeatFacing,
} from "@/src/features/workshop/types/scene-layout";
import type {
  ActiveWorkshopMember,
  WorkshopCoordinate,
} from "@/src/features/workshop/types/workshop";

export type WorkshopMemberDensity = "normal" | "compact" | "dense";

interface WorkshopMemberAvatarProps {
  member: ActiveWorkshopMember;
  position: WorkshopCoordinate;
  facing: SeatFacing;
  isCurrentUser?: boolean;
}

/**
 * Seated back-view head overlay for "up"-facing workstations.
 * Derived dynamically from the member's real equipped hair color and headgear
 * so customizable identities remain live while clearly orienting the avatar
 * toward their table and computer.
 */
function SeatedBackHeadOverlay({
  hairColor,
  hasBeanie,
  hasHeadphones,
  accessoryColor,
}: {
  hairColor: string;
  hasBeanie: boolean;
  hasHeadphones: boolean;
  accessoryColor: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      shapeRendering="crispEdges"
      className="pointer-events-none absolute inset-0 z-[55] size-full"
    >
      {/* Back of head filled with the member's real equipped hair color */}
      <rect x="9" y="5" width="14" height="10" fill={hairColor} />
      {/* Subtle top highlight for clear separation from dark chairs */}
      <rect x="10" y="6" width="12" height="2" fill="#FFFFFF" fillOpacity="0.14" />
      {/* Subtle lower nape shading & pixel outline matching 32x32 base-character.svg */}
      <rect x="10" y="13" width="12" height="2" fill="#18181B" fillOpacity="0.24" />
      <rect x="9" y="5" width="1" height="10" fill="#18181B" />
      <rect x="22" y="5" width="1" height="10" fill="#18181B" />
      <rect x="10" y="15" width="12" height="1" fill="#18181B" />
      {/* Preserve top headgear silhouette from behind */}
      {hasBeanie && (
        <>
          <rect x="9" y="3" width="14" height="5" fill={accessoryColor} />
          <rect x="8" y="6" width="16" height="2" fill="#18181B" fillOpacity="0.25" />
        </>
      )}
      {hasHeadphones && (
        <>
          <rect x="9" y="3" width="14" height="2" fill={accessoryColor} />
          <rect x="7" y="8" width="2" height="5" fill={accessoryColor} />
          <rect x="23" y="8" width="2" height="5" fill={accessoryColor} />
        </>
      )}
    </svg>
  );
}

/**
 * Seated working avatar layer rendered at true Y-depth between modular chairs
 * and tables. Preserves existing customizable AvatarPreview cosmetics and
 * public-only metadata while improving rear-facing separation from chairs.
 */
export function WorkshopMemberAvatar({
  member,
  position,
  facing,
  isCurrentUser = false,
}: WorkshopMemberAvatarProps) {
  const isCaptain = isCaptainRole(member.role);
  const accessibleTitle = [
    member.displayName,
    member.departmentName,
    isCaptain ? "Kaptan" : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const isBackFacing = facing === "up";
  const hasBeanie = member.avatar.items.accessory === "accessory-beanie";
  const hasHeadphones = member.avatar.items.accessory === "accessory-headphones";

  return (
    <div
      data-workshop-member-id={member.id}
      data-workshop-member-facing={facing}
      data-current-user={isCurrentUser ? "true" : undefined}
      title={accessibleTitle}
      style={{
        left: `${position.x}%`,
        top: `${position.y}%`,
      }}
      className="pointer-events-auto absolute aspect-square w-[3.85%] -translate-x-1/2 -translate-y-1/2 select-none"
    >
      <div
        className={cn(
          "relative size-full",
          facing === "right" && "-scale-x-100"
        )}
        style={{
          // Tuck seated lower legs cleanly behind desk/chair geometry while
          // keeping full head, hair, and upper shoulders clearly visible.
          clipPath: isBackFacing ? "inset(0 0 18% 0)" : "inset(0 0 16% 0)",
          filter: isBackFacing
            ? "drop-shadow(0 -1px 0 rgba(255, 248, 240, 0.55))"
            : undefined,
        }}
      >
        <AvatarPreview config={member.avatar} frameless />
        {isBackFacing && (
          <SeatedBackHeadOverlay
            hairColor={member.avatar.colors.hair}
            hasBeanie={hasBeanie}
            hasHeadphones={hasHeadphones}
            accessoryColor={member.avatar.colors.accessory}
          />
        )}
      </div>
    </div>
  );
}

interface WorkshopMemberNameplateProps {
  member: ActiveWorkshopMember;
  position: WorkshopCoordinate;
  placement: NameplatePlacement;
  density?: WorkshopMemberDensity;
  isCurrentUser?: boolean;
  isHighlighted?: boolean;
}

/**
 * Refined lighter, smaller member nameplate rendered in the top overlay layer.
 * Current user receives a subtle red border accent and small red dot (no "Sen"
 * pill or thick red box), plus a gentle pulse animation during Find Self.
 */
export function WorkshopMemberNameplate({
  member,
  position,
  placement,
  density = "normal",
  isCurrentUser = false,
  isHighlighted = false,
}: WorkshopMemberNameplateProps) {
  const isCaptain = isCaptainRole(member.role);

  return (
    <div
      data-workshop-nameplate-id={member.id}
      data-current-user-nameplate={isCurrentUser ? "true" : undefined}
      style={{
        left: `${position.x}%`,
        top: `${position.y}%`,
      }}
      className={cn(
        "pointer-events-none absolute -translate-x-1/2 select-none",
        placement === "above" ? "-translate-y-full" : "translate-y-0",
        density === "dense" && !isCurrentUser && "hidden lg:block"
      )}
    >
      <div
        className={cn(
          "inline-flex max-w-16 items-center gap-0.5 rounded-[4px] border px-1 py-0 text-center shadow-[0_1px_2px_rgba(45,30,20,0.06)] transition-shadow sm:max-w-24 sm:gap-1 sm:px-1.5 sm:py-[1px]",
          isCurrentUser
            ? "border-primary/45 bg-card/95 text-foreground"
            : "border-border/75 bg-card/88 text-foreground",
          isCurrentUser &&
            isHighlighted &&
            "ring-2 ring-primary/45 animate-pulse"
        )}
      >
        {isCurrentUser && (
          <span
            aria-hidden="true"
            className="size-1 shrink-0 rounded-full bg-primary sm:size-1.5"
          />
        )}
        {isCaptain && (
          <Shield
            className="size-1.5 shrink-0 text-primary sm:size-2"
            aria-label="Kaptan"
          />
        )}
        <span
          className={cn(
            "truncate font-medium whitespace-nowrap",
            density === "dense"
              ? "text-[6px] leading-tight"
              : density === "compact"
                ? "text-[6.5px] leading-tight"
                : "text-[6px] leading-tight sm:text-[8.5px]"
          )}
        >
          {member.displayName}
        </span>
      </div>
    </div>
  );
}
