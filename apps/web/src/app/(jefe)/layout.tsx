import type { ReactNode } from "react";
import { AppShell } from "../_shell/AppShell";

export default function JefeLayout({ children }: { children: ReactNode }) {
  return <AppShell role="jefe">{children}</AppShell>;
}
