"use client";

import Image from "next/image";
import { cn } from "cn";
import { getAvatarItemById } from "@/src/features/avatar/data/mock-ownership";
import { AVATAR_BASE_ASSET } from "@/src/features/avatar/data/starter-items";
import type { AvatarConfiguration } from "@/src/features/avatar/types/avatar";

interface AvatarLayerProps {
  assetPath: string;
  tintColor?: string;
  zIndexClassName?: string;
}

export function AvatarLayer({
  assetPath,
  tintColor,
  zIndexClassName,
}: AvatarLayerProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 select-none",
        zIndexClassName
      )}
      style={{ isolation: "isolate" }}
    >
      <Image
        src={assetPath}
        alt=""
        fill
        unoptimized
        draggable={false}
        className="object-contain [image-rendering:pixelated]"
      />
      {tintColor && (
        <div
          className="absolute inset-0 mix-blend-multiply"
          style={{
            backgroundColor: tintColor,
            maskImage: `url(${assetPath})`,
            WebkitMaskImage: `url(${assetPath})`,
            maskSize: "contain",
            WebkitMaskSize: "contain",
            maskRepeat: "no-repeat",
            WebkitMaskRepeat: "no-repeat",
            maskPosition: "center",
            WebkitMaskPosition: "center",
          }}
        />
      )}
    </div>
  );
}

interface AvatarPreviewProps {
  config: AvatarConfiguration;
  frameless?: boolean;
  className?: string;
}

export function AvatarPreview({
  config,
  frameless = false,
  className,
}: AvatarPreviewProps) {
  const bottomItem = getAvatarItemById("bottom", config.items.bottom);
  const topItem = getAvatarItemById("top", config.items.top);
  const hairItem = getAvatarItemById("hair", config.items.hair);
  const accessoryItem = getAvatarItemById("accessory", config.items.accessory);

  const descriptionParts = [
    hairItem?.name ? `Saç: ${hairItem.name}` : null,
    topItem?.name ? `Üst: ${topItem.name}` : null,
    bottomItem?.name ? `Alt: ${bottomItem.name}` : null,
    accessoryItem?.assetPath ? `Aksesuar: ${accessoryItem.name}` : null,
  ].filter(Boolean);

  return (
    <div
      role="img"
      aria-label={`Avatar önizlemesi (${descriptionParts.join(", ")})`}
      className={cn(
        "relative isolate aspect-square w-full overflow-hidden",
        !frameless && "rounded-xl border border-border bg-background",
        className
      )}
    >
      <div className={cn("relative size-full", !frameless && "p-3")}>
        <div className="relative size-full">
          {/* Layer 1: Base character */}
          <AvatarLayer
            assetPath={AVATAR_BASE_ASSET.assetPath}
            zIndexClassName="z-10"
          />

          {/* Layer 2: Bottom clothing */}
          {bottomItem?.assetPath && (
            <AvatarLayer
              assetPath={bottomItem.assetPath}
              tintColor={bottomItem.colorable ? config.colors.bottom : undefined}
              zIndexClassName="z-20"
            />
          )}

          {/* Layer 3: Top clothing */}
          {topItem?.assetPath && (
            <AvatarLayer
              assetPath={topItem.assetPath}
              tintColor={topItem.colorable ? config.colors.top : undefined}
              zIndexClassName="z-30"
            />
          )}

          {/* Layer 4: Hair */}
          {hairItem?.assetPath && (
            <AvatarLayer
              assetPath={hairItem.assetPath}
              tintColor={hairItem.colorable ? config.colors.hair : undefined}
              zIndexClassName="z-40"
            />
          )}

          {/* Layer 5: Accessories */}
          {accessoryItem?.assetPath && (
            <AvatarLayer
              assetPath={accessoryItem.assetPath}
              tintColor={
                accessoryItem.colorable ? config.colors.accessory : undefined
              }
              zIndexClassName="z-50"
            />
          )}
        </div>
      </div>
    </div>
  );
}
