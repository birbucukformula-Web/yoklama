import Link from "next/link";
import { ChevronRight, Store } from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ShopPreviewCard() {
  return (
    <Card className="h-full border border-border bg-card ring-0">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold text-foreground">
          Mağaza
        </CardTitle>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between gap-4">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex size-16 items-center justify-center rounded-xl border border-border bg-accent text-primary">
            <Store className="size-7" aria-hidden="true" />
          </div>
          <p className="text-sm text-muted-foreground">
            Yeni eşyalar ve aksesuarlar satın al.
          </p>
        </div>

        <Link
          href="/shop"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-9 w-full gap-1.5 text-xs font-medium"
          )}
        >
          <span>Mağazaya Git</span>
          <ChevronRight className="size-3.5" aria-hidden="true" />
        </Link>
      </CardContent>
    </Card>
  );
}
