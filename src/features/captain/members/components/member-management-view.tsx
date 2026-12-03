"use client";

import { useState, type FormEvent } from "react";
import { Info, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DEFAULT_AVATAR_CONFIG } from "@/src/features/avatar/data/starter-items";
import { MemberFilters } from "@/src/features/captain/members/components/member-filters";
import { MemberSearch } from "@/src/features/captain/members/components/member-search";
import { MemberTable } from "@/src/features/captain/members/components/member-table";
import { MOCK_CAPTAIN_MEMBERS } from "@/src/features/captain/members/data/mock-members";
import type {
  CaptainMemberRecord,
  MemberRole,
  MemberRoleFilter,
  MemberStatusFilter,
} from "@/src/features/captain/members/types/member";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function MemberManagementView() {
  const [members, setMembers] =
    useState<CaptainMemberRecord[]>(MOCK_CAPTAIN_MEMBERS);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<MemberRoleFilter>("all");
  const [statusFilter, setStatusFilter] = useState<MemberStatusFilter>("all");
  const [showAddForm, setShowAddForm] = useState(false);

  const [newFullName, setNewFullName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState<MemberRole>("member");
  const [formError, setFormError] = useState<string | null>(null);
  const [previewFeedback, setPreviewFeedback] = useState<string | null>(null);

  const normalizedQuery = searchQuery.trim().toLocaleLowerCase("tr-TR");
  const hasActiveFilters =
    normalizedQuery.length > 0 ||
    roleFilter !== "all" ||
    statusFilter !== "all";

  const filteredMembers = members.filter((member) => {
    const matchesSearch =
      normalizedQuery.length === 0 ||
      member.fullName.toLocaleLowerCase("tr-TR").includes(normalizedQuery) ||
      member.email.toLocaleLowerCase("tr-TR").includes(normalizedQuery);
    const matchesRole = roleFilter === "all" || member.role === roleFilter;
    const matchesStatus =
      statusFilter === "all" || member.accountStatus === statusFilter;

    return matchesSearch && matchesRole && matchesStatus;
  });

  function handleResetFilters() {
    setSearchQuery("");
    setRoleFilter("all");
    setStatusFilter("all");
  }

  function handleToggleRole(memberId: string) {
    const target = members.find((member) => member.id === memberId);
    if (!target) return;

    const nextRole: MemberRole =
      target.role === "captain" ? "member" : "captain";

    setMembers((previous) =>
      previous.map((member) =>
        member.id === memberId ? { ...member, role: nextRole } : member
      )
    );

    setPreviewFeedback(
      `${target.fullName} için geçici rol önizlemesi "${nextRole === "captain" ? "Kaptan" : "Üye"}" olarak güncellendi. Değişiklikler kalıcı değildir.`
    );
  }

  function handleToggleStatus(memberId: string) {
    const target = members.find((member) => member.id === memberId);
    if (!target) return;

    const nextStatus =
      target.accountStatus === "active" ? "inactive" : "active";

    setMembers((previous) =>
      previous.map((member) =>
        member.id === memberId
          ? { ...member, accountStatus: nextStatus }
          : member
      )
    );

    setPreviewFeedback(
      `${target.fullName} için geçici hesap durumu "${nextStatus === "active" ? "Aktif" : "Pasif"}" olarak güncellendi. Değişiklikler kalıcı değildir.`
    );
  }

  function handleCreatePreviewMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const trimmedName = newFullName.trim();
    const trimmedEmail = newEmail.trim().toLowerCase();

    if (!trimmedName) {
      setFormError("Ad soyad alanı gereklidir.");
      return;
    }

    if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail)) {
      setFormError("Geçerli bir örnek e-posta adresi girin (örn. ad.soyad@example.com).");
      return;
    }

    const emailExists = members.some(
      (member) => member.email.toLowerCase() === trimmedEmail
    );
    if (emailExists) {
      setFormError("Bu e-posta adresi listede zaten mevcut.");
      return;
    }

    const createdMember: CaptainMemberRecord = {
      id: `member-preview-${members.length + 1}`,
      fullName: trimmedName,
      email: trimmedEmail,
      role: newRole,
      accountStatus: "active",
      avatar: DEFAULT_AVATAR_CONFIG,
    };

    setMembers((previous) => [createdMember, ...previous]);
    setNewFullName("");
    setNewEmail("");
    setNewRole("member");
    setShowAddForm(false);
    setPreviewFeedback(
      `"${createdMember.fullName}" geçici üye listesine eklendi. Gerçek hesap veya davet e-postası oluşturulmadı.`
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Üye Yönetimi
          </h1>
          <p className="text-sm text-muted-foreground">
            Üyeleri görüntüleme, ekleme ve hesap durumlarını güncelleme.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => {
            setShowAddForm((previous) => !previous);
            setFormError(null);
          }}
          className="h-9 w-full gap-1.5 px-4 text-xs font-medium sm:w-auto"
        >
          {showAddForm ? (
            <>
              <X className="size-4" aria-hidden="true" />
              <span>Kapat</span>
            </>
          ) : (
            <>
              <Plus className="size-4" aria-hidden="true" />
              <span>Üye Ekle</span>
            </>
          )}
        </Button>
      </div>

      {showAddForm && (
        <Card className="border border-border bg-card ring-0">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-foreground">
              Yeni Üye Ekle (Önizleme)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <form
              onSubmit={handleCreatePreviewMember}
              noValidate
              className="space-y-4"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="new-member-name">Ad Soyad</Label>
                  <Input
                    id="new-member-name"
                    type="text"
                    value={newFullName}
                    onChange={(event) => setNewFullName(event.target.value)}
                    placeholder="Örn. Ali V."
                    className="h-9 bg-background"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="new-member-email">E-posta</Label>
                  <Input
                    id="new-member-email"
                    type="email"
                    value={newEmail}
                    onChange={(event) => setNewEmail(event.target.value)}
                    placeholder="ali.v@example.com"
                    className="h-9 bg-background"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Rol</Label>
                  <div
                    role="group"
                    aria-label="Yeni üye rolü"
                    className="grid h-9 grid-cols-2 gap-1 rounded-lg border border-border bg-background p-1"
                  >
                    <button
                      type="button"
                      aria-pressed={newRole === "member"}
                      onClick={() => setNewRole("member")}
                      className={
                        newRole === "member"
                          ? "rounded-md bg-primary text-xs font-medium text-primary-foreground"
                          : "rounded-md text-xs font-medium text-muted-foreground hover:text-foreground"
                      }
                    >
                      Üye
                    </button>
                    <button
                      type="button"
                      aria-pressed={newRole === "captain"}
                      onClick={() => setNewRole("captain")}
                      className={
                        newRole === "captain"
                          ? "rounded-md bg-primary text-xs font-medium text-primary-foreground"
                          : "rounded-md text-xs font-medium text-muted-foreground hover:text-foreground"
                      }
                    >
                      Kaptan
                    </button>
                  </div>
                </div>
              </div>

              {formError && (
                <p role="alert" className="text-xs text-destructive">
                  {formError}
                </p>
              )}

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-muted-foreground">
                  Geçici arayüz önizlemesi: şifre alınmaz, gerçek hesap veya
                  davet e-postası oluşturulmaz.
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setShowAddForm(false);
                      setFormError(null);
                    }}
                  >
                    İptal
                  </Button>
                  <Button type="submit" size="sm">
                    Listeye Ekle
                  </Button>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <MemberSearch value={searchQuery} onChange={setSearchQuery} />
        <MemberFilters
          roleFilter={roleFilter}
          statusFilter={statusFilter}
          onRoleFilterChange={setRoleFilter}
          onStatusFilterChange={setStatusFilter}
        />
      </div>

      {previewFeedback && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-2 rounded-lg border border-border bg-card px-3.5 py-2.5 text-xs text-muted-foreground"
        >
          <Info
            className="mt-0.5 size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <span>{previewFeedback}</span>
        </div>
      )}

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          {filteredMembers.length} / {members.length} üye gösteriliyor
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="font-medium text-primary hover:underline"
          >
            Filtreleri Temizle
          </button>
        )}
      </div>

      <MemberTable
        members={filteredMembers}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
        onToggleRole={handleToggleRole}
        onToggleStatus={handleToggleStatus}
      />

      <p className="text-xs text-muted-foreground">
        Not: Bu ekrandaki üye ekleme, rol ve hesap durumu güncellemeleri geçici
        frontend önizlemesidir; sayfa yenilendiğinde sıfırlanır. Hesap durumu
        (Aktif/Pasif), anlık atölye katılım durumundan bağımsızdır.
      </p>
    </div>
  );
}
