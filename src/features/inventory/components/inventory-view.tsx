"use client";

import { useState } from "react";
import Link from "next/link";
import { Backpack, CheckCircle2, Pencil, ShoppingBag } from "lucide-react";
import { cn } from "cn";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getAllAvailableInventoryItems } from "@/src/features/avatar/data/mock-ownership";
import { useMemberAvatar } from "@/src/features/avatar/providers/member-avatar-provider";
import type { AvatarCosmeticItem } from "@/src/features/avatar/types/avatar";
import { InventoryItemCard } from "@/src/features/inventory/components/inventory-item-card";
import { ShopCategoryFilter } from "@/src/features/shop/components/shop-category-filter";
import type { ShopCategoryFilterValue } from "@/src/features/shop/types/shop";

type InventorySourceFilter = "all" | "shop";

export function InventoryView() {
  const { savedAvatar, ownedItemIds, equipItem } = useMemberAvatar();
  const [activeCategory, setActiveCategory] =
    useState<ShopCategoryFilterValue>("all");
  const [sourceFilter, setSourceFilter] =
    useState<InventorySourceFilter>("all");
  const [equipFeedback, setEquipFeedback] = useState<string | null>(null);

  const availableItems = getAllAvailableInventoryItems(ownedItemIds);

  const filteredItems = availableItems.filter((item) => {
    const matchesCategory =
      activeCategory === "all" || item.category === activeCategory;
    const matchesSource =
      sourceFilter === "all" || item.source === sourceFilter;
    return matchesCategory && matchesSource;
  });

  function handleEquip(item: AvatarCosmeticItem) {
    const equipped = equipItem(item.category, item.id);
    if (equipped) {
      setEquipFeedback(`"${item.name}" avatarına uygulandı.`);
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Envanterim
          </h1>
          <p className="text-sm text-muted-foreground">
            Sahip olduğun ve ücretsiz başlangıç kozmetik eşyalarını görüntüle ve
            avatarında kullan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/avatar"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-9 gap-2 px-3 text-xs font-medium"
            )}
          >
            <Pencil className="size-4" aria-hidden="true" />
            <span>Avatarı Düzenle</span>
          </Link>
          <Link
            href="/shop"
            className={cn(
              buttonVariants({ variant: "default" }),
              "h-9 gap-2 px-3 text-xs font-medium"
            )}
          >
            <ShoppingBag className="size-4" aria-hidden="true" />
            <span>Mağaza</span>
          </Link>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <ShopCategoryFilter
          activeCategory={activeCategory}
          onSelectCategory={(category) => {
            setActiveCategory(category);
            setEquipFeedback(null);
          }}
          ariaLabel="Envanter kategori filtresi"
        />

        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            size="sm"
            variant={sourceFilter === "all" ? "secondary" : "outline"}
            onClick={() => setSourceFilter("all")}
          >
            Tüm Eşyalar
          </Button>
          <Button
            type="button"
            size="sm"
            variant={sourceFilter === "shop" ? "secondary" : "outline"}
            onClick={() => setSourceFilter("shop")}
          >
            Satın Alınanlar
          </Button>
        </div>
      </div>

      {equipFeedback && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-2 rounded-lg border border-emerald-600/25 bg-emerald-600/10 px-3.5 py-2.5 text-xs text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/15 dark:text-emerald-300"
        >
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          <span>{equipFeedback}</span>
        </div>
      )}

      {filteredItems.length === 0 ? (
        <Card className="border border-border bg-card ring-0">
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <div className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <Backpack className="size-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-foreground">
                Bu kategoride eşya bulunmuyor.
              </p>
              <p className="text-xs text-muted-foreground">
                Mağazadan yeni kozmetik eşyalar keşfedebilir veya tüm eşyaları
                görüntüleyebilirsin.
              </p>
            </div>
            <Link
              href="/shop"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "mt-1 h-9 gap-2 px-4 text-xs font-medium"
              )}
            >
              <ShoppingBag className="size-3.5" aria-hidden="true" />
              <span>Mağazaya Git</span>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredItems.map((item) => {
            const isEquipped = savedAvatar.items[item.category] === item.id;
            const previewColor = savedAvatar.colors[item.category];

            return (
              <InventoryItemCard
                key={item.id}
                item={item}
                previewColor={previewColor}
                isEquipped={isEquipped}
                onEquip={handleEquip}
              />
            );
          })}
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Not: Envanter ve kuşandığın eşya değişiklikleri geçici frontend
        önizlemesidir; sayfa yenilendiğinde sıfırlanır.
      </p>
    </div>
  );
}
