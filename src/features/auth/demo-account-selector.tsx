"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  Shield,
  Sparkles,
  UserCheck,
  UserRound,
  Wrench,
} from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import type {
  DemoAccountId,
  DemoAccountProfile,
} from "@/src/features/avatar/providers/member-avatar-provider";
import {
  MOCK_DEPARTMENTS,
  getUnitName,
} from "@/src/features/organization/data/mock-organization";
import type { MemberRole } from "@/src/features/organization/types/organization";

const ROLE_OPTIONS: readonly {
  readonly role: MemberRole;
  readonly label: string;
}[] = [
  { role: "member", label: "Üye" },
  { role: "department_captain", label: "Departman Kaptanı" },
  { role: "team_captain", label: "Takım Kaptanı" },
];

interface DemoAccountSelectorProps {
  availableAccounts: readonly DemoAccountProfile[];
  devPreviewLoading: boolean;
  hasFormError: boolean;
  onSelectAndContinue: (accountId: DemoAccountId, targetPath: string) => void;
  onStartFirstLoginPreview: (accountId: DemoAccountId) => void;
  onToggleDevLoading: () => void;
  onToggleDevError: () => void;
}

/**
 * Compact horizontal three-role demo account selector for Login Design v1.1.
 * Rendered strictly when IS_DEMO_MODE is enabled; never included in normal production builds.
 *
 * - Supports the three canonical application roles: member, department_captain, team_captain.
 * - Preserves multiple selectable ordinary-member demo identities (Lidya Su & Mert D.)
 *   for cross-account isolation testing.
 * - Uses consistent Shield icon for captain roles (no hierarchical crowns).
 */
export function DemoAccountSelector({
  availableAccounts,
  devPreviewLoading,
  hasFormError,
  onSelectAndContinue,
  onStartFirstLoginPreview,
  onToggleDevLoading,
  onToggleDevError,
}: DemoAccountSelectorProps) {
  const [selectedRole, setSelectedRole] = useState<MemberRole>("member");
  const [selectedMemberId, setSelectedMemberId] = useState<string>("");
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<string>("");
  const [showSecondaryTools, setShowSecondaryTools] = useState(false);

  const memberAccounts = useMemo(
    () => availableAccounts.filter((account) => account.role === "member"),
    [availableAccounts]
  );

  const matchingRoleAccounts = useMemo(
    () => availableAccounts.filter((account) => account.role === selectedRole),
    [availableAccounts, selectedRole]
  );

  const effectiveMemberId = useMemo(() => {
    if (memberAccounts.length === 0) {
      return "";
    }
    if (memberAccounts.some((account) => account.id === selectedMemberId)) {
      return selectedMemberId;
    }
    return memberAccounts[0].id;
  }, [memberAccounts, selectedMemberId]);

  // Only show departments that have a valid demo department_captain account
  const availableDepartments = useMemo(() => {
    if (selectedRole !== "department_captain") {
      return [];
    }

    const validDeptIds = new Set(
      matchingRoleAccounts
        .map((account) => account.managedDepartmentId ?? account.departmentId)
        .filter((id): id is string => Boolean(id))
    );

    return MOCK_DEPARTMENTS.filter((dept) => validDeptIds.has(dept.id));
  }, [matchingRoleAccounts, selectedRole]);

  const effectiveDepartmentId = useMemo(() => {
    if (availableDepartments.length === 0) {
      return "";
    }
    if (availableDepartments.some((dept) => dept.id === selectedDepartmentId)) {
      return selectedDepartmentId;
    }
    return availableDepartments[0].id;
  }, [availableDepartments, selectedDepartmentId]);

  const selectedAccount = useMemo<DemoAccountProfile | null>(() => {
    if (selectedRole === "member") {
      return (
        memberAccounts.find((account) => account.id === effectiveMemberId) ??
        memberAccounts[0] ??
        null
      );
    }

    if (selectedRole === "team_captain") {
      return matchingRoleAccounts[0] ?? null;
    }

    return (
      matchingRoleAccounts.find(
        (account) =>
          (account.managedDepartmentId ?? account.departmentId) ===
          effectiveDepartmentId
      ) ?? null
    );
  }, [
    effectiveDepartmentId,
    effectiveMemberId,
    matchingRoleAccounts,
    memberAccounts,
    selectedRole,
  ]);

  function getIdentitySubtitle(account: DemoAccountProfile): string {
    if (account.role === "member") {
      if (account.unitIds.length > 0) {
        const unitLabel = account.unitIds.map(getUnitName).join(" ve ");
        return `${account.departmentName} Departmanı · ${unitLabel} Birimi`;
      }
      return `${account.departmentName} Departmanı`;
    }
    return account.scopeSubtitle;
  }

  function handleSelectRole(nextRole: MemberRole) {
    setSelectedRole(nextRole);
    setSelectedDepartmentId("");
  }

  return (
    <section
      aria-label="Demo hesap seçimi ve önizleme kontrolleri"
      className="space-y-3"
    >
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <UserCheck className="size-4 text-foreground" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-foreground">
            Demo Hesap ile Başla
          </h2>
        </div>
        <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
          Geçici Önizleme
        </span>
      </div>

      {/* 3 selectable role options: stacked cleanly on narrow mobile, single 3-column row on sm+/desktop */}
      <div
        role="group"
        aria-label="Demo rol seçimi"
        className="grid grid-cols-1 gap-2 min-[400px]:grid-cols-3"
      >
        {ROLE_OPTIONS.map((option) => {
          const isSelected = selectedRole === option.role;
          const isMember = option.role === "member";

          return (
            <button
              key={option.role}
              type="button"
              aria-pressed={isSelected}
              onClick={() => handleSelectRole(option.role)}
              className={cn(
                "flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-center text-xs font-medium leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
                isSelected
                  ? "border-primary bg-accent text-primary"
                  : "border-border bg-background text-foreground hover:bg-muted/60"
              )}
            >
              {isMember ? (
                <UserRound
                  className={cn(
                    "size-3.5 shrink-0",
                    isSelected ? "text-primary" : "text-muted-foreground"
                  )}
                  aria-hidden="true"
                />
              ) : (
                <Shield
                  className={cn(
                    "size-3.5 shrink-0",
                    isSelected ? "text-primary" : "text-muted-foreground"
                  )}
                  aria-hidden="true"
                />
              )}
              <span className="text-left leading-tight">{option.label}</span>
            </button>
          );
        })}
      </div>

      {/* Dependent identity selector when multiple ordinary member demo accounts exist */}
      {selectedRole === "member" && memberAccounts.length > 1 && (
        <div className="space-y-1">
          <label
            htmlFor="demo-member-account"
            className="block text-[11px] font-medium text-muted-foreground"
          >
            Örnek Üye Hesabı
          </label>
          <div className="relative">
            <select
              id="demo-member-account"
              value={effectiveMemberId}
              onChange={(event) => setSelectedMemberId(event.target.value)}
              className="h-9 w-full appearance-none rounded-lg border border-border bg-background pr-8 pl-3 text-xs font-medium text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              {memberAccounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.fullName} — {getIdentitySubtitle(account)}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
          </div>
        </div>
      )}

      {/* Dependent organization selector for department_captain */}
      {selectedRole === "department_captain" &&
        availableDepartments.length > 0 && (
          <div className="space-y-1">
            <label
              htmlFor="demo-captain-department"
              className="block text-[11px] font-medium text-muted-foreground"
            >
              Departman
            </label>
            <div className="relative">
              <select
                id="demo-captain-department"
                value={effectiveDepartmentId}
                onChange={(event) =>
                  setSelectedDepartmentId(event.target.value)
                }
                className="h-9 w-full appearance-none rounded-lg border border-border bg-background pr-8 pl-3 text-xs font-medium text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                {availableDepartments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
            </div>
          </div>
        )}

      {/* Selected demo identity + compact "Devam Et" button */}
      {selectedAccount && (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
          <div className="flex min-w-0 flex-1 items-center justify-between gap-2.5 rounded-xl border border-border bg-background px-3 py-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-primary"
              >
                {selectedAccount.initials}
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-foreground">
                  {selectedAccount.fullName}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {getIdentitySubtitle(selectedAccount)}
                </p>
              </div>
            </div>
            <span
              className={cn(
                "shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium whitespace-nowrap",
                selectedAccount.role === "member"
                  ? "border-border bg-muted text-muted-foreground"
                  : "border-primary/25 bg-accent text-primary"
              )}
            >
              {selectedAccount.roleLabel}
            </span>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() =>
              onSelectAndContinue(selectedAccount.id, "/dashboard")
            }
            className="h-10 shrink-0 gap-1.5 rounded-xl border-primary px-4 text-xs font-semibold text-primary hover:bg-accent hover:text-primary dark:border-primary/80 dark:text-primary dark:hover:bg-accent sm:h-auto"
          >
            <span>Devam Et</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Button>
        </div>
      )}

      {/* Compact notice + collapsed secondary section (İlk Giriş Önizlemesi & Geliştirici Testleri) */}
      <div className="space-y-2 pt-0.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] text-muted-foreground">
            Gerçek kimlik doğrulama değildir; demo oturumu geçicidir.
          </p>

          <button
            type="button"
            aria-expanded={showSecondaryTools}
            aria-controls="demo-secondary-tools-panel"
            onClick={() => setShowSecondaryTools((previous) => !previous)}
            className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <Wrench className="size-3" aria-hidden="true" />
            <span>Geliştirici Testleri</span>
            <ChevronDown
              className={cn(
                "size-3 shrink-0",
                showSecondaryTools ? "rotate-180" : ""
              )}
              aria-hidden="true"
            />
          </button>
        </div>

        {showSecondaryTools && (
          <div
            id="demo-secondary-tools-panel"
            className="flex flex-wrap items-center gap-2 rounded-lg border border-dashed border-border bg-background px-3 py-2.5"
          >
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() =>
                onStartFirstLoginPreview(
                  selectedAccount?.id ?? memberAccounts[0]?.id ?? "member-lidya"
                )
              }
              className="h-7 gap-1.5 text-[11px]"
            >
              <Sparkles className="size-3" aria-hidden="true" />
              <span>İlk Giriş Önizlemesi</span>
            </Button>
            <Button
              type="button"
              size="sm"
              variant={devPreviewLoading ? "secondary" : "outline"}
              onClick={onToggleDevLoading}
              className="h-7 text-[11px]"
            >
              {devPreviewLoading ? "Yükleniyor: Açık" : "Yükleniyor Önizle"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant={hasFormError ? "secondary" : "outline"}
              onClick={onToggleDevError}
              className="h-7 text-[11px]"
            >
              {hasFormError ? "Hata: Açık" : "Hata Önizle"}
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
