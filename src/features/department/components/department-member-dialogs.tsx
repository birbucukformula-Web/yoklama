"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle, Check, Lock, X } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AvatarPreview } from "@/src/features/avatar/components/avatar-preview";
import type { CaptainMemberRecord } from "@/src/features/captain/members/types/member";
import type { OrganizationUnit } from "@/src/features/organization/types/organization";
import type {
  CreateRosterMemberInput,
  RosterMutationOutcome,
  UpdateMemberStatusInput,
  UpdateMemberUnitsInput,
} from "@/src/features/organization/types/shared-foundation";

function useEscapeClose(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);
}

interface AddDepartmentMemberDialogProps {
  open: boolean;
  departmentId: string;
  departmentName: string;
  departmentUnits: readonly OrganizationUnit[];
  onClose: () => void;
  onSubmit: (
    input: CreateRosterMemberInput
  ) => RosterMutationOutcome<CaptainMemberRecord>;
  onSuccess: (created: CaptainMemberRecord) => void;
}

export function AddDepartmentMemberDialog({
  open,
  departmentId,
  departmentName,
  departmentUnits,
  onClose,
  onSubmit,
  onSuccess,
}: AddDepartmentMemberDialogProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [selectedUnitIds, setSelectedUnitIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEscapeClose(open, onClose);

  if (!open) return null;

  function toggleUnit(unitId: string) {
    setSelectedUnitIds((prev) =>
      prev.includes(unitId)
        ? prev.filter((id) => id !== unitId)
        : [...prev, unitId]
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const outcome = onSubmit({
      fullName,
      email,
      departmentId,
      unitIds: selectedUnitIds,
      role: "member",
    });

    if (!outcome.ok || !outcome.data) {
      setError(outcome.error ?? "Üye eklenemedi.");
      return;
    }

    const created = outcome.data;
    setFullName("");
    setEmail("");
    setSelectedUnitIds([]);
    setError(null);
    onSuccess(created);
    onClose();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-dept-member-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label="Pencereyi kapat"
        onClick={onClose}
        className="fixed inset-0 bg-foreground/45"
      />

      <div className="relative z-10 max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl border border-border bg-card p-5 shadow-lg sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h2
              id="add-dept-member-title"
              className="text-base font-semibold tracking-tight text-foreground"
            >
              Yeni Üye Ekle
            </h2>
            <p className="text-xs text-muted-foreground">
              Yalnızca kendi departmanınıza standart ekip üyesi ekleyebilirsiniz.
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Kapat"
            className="size-8 shrink-0"
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-2 rounded-lg border border-border bg-background p-3 text-xs sm:grid-cols-2">
            <div>
              <span className="block text-[11px] text-muted-foreground">
                Departman (Sabit)
              </span>
              <span className="font-medium text-foreground">
                {departmentName}
              </span>
            </div>
            <div>
              <span className="block text-[11px] text-muted-foreground">
                Rol (Sabit)
              </span>
              <span className="font-medium text-foreground">Üye</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="dept-new-member-name">Ad Soyad</Label>
            <Input
              id="dept-new-member-name"
              type="text"
              value={fullName}
              onChange={(event) => {
                setFullName(event.target.value);
                if (error) setError(null);
              }}
              placeholder="Örn. Deniz K."
              className="h-9 bg-background"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="dept-new-member-email">
              E-posta (Hesap Tanımlayıcısı)
            </Label>
            <Input
              id="dept-new-member-email"
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (error) setError(null);
              }}
              placeholder="deniz.k@example.com"
              className="h-9 bg-background"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-medium text-foreground">
              Birimler (İsteğe bağlı — sıfır, bir veya birden fazla birim)
            </span>
            <div className="flex flex-wrap gap-2">
              {departmentUnits.map((unit) => {
                const selected = selectedUnitIds.includes(unit.id);
                return (
                  <button
                    key={unit.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleUnit(unit.id)}
                    className={cn(
                      "inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                      selected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-foreground hover:bg-muted"
                    )}
                  >
                    {selected && <Check className="size-3" aria-hidden="true" />}
                    <span>{unit.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-accent px-3 py-2 text-xs text-destructive"
            >
              <AlertCircle
                className="mt-0.5 size-3.5 shrink-0"
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
          )}

          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Önizleme notu: Bu işlem yalnızca geçici ortak demo listesini
            günceller. Gerçek kimlik doğrulama hesabı veya şifre oluşturulmaz ve
            davet e-postası gönderilmez; yeni hesap atölye görünürlüğü varsayılan
            olarak seçilmemiş (unset) başlar.
          </p>

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="h-9 w-full sm:w-auto"
            >
              İptal
            </Button>
            <Button type="submit" className="h-9 w-full sm:w-auto">
              Üye Ekle
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface EditDepartmentMemberUnitsDialogProps {
  member: CaptainMemberRecord | null;
  departmentUnits: readonly OrganizationUnit[];
  onClose: () => void;
  onSubmit: (
    targetMemberId: string,
    input: UpdateMemberUnitsInput
  ) => RosterMutationOutcome;
  onSuccess: (memberName: string) => void;
}

export function EditDepartmentMemberUnitsDialog({
  member,
  departmentUnits,
  onClose,
  onSubmit,
  onSuccess,
}: EditDepartmentMemberUnitsDialogProps) {
  const [selectedUnitIds, setSelectedUnitIds] = useState<string[]>(() =>
    member ? [...member.unitIds] : []
  );
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEscapeClose(Boolean(member), onClose);

  if (!member) return null;

  function toggleUnit(unitId: string) {
    setSelectedUnitIds((prev) =>
      prev.includes(unitId)
        ? prev.filter((id) => id !== unitId)
        : [...prev, unitId]
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!member) return;
    setError(null);

    const outcome = onSubmit(member.id, {
      nextUnitIds: selectedUnitIds,
      note,
    });

    if (!outcome.ok) {
      setError(outcome.error ?? "Birim üyelikleri güncellenemedi.");
      return;
    }

    onSuccess(member.fullName);
    onClose();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-dept-units-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label="Pencereyi kapat"
        onClick={onClose}
        className="fixed inset-0 bg-foreground/45"
      />

      <div className="relative z-10 max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl border border-border bg-card p-5 shadow-lg sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h2
              id="edit-dept-units-title"
              className="text-base font-semibold tracking-tight text-foreground"
            >
              Birim Üyeliklerini Düzenle
            </h2>
            <p className="text-xs text-muted-foreground">
              Yalnızca departmanınıza bağlı birimler atanabilir; departman
              transferi veya rol değişikliği yapılamaz.
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Kapat"
            className="size-8 shrink-0"
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        </div>

        <div className="mt-4 flex items-center gap-3 rounded-lg border border-border bg-background p-3">
          <div className="size-9 shrink-0">
            <AvatarPreview config={member.avatar} frameless />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">
              {member.fullName}
            </p>
            <p className="text-xs text-muted-foreground">Standart Üye</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
          <div className="space-y-2">
            <span className="block text-xs font-medium text-foreground">
              Atanacak Birimler (Birimsiz bırakılabilir)
            </span>
            <div className="flex flex-wrap gap-2">
              {departmentUnits.map((unit) => {
                const selected = selectedUnitIds.includes(unit.id);
                return (
                  <button
                    key={unit.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleUnit(unit.id)}
                    className={cn(
                      "inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                      selected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-foreground hover:bg-muted"
                    )}
                  >
                    {selected && <Check className="size-3" aria-hidden="true" />}
                    <span>{unit.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="dept-units-note">Not (İsteğe bağlı)</Label>
            <Input
              id="dept-units-note"
              type="text"
              value={note}
              onChange={(event) => {
                setNote(event.target.value);
                if (error) setError(null);
              }}
              placeholder="Eklemek istediğiniz bir not varsa..."
              className="h-9 bg-background"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-accent px-3 py-2 text-xs text-destructive"
            >
              <AlertCircle
                className="mt-0.5 size-3.5 shrink-0"
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="h-9 w-full sm:w-auto"
            >
              İptal
            </Button>
            <Button type="submit" className="h-9 w-full sm:w-auto">
              Değişikliği Kaydet
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface ToggleDepartmentMemberStatusDialogProps {
  member: CaptainMemberRecord | null;
  onClose: () => void;
  onSubmit: (
    targetMemberId: string,
    input: UpdateMemberStatusInput
  ) => RosterMutationOutcome;
  onSuccess: (memberName: string, nextStatus: "active" | "inactive") => void;
}

export function ToggleDepartmentMemberStatusDialog({
  member,
  onClose,
  onSubmit,
  onSuccess,
}: ToggleDepartmentMemberStatusDialogProps) {
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEscapeClose(Boolean(member), onClose);

  if (!member) return null;

  const isDeactivating = member.accountStatus === "active";
  const nextStatus: "active" | "inactive" = isDeactivating
    ? "inactive"
    : "active";
  const isSecurityLocked =
    !isDeactivating && member.deactivationSource === "team_captain_security";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!member) return;
    setError(null);

    const outcome = onSubmit(member.id, {
      nextStatus,
      note,
    });

    if (!outcome.ok) {
      setError(outcome.error ?? "Hesap durumu güncellenemedi.");
      return;
    }

    onSuccess(member.fullName, nextStatus);
    onClose();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="toggle-dept-status-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label="Pencereyi kapat"
        onClick={onClose}
        className="fixed inset-0 bg-foreground/45"
      />

      <div className="relative z-10 max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl border border-border bg-card p-5 shadow-lg sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h2
              id="toggle-dept-status-title"
              className="text-base font-semibold tracking-tight text-foreground"
            >
              {isDeactivating
                ? "Üyeyi Pasifleştir"
                : "Üyeyi Yeniden Aktifleştir"}
            </h2>
            <p className="text-xs text-muted-foreground">
              {member.fullName} için hesap durumu:{" "}
              <strong>{isDeactivating ? "Aktif → Pasif" : "Pasif → Aktif"}</strong>
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Kapat"
            className="size-8 shrink-0"
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        </div>

        <div className="mt-4 flex items-center gap-3 rounded-lg border border-border bg-background p-3">
          <div className="size-9 shrink-0">
            <AvatarPreview config={member.avatar} frameless />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">
              {member.fullName}
            </p>
            <p className="text-xs text-muted-foreground">
              {isDeactivating
                ? "Geçmiş yoklama kayıtları, avatar ve envanter korunur; kalıcı silme yapılmaz."
                : "Üyenin mevcut kimlik, yoklama geçmişi ve avatar verileri korunmaya devam eder."}
            </p>
          </div>
        </div>

        {isSecurityLocked ? (
          <div className="mt-4 space-y-4">
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-accent px-3 py-2.5 text-xs text-destructive"
            >
              <Lock className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>
                Bu hesap Takım Kaptanı tarafından güvenlik gerekçesiyle
                pasifleştirilmiştir ve Departman Kaptanı tarafından yeniden
                aktifleştirilemez.
              </span>
            </div>
            <div className="flex justify-end">
              <Button type="button" variant="outline" onClick={onClose}>
                Kapat
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="dept-status-note">Not (İsteğe bağlı)</Label>
              <Input
                id="dept-status-note"
                type="text"
                value={note}
                onChange={(event) => {
                  setNote(event.target.value);
                  if (error) setError(null);
                }}
                placeholder="Eklemek istediğiniz bir not varsa..."
                className="h-9 bg-background"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-accent px-3 py-2 text-xs text-destructive"
              >
                <AlertCircle
                  className="mt-0.5 size-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{error}</span>
              </div>
            )}

            <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="h-9 w-full sm:w-auto"
              >
                İptal
              </Button>
              <Button type="submit" className="h-9 w-full sm:w-auto">
                {isDeactivating
                  ? "Pasifleştirmeyi Onayla"
                  : "Aktifleştirmeyi Onayla"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
