"use client";

import { useMemberAvatar } from "@/src/features/avatar/providers/member-avatar-provider";
import { AccountInformation } from "@/src/features/settings/components/account-information";
import { AppearanceSettings } from "@/src/features/settings/components/appearance-settings";
import { NotificationSettings } from "@/src/features/settings/components/notification-settings";
import { ProfileSummary } from "@/src/features/settings/components/profile-summary";
import { SecuritySettings } from "@/src/features/settings/components/security-settings";
import { WorkshopVisibilitySettings } from "@/src/features/settings/components/workshop-visibility-settings";
import type { MockMemberAccountInfo } from "@/src/features/settings/types/settings";

export function SettingsView() {
  const { activeAccount, savedAvatar } = useMemberAvatar();

  const accountInfo: MockMemberAccountInfo = {
    fullName: activeAccount?.fullName ?? "Oturum Açılmadı",
    email: activeAccount?.email ?? "—",
    roleLabel: activeAccount?.roleLabel ?? "Misafir",
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          Profil &amp; Ayarlar
        </h1>
        <p className="text-sm text-muted-foreground">
          Profil bilgilerini, görünüm tercihlerini ve uygulama ayarlarını
          yönet.
        </p>
      </div>

      <ProfileSummary avatar={savedAvatar} account={accountInfo} />
      <AccountInformation account={accountInfo} />
      <AppearanceSettings />
      <WorkshopVisibilitySettings />
      <NotificationSettings />
      <SecuritySettings />
    </div>
  );
}
