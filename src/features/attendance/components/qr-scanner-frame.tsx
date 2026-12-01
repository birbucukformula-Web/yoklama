"use client";

import { Camera, QrCode } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function QrScannerFrame() {
  return (
    <Card className="border border-border bg-card ring-0">
      <CardContent className="space-y-4 p-5 sm:p-6">
        {/* Development placeholder camera viewport — no real camera access */}
        <div
          role="region"
          aria-label="QR tarayıcı önizleme alanı (geliştirme yer tutucusu)"
          className="relative mx-auto flex aspect-square w-full max-w-[300px] flex-col items-center justify-center overflow-hidden rounded-xl border border-border bg-background p-6 text-center"
        >
          {/* QR scanning corner frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none relative flex size-48 items-center justify-center sm:size-52"
          >
            <span className="absolute top-0 left-0 size-7 rounded-tl-lg border-t-[3px] border-l-[3px] border-primary" />
            <span className="absolute top-0 right-0 size-7 rounded-tr-lg border-t-[3px] border-r-[3px] border-primary" />
            <span className="absolute bottom-0 left-0 size-7 rounded-bl-lg border-b-[3px] border-l-[3px] border-primary" />
            <span className="absolute right-0 bottom-0 size-7 rounded-br-lg border-r-[3px] border-b-[3px] border-primary" />

            <div className="flex flex-col items-center gap-2 text-muted-foreground">
              <div className="flex size-12 items-center justify-center rounded-xl border border-border bg-card text-foreground">
                <QrCode className="size-6" />
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <Camera className="size-3.5" />
                <span>Kamera Yer Tutucusu</span>
              </span>
            </div>
          </div>

          <p className="mt-4 max-w-[230px] text-xs text-muted-foreground">
            Kamera erişimi henüz bağlı değil. QR kodunu taramak için gerçek
            tarayıcı sonraki aşamada eklenecektir.
          </p>
        </div>

        <div className="space-y-1.5 rounded-xl border border-border bg-background p-3.5 text-xs text-muted-foreground">
          <p className="font-medium text-foreground">Nasıl taranır?</p>
          <ul className="list-disc space-y-1 pl-4">
            <li>Atölyedeki QR kodu kırmızı tarama çerçevesinin içine hizala.</li>
            <li>
              Giriş veya çıkış işlemi tarama sonrasında sistem tarafından
              otomatik belirlenir.
            </li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
