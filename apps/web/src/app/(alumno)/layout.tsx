import type { ReactNode } from "react";
import { AppShell } from "../_shell/AppShell";

export default function AlumnoLayout({ children }: { children: ReactNode }) {
  return <AppShell role="alumno">{children}</AppShell>;
}
