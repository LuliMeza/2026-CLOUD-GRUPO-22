"use client";

import { ChevronDownIcon, Menu, MenuOption } from "@/components";
import { useDepartment } from "@/hooks/useDepartment";
import { useSession } from "@/hooks/useSession";
import { ALL_DEPARTMENTS_LABEL } from "./DepartmentProvider";

/** Selector del encabezado. Solo aparece si el jefe tiene más de un departamento. */
export function DepartmentSelector() {
  const { departamentos } = useSession();
  const { departamentoId, label, select } = useDepartment();
  if (departamentos.length < 2) return null;

  return (
    <Menu
      label="Departamento"
      triggerClassName="shell-trigger shell-trigger--department"
      panelClassName="shell-menu--department"
      trigger={
        <>
          <span className="shell-trigger__caption">Departamento</span>
          <span className="shell-trigger__text">{label}</span>
          <ChevronDownIcon size={18} className="shell-trigger__chevron" />
        </>
      }
    >
      <MenuOption checked={departamentoId === null} onSelect={() => select(null)}>
        {ALL_DEPARTMENTS_LABEL}
      </MenuOption>
      {departamentos.map((d) => (
        <MenuOption key={d.id} checked={departamentoId === d.id} onSelect={() => select(d.id)}>
          {d.nombre}
        </MenuOption>
      ))}
    </Menu>
  );
}
