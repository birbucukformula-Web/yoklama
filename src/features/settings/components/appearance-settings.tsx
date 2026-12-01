"use client";

import { useSyncExternalStore } from "react";
import { Check, Moon, Palette, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "cn";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const emptySubscribe = () => () => {};

const THEME_OPTIONS = [
  {
    id: "light" as const,
    label: "Açık Tema",
    description: "Varsayılan aydınlık görünüm",
    icon: Sun,
  },
  {
    id: "dark" as const,
    label: "Koyu Tema",
    description: "Düşük ışıklı ortamlar için yumuşak koyu görünüm",
    icon: Moon,
  },
];

export function AppearanceSettings() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const activeTheme = mounted
    ? resolvedTheme === "dark"
      ? "dark"
      : "light"
    : "light";

  return (
    <Card className="border border-border bg-card ring-0">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base font-semibold text-foreground">
          <Palette className="size-4 text-primary" aria-hidden="true" />
          <span>Görünüm</span>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-3">
        <p className="text-xs text-muted-foreground">
          Uygulama genelinde kullanılacak temayı seç. Değişiklik anında
          uygulanır ve üst çubuktaki tema düğmesiyle senkronize çalışır.
        </p>

        <div
          role="group"
          aria-label="Tema seçimi"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2"
        >
          {THEME_OPTIONS.map((option) => {
            const isSelected = mounted && activeTheme === option.id;
            const Icon = option.icon;

            return (
              <button
                key={option.id}
                type="button"
                disabled={!mounted}
                aria-pressed={isSelected}
                onClick={() => setTheme(option.id)}
                className={cn(
                  "relative flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-60",
                  isSelected
                    ? "border-primary bg-accent/60 text-foreground"
                    : "border-border bg-background text-foreground hover:border-primary/50 hover:bg-accent/30"
                )}
              >
                <div
                  className={cn(
                    "mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg border",
                    isSelected
                      ? "border-primary/30 bg-card text-primary"
                      : "border-border bg-card text-muted-foreground"
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                </div>

                <div className="min-w-0 flex-1 pr-6">
                  <p className="text-sm font-medium text-foreground">
                    {option.label}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {option.description}
                  </p>
                </div>

                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="absolute top-3 right-3 inline-flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground"
                  >
                    <Check className="size-3" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
