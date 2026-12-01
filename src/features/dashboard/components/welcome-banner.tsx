import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { WORKSHOP_BACKGROUND_ASSET } from "@/src/features/workshop/data/mock-workshop";

interface WelcomeBannerProps {
  firstName: string;
}

export function WelcomeBanner({ firstName }: WelcomeBannerProps) {
  return (
    <Card className="overflow-hidden border border-border bg-card py-0 ring-0">
      <CardContent className="grid grid-cols-1 items-center gap-4 p-5 sm:p-6 md:grid-cols-[1fr_240px] lg:grid-cols-[1fr_280px]">
        <div className="space-y-1.5">
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Hoş geldin, {firstName}!
          </h1>
          <p className="max-w-xl text-sm text-muted-foreground">
            Atölye çalışmalarını takip et, yoklamanı al, coin kazan ve avatarını
            özelleştir.
          </p>
        </div>

        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-border bg-background">
          <Image
            src={WORKSHOP_BACKGROUND_ASSET.path}
            alt={WORKSHOP_BACKGROUND_ASSET.alt}
            fill
            unoptimized
            priority
            className="object-cover [image-rendering:pixelated]"
          />
        </div>
      </CardContent>
    </Card>
  );
}
