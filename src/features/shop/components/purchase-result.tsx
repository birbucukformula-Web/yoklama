"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Check, Coins } from "lucide-react";
import { cn } from "cn";
import { Button, buttonVariants } from "@/components/ui/button";
import type { ShopCosmeticItem } from "@/src/features/shop/types/shop";

interface PurchaseResultProps {
  item: ShopCosmeticItem | null;
  remainingBalance: number;
  onClose: () => void;
}

export function PurchaseResult({
  item,
  remainingBalance,
  onClose,
}: PurchaseResultProps) {
  useEffect(() => {
    if (!item) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [item, onClose]);

  if (!item) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="purchase-success-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label="Pencereyi kapat"
        onClick={onClose}
        className="fixed inset-0 bg-foreground/45"
      />

      <div className="relative z-10 flex w-full max-w-sm flex-col items-center rounded-xl border border-border bg-card p-6 text-center shadow-lg">
        <div className="flex size-14 items-center justify-center rounded-full bg-emerald-600 text-white">
          <Check className="size-7 stroke-[2.5]" aria-hidden="true" />
        </div>

        <h2
          id="purchase-success-title"
          className="mt-4 text-lg font-semibold tracking-tight text-foreground"
        >
          Satın Alma Başarılı
        </h2>

        <p className="mt-1 text-sm text-muted-foreground">
          {item.name} envanterine eklendi.
        </p>

        <div className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground">
          <Coins className="size-3.5 text-primary" aria-hidden="true" />
          <span>Kalan Bakiye: {remainingBalance} coin</span>
        </div>

        <div className="mt-5 flex w-full flex-col gap-2">
          <Button
            type="button"
            onClick={onClose}
            className="h-10 w-full text-sm font-medium"
          >
            Tamam
          </Button>
          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/inventory"
              onClick={onClose}
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-9 w-full text-xs font-medium"
              )}
            >
              Envanterim
            </Link>
            <Link
              href="/avatar"
              onClick={onClose}
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-9 w-full text-xs font-medium"
              )}
            >
              Avatarı Düzenle
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
