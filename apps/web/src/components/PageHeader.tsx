import type { ReactNode } from "react";
import "./ds.css";

interface PageHeaderProps {
  title: string;
  subtitle?: ReactNode;
  /** La acción principal de la pantalla (ej. "Nueva materia") o un filtro general. */
  action?: ReactNode;
}

/** Título de una pantalla dentro de los layouts. Lleva el <h1>. */
export function PageHeader({ title, subtitle, action }: PageHeaderProps) {
  return (
    <div className="ac-page-header">
      <div className="ac-page-header__text">
        <h1 className="ac-page-header__title">{title}</h1>
        {subtitle ? <p className="ac-page-header__subtitle">{subtitle}</p> : null}
      </div>
      {action ? <div className="ac-page-header__action">{action}</div> : null}
    </div>
  );
}
