import type { CSSProperties, ReactNode } from "react";
import "./ds.css";

export interface TableColumn<T> {
  key: string;
  /** Nombre del dato, chico y arriba del valor. La primera columna no suele llevarlo. */
  label?: string;
  /** Ancho en `grid-template-columns`, ej. "190px". Default: el espacio que sobra. */
  width?: string;
  render: (row: T) => ReactNode;
}

interface TableProps<T> {
  /** Nombre accesible del listado, ej. "Materias". */
  label: string;
  columns: readonly TableColumn<T>[];
  rows: readonly T[];
  rowKey: (row: T) => string;
  /** Acciones de la fila (`IconButton`), a la derecha. */
  actions?: (row: T) => ReactNode;
  /** Ancho de la zona de acciones. Default: tres botones. */
  actionsWidth?: string;
  /** Filas de 64 px para las colas de moderación, en vez de 72. */
  compact?: boolean;
  /**
   * Desde qué ancho del listado los datos se apilan. `lg` (880 px, default) para muchas columnas;
   * `sm` (560 px) si son dos o tres y entran en tablet.
   */
  stackBelow?: "sm" | "lg";
  /** Recargando (otra página o filtro): las filas anteriores quedan atenuadas. */
  busy?: boolean;
}

/**
 * Listado: cada fila es una tarjeta con sus datos en columnas. Es una lista y no un <table> porque
 * el diseño repite el nombre del dato en cada fila y la apila cuando no entra.
 * Sin filas no muestra nada: ahí va `EmptyState`.
 */
export function Table<T>({ label, columns, rows, rowKey, actions, actionsWidth = "140px", compact = false, stackBelow = "lg", busy = false }: TableProps<T>) {
  if (rows.length === 0) return null;
  const template = [...columns.map((c) => c.width ?? "minmax(0, 1fr)"), actions ? actionsWidth : null].filter(Boolean).join(" ");

  return (
    <div aria-busy={busy} className={`ac-table ac-table--stack-${stackBelow}`}>
      {/* role="list": Safari saca la semántica de lista cuando list-style es none. */}
      <ul role="list" aria-label={label} className="ac-table__rows" style={{ "--ac-table-columns": template } as CSSProperties}>
        {rows.map((row) => (
          <li key={rowKey(row)} className={compact ? "ac-table__row ac-table__row--compact" : "ac-table__row"}>
            {columns.map((c) => (
              <div key={c.key} className="ac-table__cell">
                {c.label ? <span className="ac-table__label">{c.label}</span> : null}
                <div className="ac-table__value">{c.render(row)}</div>
              </div>
            ))}
            {actions ? <div className="ac-table__actions">{actions(row)}</div> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
