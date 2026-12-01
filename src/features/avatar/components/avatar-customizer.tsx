"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { AvatarCategoryTabs } from "@/src/features/avatar/components/avatar-category-tabs";
import { AvatarColorPicker } from "@/src/features/avatar/components/avatar-color-picker";
import { AvatarItemPicker } from "@/src/features/avatar/components/avatar-item-picker";
import { AvatarPreview } from "@/src/features/avatar/components/avatar-preview";
import {
  AVATAR_CATEGORIES,
  CATEGORY_COLOR_OPTIONS,
  DEFAULT_AVATAR_CONFIG,
  STARTER_ITEMS,
  getStarterItemById,
} from "@/src/features/avatar/data/starter-items";
import type {
  AvatarCategory,
  AvatarConfiguration,
} from "@/src/features/avatar/types/avatar";

const IS_DEVELOPMENT = process.env.NODE_ENV === "development";

export function AvatarCustomizer() {
  const router = useRouter();
  const [activeCategory, setActiveCategory] = useState<AvatarCategory>("hair");
  const [config, setConfig] = useState<AvatarConfiguration>(
    DEFAULT_AVATAR_CONFIG
  );
  const [prodNotice, setProdNotice] = useState<string | null>(null);

  const activeCategoryDef =
    AVATAR_CATEGORIES.find((cat) => cat.id === activeCategory) ??
    AVATAR_CATEGORIES[0];
  const categoryItems = STARTER_ITEMS[activeCategory];
  const categoryColors = CATEGORY_COLOR_OPTIONS[activeCategory];
  const selectedItem = getStarterItemById(
    activeCategory,
    config.items[activeCategory]
  );
  const isColorDisabled = !selectedItem?.colorable;

  function handleSelectItem(itemId: string) {
    setProdNotice(null);
    setConfig((previous) => ({
      ...previous,
      items: {
        ...previous.items,
        [activeCategory]: itemId,
      },
    }));
  }

  function handleSelectColor(hex: string) {
    setProdNotice(null);
    setConfig((previous) => ({
      ...previous,
      colors: {
        ...previous.colors,
        [activeCategory]: hex,
      },
    }));
  }

  function handleContinue() {
    if (IS_DEVELOPMENT) {
      router.push("/dashboard");
      return;
    }

    setProdNotice(
      "Avatar kaydetme ve ilk giriş tamamlama akışı kimlik doğrulama aşamasında aktif edilecektir."
    );
  }

  return (
    <div className="w-full max-w-2xl space-y-4">
      <Card className="border border-border bg-card shadow-xs ring-0">
        <CardHeader className="items-center space-y-1 pt-4 pb-2 text-center">
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Avatarını Oluştur
          </h1>
          <p className="text-sm text-muted-foreground">
            İlk girişte atölyede seni temsil edecek başlangıç avatarını seç.
          </p>
        </CardHeader>

        <CardContent className="pt-3 pb-5">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-[220px_1fr] md:items-start">
            <div className="mx-auto flex w-full max-w-[220px] flex-col items-center gap-4">
              <AvatarPreview config={config} />

              <AvatarColorPicker
                categoryLabel={activeCategoryDef.label}
                colors={categoryColors}
                selectedColor={config.colors[activeCategory]}
                disabled={isColorDisabled}
                onSelectColor={handleSelectColor}
              />
            </div>

            <div className="flex min-w-0 flex-col justify-between gap-5">
              <div className="space-y-4">
                <AvatarCategoryTabs
                  categories={AVATAR_CATEGORIES}
                  activeCategory={activeCategory}
                  onSelectCategory={setActiveCategory}
                />

                <AvatarItemPicker
                  category={activeCategory}
                  items={categoryItems}
                  selectedItemId={config.items[activeCategory]}
                  activeColor={config.colors[activeCategory]}
                  onSelectItem={handleSelectItem}
                />
              </div>

              {prodNotice && (
                <p
                  role="status"
                  className="rounded-lg border border-border bg-background px-3 py-2 text-xs text-muted-foreground"
                >
                  {prodNotice}
                </p>
              )}

              <div className="flex justify-end pt-1">
                <Button
                  type="button"
                  onClick={handleContinue}
                  className="h-10 w-full px-6 text-sm font-medium sm:w-auto sm:min-w-36"
                >
                  Devam Et
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {IS_DEVELOPMENT && (
        <p className="text-center text-xs text-muted-foreground">
          Geliştirme Önizleme: &ldquo;Devam Et&rdquo; butonu yalnızca geliştirme
          ortamında <code>/dashboard</code> ekranına yönlendirir ve geçici
          piksel-art yer tutucu varlıklar kullanılır.
        </p>
      )}
    </div>
  );
}
