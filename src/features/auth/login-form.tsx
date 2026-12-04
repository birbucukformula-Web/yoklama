"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Shield,
  Sparkles,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { IS_DEMO_MODE } from "@/src/config/demo-mode";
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
  const { selectDemoAccount } = useMemberAvatar();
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
    <div className="w-full max-w-[400px] space-y-4">
      <Card className="border border-border bg-card shadow-xs ring-0">
        <CardHeader className="items-center space-y-1.5 pt-4 pb-2 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            YOKLAMA
          </h1>
          <p className="text-sm text-muted-foreground">Hesabına giriş yap</p>
        </CardHeader>

        <CardContent className="pt-2">
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-accent px-3 py-2.5 text-sm text-destructive"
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
                  placeholder="E-posta"
                  value={email}
                  disabled={isLoading}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={
                    fieldErrors.email ? "login-email-error" : undefined
                  }
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => ({ ...prev, email: undefined }));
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
                  className="text-xs font-medium text-muted-foreground transition-colors hover:text-primary focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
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
                  placeholder="Şifre"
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
                  aria-label={showPassword ? "Şifreyi gizle" : "Şifreyi göster"}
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
        </CardContent>

        <CardFooter className="justify-center border-t border-border bg-transparent py-3.5 text-center">
          <p className="text-xs text-muted-foreground">
            Sadece davetli ekip üyeleri giriş yapabilir.
          </p>
        </CardFooter>
      </Card>

      {IS_DEMO_MODE && (
        <div
          aria-label="Demo hesap seçimi ve önizleme kontrolleri"
          className="space-y-3 rounded-xl border border-dashed border-border bg-card p-4 text-xs"
        >
          <div className="space-y-0.5">
            <p className="font-semibold text-foreground">
              Demo Hesap Seçimi (Geçici Önizleme)
            </p>
            <p className="text-muted-foreground">
              Gerçek kimlik doğrulama değildir. Demo oturumu yalnızca tarayıcı
              belleğinde tutulur ve sayfa yenilendiğinde sıfırlanır.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleDemoEnter("member-lidya", "/dashboard")}
              className="h-auto min-h-9 w-full justify-start gap-2.5 py-2 text-left text-xs font-medium"
            >
              <UserRound
                className="size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <span className="flex min-w-0 flex-col">
                <span className="truncate font-semibold text-foreground">
                  Üye — Lidya Su
                </span>
                <span className="truncate text-[11px] font-normal text-muted-foreground">
                  Yazılım (Web &amp; Oyun) · Normal üye görünümü
                </span>
              </span>
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={() => handleDemoEnter("member-mert", "/dashboard")}
              className="h-auto min-h-9 w-full justify-start gap-2.5 py-2 text-left text-xs font-medium"
            >
              <Shield
                className="size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span className="flex min-w-0 flex-col">
                <span className="truncate font-semibold text-foreground">
                  Birim Kaptanı — Mert D.
                </span>
                <span className="truncate text-[11px] font-normal text-muted-foreground">
                  Yazılım / Web Birimi · Haftalık gün bazlı özet
                </span>
              </span>
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={() => handleDemoEnter("member-zeynep", "/dashboard")}
              className="h-auto min-h-9 w-full justify-start gap-2.5 py-2 text-left text-xs font-medium"
            >
              <Shield
                className="size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span className="flex min-w-0 flex-col">
                <span className="truncate font-semibold text-foreground">
                  Departman Kaptanı — Zeynep T.
                </span>
                <span className="truncate text-[11px] font-normal text-muted-foreground">
                  Yazılım Departmanı · Haftalık/aylık gün bazlı rapor ve PDF
                </span>
              </span>
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={() => handleDemoEnter("member-ayse", "/dashboard")}
              className="h-auto min-h-9 w-full justify-start gap-2.5 py-2 text-left text-xs font-medium"
            >
              <Shield
                className="size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span className="flex min-w-0 flex-col">
                <span className="truncate font-semibold text-foreground">
                  Takım Kaptanı — Ayşe M.
                </span>
                <span className="truncate text-[11px] font-normal text-muted-foreground">
                  Tüm Takım · Organizasyon, QR ve takım PDF arşivi
                </span>
              </span>
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={() => handleDemoEnter("member-lidya", "/onboarding")}
              className="h-9 w-full justify-start gap-2.5 text-xs font-medium"
            >
              <Sparkles
                className="size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <span>İlk Giriş Önizlemesi</span>
            </Button>
          </div>

          <Separator />

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant={devPreviewLoading ? "secondary" : "outline"}
              onClick={() => setDevPreviewLoading((previous) => !previous)}
            >
              {devPreviewLoading ? "Yükleniyor: Açık" : "Yükleniyor Önizle"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant={formError ? "secondary" : "outline"}
              onClick={() =>
                setFormError((previous) =>
                  previous
                    ? null
                    : "E-posta veya şifre hatalı. Lütfen bilgilerinizi kontrol edin."
                )
              }
            >
              {formError ? "Hata: Açık" : "Hata Önizle"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
