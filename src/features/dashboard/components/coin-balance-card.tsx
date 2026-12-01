import { Coins } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface CoinBalanceCardProps {
  balance: number;
}

export function CoinBalanceCard({ balance }: CoinBalanceCardProps) {
  return (
    <Card className="h-full border border-border bg-card py-0 ring-0">
      <CardContent className="flex items-center gap-4 p-5">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
          <Coins className="size-5" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-xs font-medium text-muted-foreground">
            Coin Bakiyen
          </p>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold tracking-tight text-foreground">
              {balance}
            </span>
            <span className="text-xs font-medium text-muted-foreground">
              coin
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
