"use client";

import { createContext, useContext } from "react";

export interface DepartmentSelection {
  /** Id del departamento elegido, o `null` si son todos los del jefe. */
  departamentoId: string | null;
  /** Para los textos: "Sistemas" o "Todos mis departamentos". */
  label: string;
  select: (departamentoId: string | null) => void;
}

export const DepartmentContext = createContext<DepartmentSelection | null>(null);

/** El departamento elegido en el encabezado. Solo dentro del layout de jefe. */
export function useDepartment(): DepartmentSelection {
  const selection = useContext(DepartmentContext);
  if (!selection) throw new Error("useDepartment() se usa dentro del layout de jefe.");
  return selection;
}
