"use client";

import { cn } from "cn";
import { SHOP_CATEGORY_FILTERS } from "@/src/features/shop/data/mock-shop-items";
import type { ShopCategoryFilterValue } from "@/src/features/shop/types/shop";

interface ShopCategoryFilterProps {
  activeCategory: ShopCategoryFilterValue;
  onSelectCategory: (category: ShopCategoryFilterValue) => void;
  ariaLabel?: string;
}

export function ShopCategoryFilter({
  activeCategory,
  onSelectCategory,
  ariaLabel = "Kategori filtresi",
}: ShopCategoryFilterProps) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="flex flex-wrap gap-2"
    >
      {SHOP_CATEGORY_FILTERS.map((filter) => {
        const isActive = filter.id === activeCategory;

        return (
          <button
            key={filter.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectCategory(filter.id)}
            className={cn(
              "inline-flex h-9 items-center justify-center rounded-lg border px-3.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring",
              isActive
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-foreground hover:bg-accent hover:text-accent-foreground"
            )}
          >
            {filter.label}
          </button>
        );
      })}
    </div>
  );
}
