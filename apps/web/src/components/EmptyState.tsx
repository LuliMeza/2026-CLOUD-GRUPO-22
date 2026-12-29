import type { ReactNode } from "react";
import "./ds.css";

interface EmptyStateProps {
  /** Qué pasa: "No hay materias con estos filtros." */
  title: string;
  /** Qué se puede hacer. */
  children?: ReactNode;
  /** Un `Button` secundario, ej. "Limpiar filtros". */
  action?: ReactNode;
}

/** Listado o sección sin datos. */
export function EmptyState({ title, children, action }: EmptyStateProps) {
  return (
    <section className="ac-empty" aria-label={title}>
      <p className="ac-empty__title">{title}</p>
      {children ? <p className="ac-empty__text">{children}</p> : null}
      {action}
    </section>
  );
}
