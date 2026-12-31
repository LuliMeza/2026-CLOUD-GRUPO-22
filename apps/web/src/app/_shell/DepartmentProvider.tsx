"use client";

import { useState, type ReactNode } from "react";
import { DepartmentContext } from "@/hooks/useDepartment";
import { useSession } from "@/hooks/useSession";

export const ALL_DEPARTMENTS_LABEL = "Todos mis departamentos";

/** Guarda el departamento elegido mientras el jefe navega. Con uno solo, queda ese. */
export function DepartmentProvider({ children }: { children: ReactNode }) {
  const { departamentos } = useSession();
  const [chosen, setChosen] = useState<string | null>(null);

  const departamentoId = departamentos.length === 1 ? (departamentos[0]?.id ?? null) : chosen;
  const label = departamentos.find((d) => d.id === departamentoId)?.nombre ?? ALL_DEPARTMENTS_LABEL;

  return <DepartmentContext value={{ departamentoId, label, select: setChosen }}>{children}</DepartmentContext>;
}
