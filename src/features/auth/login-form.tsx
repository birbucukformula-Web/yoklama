"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Eye,
  EyeOff,
  Info,
  Loader2,
  Lock,
  Mail,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { IS_DEMO_MODE } from "@/src/config/demo-mode";
import { DemoAccountSelector } from "@/src/features/auth/demo-account-selector";
import { LoginCalendarIllustration } from "@/src/features/auth/login-calendar-illustration";
import {
  useMemberAvatar,
  type DemoAccountId,
} from "@/src/features/avatar/providers/member-avatar-provider";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FieldErrors {
  email?: string;
  password?: string;
}

export function LoginForm() {
  const router = useRouter();
  const {
    availableDemoAccounts,
    selectDemoAccount,
    prepareDemoFirstLoginPreview,
  } = useMemberAvatar();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [forgotPasswordNotice, setForgotPasswordNotice] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [devPreviewLoading, setDevPreviewLoading] = useState(false);

  const isLoading = isSubmitting || devPreviewLoading;

  function handleDemoEnter(accountId: DemoAccountId, targetPath: string) {
    selectDemoAccount(accountId);
    router.push(targetPath);
  }

  function handleStartFirstLoginPreview(accountId: DemoAccountId) {
    prepareDemoFirstLoginPreview(accountId);
    router.push("/onboarding");
  }

  function validateForm(): FieldErrors {
    const errors: FieldErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      errors.email = "E-posta adresi gereklidir.";
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = "Geçerli bir ekip e-posta adresi girin.";
    }

    if (!password) {
      errors.password = "Şifre gereklidir.";
    }

    return errors;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setForgotPasswordNotice(false);
    setFormError(null);

    const errors = validateForm();
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    window.setTimeout(() => {
      setIsSubmitting(false);
      setFormError(
        "Kimlik doğrulama sistemi henüz aktif değil. Giriş işlemi sonraki aşamada bağlanacaktır."
      );
    }, 450);
  }

  return (
    <div className="w-full max-w-[920px] overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="grid grid-cols-1 md:grid-cols-[36%_64%] lg:grid-cols-[35%_65%]">
        {/* Left Brand & Illustration Panel (~35% on desktop, compact header on mobile) */}
        <div className="relative flex flex-col justify-center overflow-hidden border-b border-border bg-card px-6 py-5 md:gap-8 md:border-r md:border-b-0 md:px-7 md:py-10 lg:px-9">
          {/* Subtle decorative shapes inside left panel */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -left-16 hidden size-56 rounded-full bg-accent/60 md:block dark:bg-primary/8"
          />

          <div className="relative z-10 space-y-1.5">
            <span className="block text-2xl font-bold tracking-tight text-foreground md:text-3xl">
              YOKLAMA
            </span>
            <p className="max-w-[220px] text-sm leading-relaxed text-muted-foreground">
              Atölye katılım ve organizasyon yönetimi
            </p>
          </div>

          <div className="relative z-10 hidden justify-center md:flex">
            <LoginCalendarIllustration className="h-auto w-full max-w-[235px]" />
          </div>
        </div>

        {/* Right Login & Compact Demo Panel (~65% on desktop) */}
        <div className="flex flex-col justify-between px-5 py-6 sm:px-7 sm:py-8 lg:px-10 lg:py-9">
          <div className="space-y-5">
            <div className="space-y-1">
              <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                Hesabına giriş yap
              </h1>
              <p className="text-sm text-muted-foreground">
                Takım hesabınla devam et.
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-accent px-3 py-2.5 text-xs text-destructive sm:text-sm"
                >
                  <AlertCircle
                    className="mt-0.5 size-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{formError}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="login-email">E-posta</Label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <Input
                    id="login-email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="E-posta adresin"
                    value={email}
                    disabled={isLoading}
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={
                      fieldErrors.email ? "login-email-error" : undefined
                    }
                    onChange={(event) => {
                      setEmail(event.target.value);
                      if (fieldErrors.email) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          email: undefined,
                        }));
                      }
                    }}
                    className="h-10 pl-9"
                  />
                </div>
                {fieldErrors.email && (
                  <p
                    id="login-email-error"
                    role="alert"
                    className="text-xs text-destructive"
                  >
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="login-password">Şifre</Label>
                  <button
                    type="button"
                    onClick={() =>
                      setForgotPasswordNotice((previous) => !previous)
                    }
                    className="text-xs font-medium text-primary transition-opacity hover:opacity-80 focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    Şifremi unuttum
                  </button>
                </div>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <Input
                    id="login-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Şifren"
                    value={password}
                    disabled={isLoading}
                    aria-invalid={Boolean(fieldErrors.password)}
                    aria-describedby={
                      fieldErrors.password ? "login-password-error" : undefined
                    }
                    onChange={(event) => {
                      setPassword(event.target.value);
                      if (fieldErrors.password) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          password: undefined,
                        }));
                      }
                    }}
                    className="h-10 pr-10 pl-9"
                  />
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => setShowPassword((previous) => !previous)}
                    aria-label={
                      showPassword ? "Şifreyi gizle" : "Şifreyi göster"
                    }
                    aria-pressed={showPassword}
                    className="absolute top-1/2 right-2.5 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" aria-hidden="true" />
                    ) : (
                      <Eye className="size-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p
                    id="login-password-error"
                    role="alert"
                    className="text-xs text-destructive"
                  >
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              {forgotPasswordNotice && (
                <p
                  role="status"
                  className="rounded-lg border border-border bg-background px-3 py-2 text-xs text-muted-foreground"
                >
                  Şifre sıfırlama özelliği kimlik doğrulama aşamasında
                  eklenecektir. Hesap erişimi için ekip kaptanınızla iletişime
                  geçin.
                </p>
              )}

              <Button
                type="submit"
                disabled={isLoading}
                className="h-10 w-full text-sm font-medium"
              >
                {isLoading ? (
                  <>
                    <Loader2
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                    <span>Giriş yapılıyor...</span>
                  </>
                ) : (
                  "Giriş Yap"
                )}
              </Button>
            </form>

            {IS_DEMO_MODE && (
              <>
                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-border" />
                  <span className="text-xs text-muted-foreground">veya</span>
                  <div className="h-px flex-1 bg-border" />
                </div>

                <DemoAccountSelector
                  availableAccounts={availableDemoAccounts}
                  devPreviewLoading={devPreviewLoading}
                  hasFormError={Boolean(formError)}
                  onSelectAndContinue={handleDemoEnter}
                  onStartFirstLoginPreview={handleStartFirstLoginPreview}
                  onToggleDevLoading={() =>
                    setDevPreviewLoading((previous) => !previous)
                  }
                  onToggleDevError={() =>
                    setFormError((previous) =>
                      previous
                        ? null
                        : "E-posta veya şifre hatalı. Lütfen bilgilerinizi kontrol edin."
                    )
                  }
                />
              </>
            )}
          </div>

          {/* Invitation-only notice at bottom of right panel */}
          <div className="mt-5 flex items-center gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
            <Info className="size-4 shrink-0" aria-hidden="true" />
            <p>Sadece davetli ekip üyeleri giriş yapabilir.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
