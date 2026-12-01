import type { ReactNode } from "react";
import { AppShell } from "@/src/components/layout/app-shell";
import { MemberAvatarProvider } from "@/src/features/avatar/providers/member-avatar-provider";

export default function MemberLayout({ children }: { children: ReactNode }) {
  return (
    <MemberAvatarProvider>
      <AppShell variant="member">{children}</AppShell>
    </MemberAvatarProvider>
  );
}
