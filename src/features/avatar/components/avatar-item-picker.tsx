"use client";

import { Ban, Check, Lock } from "lucide-react";
import { cn } from "cn";
import { AvatarLayer } from "@/src/features/avatar/components/avatar-preview";
import { getItemOwnershipStatus } from "@/src/features/avatar/data/mock-ownership";
import type {
  AvatarCategory,
  AvatarCosmeticItem,
  AvatarOwnershipStatus,
} from "@/src/features/avatar/types/avatar";

const OWNERSHIP_LABELS: Record<AvatarOwnershipStatus, string> = {
  starter: "Ücretsiz",
  owned: "Sahipsin",
  unowned: "Mağazada",
};

interface AvatarItemPickerProps {
  category: AvatarCategory;
  items: AvatarCosmeticItem[];
  selectedItemId: string;
  activeColor: string;
  showOwnershipStatus?: boolean;
  ownedItemIds?: readonly string[];
  onSelectItem: (itemId: string) => void;
  onSelectLockedItem?: (item: AvatarCosmeticItem) => void;
}

export function AvatarItemPicker({
  category,
  items,
  selectedItemId,
  activeColor,
  showOwnershipStatus = false,
  ownedItemIds,
  onSelectItem,
  onSelectLockedItem,
}: AvatarItemPickerProps) {
  return (
    <div
      role="tabpanel"
      id={`avatar-panel-${category}`}
      aria-labelledby={`avatar-tab-${category}`}
      className="grid grid-cols-2 gap-2.5 sm:grid-cols-3"
    >
      {items.map((item) => {
        const ownership = getItemOwnershipStatus(item, ownedItemIds);
        const isLocked = showOwnershipStatus && ownership === "unowned";
        const isSelected = !isLocked && item.id === selectedItemId;

        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={isLocked ? undefined : isSelected}
            aria-disabled={isLocked || undefined}
            onClick={() => {
              if (isLocked) {
                onSelectLockedItem?.(item);
                return;
              }
              onSelectItem(item.id);
            }}
            className={cn(
              "relative flex flex-col items-center justify-center gap-2 rounded-xl border p-3 text-center transition-colors focus-visible:outline-2 focus-visible:outline-ring",
              isLocked
                ? "cursor-not-allowed border-dashed border-border bg-muted/40 text-muted-foreground"
                : isSelected
                  ? "border-primary bg-accent/60 text-foreground"
                  : "border-border bg-background text-foreground hover:border-primary/50 hover:bg-accent/30"
            )}
          >
            {isSelected && (
              <span
                aria-hidden="true"
                className="absolute top-2 right-2 inline-flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground"
              >
                <Check className="size-3" />
              </span>
            )}

            {isLocked && (
              <span
                aria-hidden="true"
                className="absolute top-2 right-2 inline-flex size-5 items-center justify-center rounded-full border border-border bg-card text-muted-foreground"
              >
                <Lock className="size-3" />
              </span>
            )}

            <div
              className={cn(
                "relative flex size-14 items-center justify-center",
                isLocked && "opacity-55"
              )}
            >
              {item.assetPath ? (
                <AvatarLayer
                  assetPath={item.assetPath}
                  tintColor={item.colorable ? activeColor : undefined}
                />
              ) : (
                <Ban
                  className="size-6 text-muted-foreground"
                  aria-hidden="true"
                />
              )}
            </div>

            <div className="flex max-w-full flex-col items-center gap-0.5">
              <span className="max-w-full truncate text-xs font-medium">
                {item.name}
              </span>
              {showOwnershipStatus && (
                <span
                  className={cn(
                    "text-[10px] font-medium",
                    ownership === "owned"
                      ? "text-primary"
                      : "text-muted-foreground"
                  )}
                >
                  {OWNERSHIP_LABELS[ownership]}
                </span>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
