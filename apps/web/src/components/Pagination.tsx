"use client";

import { IconButton } from "./IconButton";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";
import "./ds.css";

interface PaginationProps {
  /** Página actual, desde 1. */
  page: number;
  pageSize: number;
  /** Total de resultados con los filtros puestos (`total` de la API). */
  total: number;
  /** Qué se lista, en plural: "materias". */
  itemsLabel: string;
  onPageChange: (page: number) => void;
}

/** Pie de un listado: "Mostrando 8 de 40 materias" y "Página 1 de 5". Queda siempre al final de la pantalla. */
export function Pagination({ page, pageSize, total, itemsLabel, onPageChange }: PaginationProps) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const shown = Math.max(0, Math.min(pageSize, total - (page - 1) * pageSize));

  return (
    <nav aria-label="Paginación" className="ac-pagination">
      <span className="ac-pagination__count" role="status">
        Mostrando {shown} de {total} {itemsLabel}
      </span>
      <div className="ac-pagination__pages">
        <IconButton label="Página anterior" variant="outline" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          <ChevronLeftIcon />
        </IconButton>
        <span className="ac-pagination__current">
          Página {page} de {pages}
        </span>
        <IconButton label="Página siguiente" variant="outline" disabled={page >= pages} onClick={() => onPageChange(page + 1)}>
          <ChevronRightIcon />
        </IconButton>
      </div>
    </nav>
  );
}
