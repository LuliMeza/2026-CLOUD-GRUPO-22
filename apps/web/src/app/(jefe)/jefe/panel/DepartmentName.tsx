"use client";

import { useDepartment } from "@/hooks/useDepartment";

/** El departamento elegido en el encabezado. */
export function DepartmentName() {
  return useDepartment().label;
}
