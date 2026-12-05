import type { ReactNode } from "react";
import { AppShell } from "@/components/app-shell";
import { esDemo } from "@/lib/data";

export default function PanelLayout({ children }: { children: ReactNode }) {
  return <AppShell demo={esDemo}>{children}</AppShell>;
}
