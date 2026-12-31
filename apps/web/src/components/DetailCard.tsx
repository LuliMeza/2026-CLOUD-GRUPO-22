import { useId, type ReactNode } from "react";
import "./ds.css";

interface DetailCardProps {
  /** Ícono de la entidad, de 24 px: `<BookIcon size={24} />`. */
  icon: ReactNode;
  /** Nombre del registro. Es el <h1> de la pantalla. */
  title: string;
  /** `Chip` de estado al lado del nombre, ej. "Inactiva". */
  status?: ReactNode;
  /** `Button` de tamaño `lg`: editar, dar de baja. */
  actions?: ReactNode;
  data: readonly { label: string; value: ReactNode }[];
}

/** Tarjeta principal de una pantalla de detalle: nombre, acciones y datos del registro. */
export function DetailCard({ icon, title, status, actions, data }: DetailCardProps) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className="ac-detail">
      <div className="ac-detail__top">
        <div className="ac-detail__heading">
          <span className="ac-detail__icon" aria-hidden="true">
            {icon}
          </span>
          <h1 id={titleId} className="ac-page-header__title">
            {title}
          </h1>
          {status}
        </div>
        {actions ? <div className="ac-detail__actions">{actions}</div> : null}
      </div>
      <dl className="ac-detail__data">
        {data.map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

interface DetailSectionProps {
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
}

/** Bloque debajo de `DetailCard`, ej. las cursadas de una materia. */
export function DetailSection({ title, subtitle, children }: DetailSectionProps) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className="ac-detail-section">
      <div>
        <h2 id={titleId} className="h2">
          {title}
        </h2>
        {subtitle ? <p className="ac-page-header__subtitle">{subtitle}</p> : null}
      </div>
      {children}
    </section>
  );
}
