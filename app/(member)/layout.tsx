import type { ReactNode } from "react";
import { AppShell } from "@/src/components/layout/app-shell";

export default function MemberLayout({ children }: { children: ReactNode }) {
  return <AppShell variant="member">{children}</AppShell>;
}
