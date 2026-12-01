"use client";

import { Check } from "lucide-react";
import { cn } from "cn";
import type { AvatarColorOption } from "@/src/features/avatar/types/avatar";

interface AvatarColorPickerProps {
  categoryLabel: string;
  colors: AvatarColorOption[];
  selectedColor: string;
  disabled?: boolean;
  onSelectColor: (hex: string) => void;
}

export function AvatarColorPicker({
  categoryLabel,
  colors,
  selectedColor,
  disabled = false,
  onSelectColor,
}: AvatarColorPickerProps) {
  return (
    <div className="space-y-2">
      <p className="text-center text-xs font-medium text-muted-foreground">
        {categoryLabel} Rengi
      </p>
      <div
        role="group"
        aria-label={`${categoryLabel} renk seçenekleri`}
        className="flex flex-wrap items-center justify-center gap-2.5"
      >
        {colors.map((color) => {
          const isSelected =
            !disabled &&
            color.hex.toLowerCase() === selectedColor.toLowerCase();
          const isLightSwatch =
            color.hex.toLowerCase() === "#e4e4e7" ||
            color.hex.toLowerCase() === "#f4f4f5";

          return (
            <button
              key={color.id}
              type="button"
              disabled={disabled}
              aria-label={`${categoryLabel} rengi: ${color.label}`}
              aria-pressed={isSelected}
              title={color.label}
              onClick={() => onSelectColor(color.hex)}
              style={{ backgroundColor: color.hex }}
              className={cn(
                "inline-flex size-7 items-center justify-center rounded-full border border-border transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40",
                isSelected &&
                  "ring-2 ring-primary ring-offset-2 ring-offset-card"
              )}
            >
              {isSelected && (
                <Check
                  className={cn(
                    "size-3.5",
                    isLightSwatch ? "text-zinc-900" : "text-white"
                  )}
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
