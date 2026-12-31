"use client";

import type { ReactNode } from "react";
import { IconButton } from "./IconButton";
import { CloseIcon } from "./icons";
import "./ds.css";

interface FilterBarProps {
  /** Nombre accesible, ej. "Filtrar materias". */
  label: string;
  /** Hay algún filtro puesto. Sin filtros, el botón de limpiar queda deshabilitado. */
  active: boolean;
  onClear: () => void;
  /** Un `SearchField` y los `Select` que hagan falta. */
  children: ReactNode;
}

/** Filtros arriba de un listado, con ✕ para limpiarlos al final. Filtran al cambiar, sin botón de buscar. */
export function FilterBar({ label, active, onClear, children }: FilterBarProps) {
  return (
    <form role="search" aria-label={label} className="ac-filters" onSubmit={(e) => e.preventDefault()}>
      <div className="ac-filters__fields">{children}</div>
      <IconButton label="Limpiar filtros" variant="outline" className="ac-filters__clear" disabled={!active} onClick={onClear}>
        <CloseIcon />
      </IconButton>
    </form>
  );
}
