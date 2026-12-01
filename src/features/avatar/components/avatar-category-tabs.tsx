"use client";

import { cn } from "cn";
import type {
  AvatarCategory,
  AvatarCategoryDefinition,
} from "@/src/features/avatar/types/avatar";

interface AvatarCategoryTabsProps {
  categories: AvatarCategoryDefinition[];
  activeCategory: AvatarCategory;
  onSelectCategory: (category: AvatarCategory) => void;
}

export function AvatarCategoryTabs({
  categories,
  activeCategory,
  onSelectCategory,
}: AvatarCategoryTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Avatar kategorileri"
      className="flex border-b border-border"
    >
      {categories.map((category) => {
        const isActive = category.id === activeCategory;

        return (
          <button
            key={category.id}
            type="button"
            role="tab"
            id={`avatar-tab-${category.id}`}
            aria-selected={isActive}
            aria-controls={`avatar-panel-${category.id}`}
            onClick={() => onSelectCategory(category.id)}
            className={cn(
              "relative -mb-px flex-1 border-b-2 px-2 py-2.5 text-center text-sm font-medium transition-colors focus-visible:rounded-t-md focus-visible:outline-2 focus-visible:outline-ring",
              isActive
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {category.label}
          </button>
        );
      })}
    </div>
  );
}
