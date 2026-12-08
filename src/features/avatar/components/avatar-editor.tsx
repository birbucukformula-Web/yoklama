"use client";

import { useState } from "react";
import Link from "next/link";
import { Backpack, CheckCircle2, Lock, ShoppingBag } from "lucide-react";
import { cn } from "cn";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { AvatarCategoryTabs } from "@/src/features/avatar/components/avatar-category-tabs";
import { AvatarColorPicker } from "@/src/features/avatar/components/avatar-color-picker";
import { AvatarItemPicker } from "@/src/features/avatar/components/avatar-item-picker";
import { AvatarPreview } from "@/src/features/avatar/components/avatar-preview";
import {
  areAvatarConfigsEqual,
  canEquipItem,
  getAvatarItemById,
  getEditorItemsByCategory,
} from "@/src/features/avatar/data/mock-ownership";
import {
  AVATAR_CATEGORIES,
  CATEGORY_COLOR_OPTIONS,
} from "@/src/features/avatar/data/starter-items";
import { useMemberAvatar } from "@/src/features/avatar/providers/member-avatar-provider";
import type {
  AvatarCategory,
  AvatarConfiguration,
  AvatarCosmeticItem,
} from "@/src/features/avatar/types/avatar";

function AvatarEditorInner() {
  const { savedAvatar, ownedItemIds, saveAvatar } = useMemberAvatar();
  const [activeCategory, setActiveCategory] = useState<AvatarCategory>("hair");
  const [prevSavedAvatar, setPrevSavedAvatar] =
    useState<AvatarConfiguration>(savedAvatar);
  const [draftConfig, setDraftConfig] =
    useState<AvatarConfiguration>(savedAvatar);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);

  if (prevSavedAvatar !== savedAvatar) {
    setPrevSavedAvatar(savedAvatar);
    setDraftConfig(savedAvatar);
  }

  const activeCategoryDef =
    AVATAR_CATEGORIES.find((cat) => cat.id === activeCategory) ??
    AVATAR_CATEGORIES[0];
  const categoryItems = getEditorItemsByCategory(activeCategory);
  const categoryColors = CATEGORY_COLOR_OPTIONS[activeCategory];
  const selectedItem = getAvatarItemById(
    activeCategory,
    draftConfig.items[activeCategory]
  );
  const isColorDisabled = !selectedItem?.colorable;
  const hasUnsavedChanges = !areAvatarConfigsEqual(draftConfig, savedAvatar);

  function handleSelectItem(itemId: string) {
    const candidate = getAvatarItemById(activeCategory, itemId);
    if (!candidate || !canEquipItem(candidate, ownedItemIds)) {
      return;
    }

    setSaveFeedback(null);
    setLockedNotice(null);
    setDraftConfig((previous) => ({
      ...previous,
      items: {
        ...previous.items,
        [activeCategory]: itemId,
      },
    }));
  }

  function handleSelectLockedItem(item: AvatarCosmeticItem) {
    setSaveFeedback(null);
    setLockedNotice(
      `"${item.name}" henüz envanterinde bulunmuyor. Yalnızca ücretsiz veya sahip olduğun kozmetik eşyaları kuşanabilirsin.`
    );
  }

  function handleSelectColor(hex: string) {
    setSaveFeedback(null);
    setLockedNotice(null);
    setDraftConfig((previous) => ({
      ...previous,
      colors: {
        ...previous.colors,
        [activeCategory]: hex,
      },
    }));
  }

  function handleSave() {
    if (!hasUnsavedChanges) {
      return;
    }

    saveAvatar(draftConfig);
    setLockedNotice(null);
    setSaveFeedback(
      "Değişiklikler oturum önizlemesine kaydedildi. Kalıcı kayıt backend aşamasında eklenecektir."
    );
  }

  function handleCancel() {
    setDraftConfig(savedAvatar);
    setSaveFeedback(null);
    setLockedNotice(null);
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Avatarını Düzenle
          </h1>
          <p className="text-sm text-muted-foreground">
            Mevcut avatarını istediğin zaman düzenleyebilirsin.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/shop"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-9 gap-2 px-3 text-xs font-medium"
            )}
          >
            <ShoppingBag className="size-4" aria-hidden="true" />
            <span>Mağaza</span>
          </Link>
          <Link
            href="/inventory"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-9 gap-2 px-3 text-xs font-medium"
            )}
          >
            <Backpack className="size-4" aria-hidden="true" />
            <span>Envanter</span>
          </Link>
        </div>
      </div>

      <Card className="border border-border bg-card shadow-xs ring-0">
        <CardContent className="p-5 sm:p-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr] lg:items-start">
            <div className="mx-auto flex w-full max-w-[260px] flex-col items-center gap-4">
              <AvatarPreview config={draftConfig} />

              <AvatarColorPicker
                categoryLabel={activeCategoryDef.label}
                colors={categoryColors}
                selectedColor={draftConfig.colors[activeCategory]}
                disabled={isColorDisabled}
                onSelectColor={handleSelectColor}
              />

              {hasUnsavedChanges && (
                <p
                  role="status"
                  className="w-full rounded-lg border border-primary/25 bg-accent px-3 py-1.5 text-center text-xs font-medium text-accent-foreground"
                >
                  Kaydedilmemiş değişiklikler var
                </p>
              )}
            </div>

            <div className="flex min-w-0 flex-col justify-between gap-5">
              <div className="space-y-4">
                <AvatarCategoryTabs
                  categories={AVATAR_CATEGORIES}
                  activeCategory={activeCategory}
                  onSelectCategory={(category) => {
                    setActiveCategory(category);
                    setLockedNotice(null);
                  }}
                />

                <AvatarItemPicker
                  category={activeCategory}
                  items={categoryItems}
                  selectedItemId={draftConfig.items[activeCategory]}
                  activeColor={draftConfig.colors[activeCategory]}
                  showOwnershipStatus
                  ownedItemIds={ownedItemIds}
                  onSelectItem={handleSelectItem}
                  onSelectLockedItem={handleSelectLockedItem}
                />
              </div>

              {lockedNotice && (
                <div
                  role="status"
                  className="flex flex-col gap-2 rounded-lg border border-border bg-background p-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-2">
                    <Lock
                      className="mt-0.5 size-3.5 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span>{lockedNotice}</span>
                  </div>
                  <Link
                    href="/shop"
                    className="shrink-0 font-medium text-primary hover:underline"
                  >
                    Mağazaya Git
                  </Link>
                </div>
              )}

              {saveFeedback && (
                <div
                  role="status"
                  aria-live="polite"
                  className="flex items-start gap-2 rounded-lg border border-emerald-600/25 bg-emerald-600/10 px-3 py-2.5 text-xs text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/15 dark:text-emerald-300"
                >
                  <CheckCircle2
                    className="mt-0.5 size-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{saveFeedback}</span>
                </div>
              )}

              <Separator />

              <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  disabled={!hasUnsavedChanges}
                  onClick={handleCancel}
                  className="h-10 w-full px-5 text-sm font-medium sm:w-auto"
                >
                  İptal
                </Button>
                <Button
                  type="button"
                  disabled={!hasUnsavedChanges}
                  onClick={handleSave}
                  className="h-10 w-full px-6 text-sm font-medium sm:w-auto"
                >
                  Değişiklikleri Kaydet
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function AvatarEditor() {
  const { activeAccount } = useMemberAvatar();
  return <AvatarEditorInner key={activeAccount?.id ?? "guest"} />;
}
