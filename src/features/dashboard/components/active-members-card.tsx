import Link from "next/link";
import { Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { WorkshopStatusBadge } from "@/src/features/workshop/components/workshop-status";
import type { WorkshopStatus } from "@/src/features/workshop/types/workshop";

interface ActiveMembersCardProps {
  count: number;
  status: WorkshopStatus;
}

export function ActiveMembersCard({ count, status }: ActiveMembersCardProps) {
  return (
    <Link
      href="/workshop"
      className="block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <Card className="h-full border border-border bg-card py-0 transition-colors hover:border-primary/40 ring-0">
        <CardContent className="flex items-center gap-4 p-5">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
            <Users className="size-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-xs font-medium text-muted-foreground">
              Atölyede görünen üyeler
            </p>
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
                {count}
              </span>
              <span className="text-xs font-medium text-muted-foreground">
                görünür üye
              </span>
              <WorkshopStatusBadge status={status} compact />
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
