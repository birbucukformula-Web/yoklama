"use client";

import { useState, type FormEvent } from "react";
import { Check, Eye, EyeOff } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { IS_DEMO_MODE } from "@/src/config/demo-mode";
import type { WorkshopVisibilityPreference } from "@/src/features/organization/types/shared-foundation";

type SelectableVisibility = Exclude<WorkshopVisibilityPreference, "unset">;

interface OnboardingVisibilityStepProps {
  activeAccountName?: string;
  onComplete: (choice: SelectableVisibility) => void;
  onBack?: () => void;
}

const VISIBILITY_OPTIONS: readonly {
  readonly value: SelectableVisibility;
  readonly title: string;
  readonly description: string;
  readonly Icon: typeof Eye;
}[] = [
  {
    value: "visible",
    title: "Atölyede görünmek istiyorum",
    description:
      "Atölyedeyken avatarım diğer takım üyeleri tarafından görülebilir.",
    Icon: Eye,
  },
  {
    value: "hidden",
    title: "Atölyede görünmek istemiyorum",
    description: "Avatarım ortak atölye görünümünde gösterilmez.",
    Icon: EyeOff,
  },
];

/**
 * Neutral first-login workshop visibility preference step (REV.06).
 *
 * - Neither option is preselected (`selected` starts as `null`).
 * - Both options receive identical neutral visual treatment (no recommended badge,
 *   no warning/red styling on the hidden choice).
 * - Requires an explicit selection before completing.
 */
export function OnboardingVisibilityStep({
  activeAccountName,
  onComplete,
  onBack,
}: OnboardingVisibilityStepProps) {
  const [selected, setSelected] = useState<SelectableVisibility | null>(null);
  const [prodNotice, setProdNotice] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (selected === null) {
      return;
    }

    if (!IS_DEMO_MODE) {
      setProdNotice(
        "Görünürlük tercihi kaydetme ve ilk giriş tamamlama akışı kimlik doğrulama aşamasında aktif edilecektir."
      );
      return;
    }

    onComplete(selected);
  }

  return (
    <div className="w-full max-w-2xl space-y-4">
      <Card className="border border-border bg-card shadow-xs ring-0">
        <CardHeader className="items-center space-y-1.5 pt-5 pb-3 text-center">
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Atölyede nasıl yer almak istersin?
          </h1>
          <p className="max-w-md text-sm text-muted-foreground">
            Atölyedeki görünürlüğün tamamen senin tercihine bağlı.
          </p>
        </CardHeader>

        <CardContent className="pt-2 pb-6">
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div
              role="radiogroup"
              aria-label="Atölye görünürlük tercihi"
              className="grid grid-cols-1 gap-3 sm:grid-cols-2"
            >
              {VISIBILITY_OPTIONS.map(({ value, title, description, Icon }) => {
                const isSelected = selected === value;

                return (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    data-visibility-option={value}
                    onClick={() => {
                      setSelected(value);
                      setProdNotice(null);
                    }}
                    className={cn(
                      "flex h-full flex-col justify-between gap-3 rounded-xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                      isSelected
                        ? "border-primary bg-accent/55"
                        : "border-border bg-background hover:bg-muted/60"
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className={cn(
                          "flex size-10 shrink-0 items-center justify-center rounded-lg border",
                          isSelected
                            ? "border-primary/30 bg-card text-primary"
                            : "border-border bg-card text-muted-foreground"
                        )}
                      >
                        <Icon className="size-5" aria-hidden="true" />
                      </div>

                      <span
                        aria-hidden="true"
                        className={cn(
                          "flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                          isSelected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-card"
                        )}
                      >
                        {isSelected && <Check className="size-3" />}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-foreground">
                        {title}
                      </p>
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        {description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <p className="rounded-lg border border-border bg-background px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
              Tercihin yoklama kayıtlarını, coin kazanımını veya diğer
              özellikleri etkilemez. Daha sonra ayarlardan değiştirebilirsin.
            </p>

            {prodNotice && (
              <p
                role="status"
                className="rounded-lg border border-border bg-background px-3 py-2 text-xs text-muted-foreground"
              >
                {prodNotice}
              </p>
            )}

            <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:items-center sm:justify-between">
              {onBack ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={onBack}
                  className="h-10 w-full sm:w-auto"
                >
                  Geri Dön
                </Button>
              ) : (
                <span />
              )}

              <Button
                type="submit"
                disabled={selected === null}
                className="h-10 w-full px-6 text-sm font-medium sm:w-auto sm:min-w-36"
              >
                Devam Et
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {IS_DEMO_MODE && activeAccountName && (
        <p className="text-center text-xs text-muted-foreground">
          Demo Önizleme ({activeAccountName}): Görünürlük tercihin yalnızca bu
          hesap için geçici oturumda uygulanır ve diğer hesap verilerini
          etkilemez.
        </p>
      )}
    </div>
  );
}
