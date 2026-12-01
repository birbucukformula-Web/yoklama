import type { ReactNode } from "react";
import { AppShell } from "@/src/components/layout/app-shell";

export default function CaptainLayout({ children }: { children: ReactNode }) {
  return <AppShell variant="captain">{children}</AppShell>;
}
