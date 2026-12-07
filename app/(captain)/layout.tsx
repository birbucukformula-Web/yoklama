import type { ReactNode } from "react";
import { CaptainDemoGuard } from "@/src/components/layout/captain-demo-guard";

export default function CaptainLayout({ children }: { children: ReactNode }) {
  return <CaptainDemoGuard>{children}</CaptainDemoGuard>;
}
