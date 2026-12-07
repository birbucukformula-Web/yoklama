"use client";

import { useEffect } from "react";
import { AlertCircle, Coins, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { AvatarPreview } from "@/src/features/avatar/components/avatar-preview";
import type { AvatarConfiguration } from "@/src/features/avatar/types/avatar";
import type { ShopCosmeticItem } from "@/src/features/shop/types/shop";
import { composeTryOnAvatar } from "@/src/features/shop/utils/avatar-try-on";

interface PurchaseConfirmationProps {
  item: ShopCosmeticItem | null;
  savedAvatar: AvatarConfiguration;
  coinBalance: number;
  isAlreadyOwned: boolean;
  isSubmitting?: boolean;
  errorMessage: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export function PurchaseConfirmation({
  item,
  savedAvatar,
  coinBalance,
  isAlreadyOwned,
  isSubmitting = false,
  errorMessage,
  onConfirm,
  onCancel,
}: PurchaseConfirmationProps) {
  useEffect(() => {
    if (!item) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCancel();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [item, onCancel]);

  if (!item) {
    return null;
  }

  const composedAvatar = composeTryOnAvatar(savedAvatar, item);
  const remainingBalance = coinBalance - item.price;
  const isInsufficient = remainingBalance < 0;
  const canConfirm = !isAlreadyOwned && !isInsufficient && !isSubmitting;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="purchase-confirm-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label="Onay penceresini kapat"
        onClick={onCancel}
        className="fixed inset-0 bg-foreground/45"
      />

      <div className="relative z-10 w-full max-w-sm rounded-xl border border-border bg-card p-5 shadow-lg sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <h2
            id="purchase-confirm-title"
            className="text-base font-semibold tracking-tight text-foreground"
          >
            Satın Alma Onayı
          </h2>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onCancel}
            aria-label="Kapat"
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        </div>

        {/* Composed avatar try-on preview inside purchase confirmation */}
        <div className="mt-4 flex items-center gap-4 rounded-xl border border-border bg-background p-3.5">
          <div className="size-20 shrink-0">
            <AvatarPreview config={composedAvatar} />
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <p className="truncate text-sm font-semibold text-foreground">
              {item.name}
            </p>
            <p className="text-[11px] text-muted-foreground">
              Avatarındaki önizleme
            </p>
            <p className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
              <Coins className="size-3.5" aria-hidden="true" />
              <span>{item.price} coin</span>
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-2 rounded-xl border border-border bg-background p-3.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Mevcut Bakiye</span>
            <span className="font-semibold text-foreground">
              {coinBalance} coin
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Eşya Fiyatı</span>
            <span className="font-semibold text-foreground">
              -{item.price} coin
            </span>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <span className="font-medium text-foreground">Kalan Bakiye</span>
            <span
              className={
                isInsufficient
                  ? "font-bold text-destructive"
                  : "font-bold text-foreground"
              }
            >
              {isInsufficient ? "Yetersiz" : `${remainingBalance} coin`}
            </span>
          </div>
        </div>

        {(isInsufficient || isAlreadyOwned || errorMessage) && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-lg border border-destructive/30 bg-accent px-3 py-2 text-xs text-destructive"
          >
            <AlertCircle
              className="mt-0.5 size-3.5 shrink-0"
              aria-hidden="true"
            />
            <span>
              {errorMessage ??
                (isAlreadyOwned
                  ? "Bu eşyaya zaten sahipsin."
                  : `Yetersiz bakiye. Bu eşya için ${Math.abs(remainingBalance)} coin daha gerekiyor.`)}
            </span>
          </div>
        )}

        <p className="mt-3 text-[11px] text-muted-foreground">
          Geçici arayüz simülasyonu: gerçek coin işlemi yapılmaz ve sayfa
          yenilendiğinde sıfırlanır.
        </p>

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="h-10 w-full sm:w-auto sm:min-w-24"
          >
            İptal
          </Button>
          <Button
            type="button"
            disabled={!canConfirm}
            onClick={onConfirm}
            className="h-10 w-full sm:w-auto sm:min-w-28"
          >
            Satın Al
          </Button>
        </div>
      </div>
    </div>
  );
}
