import Link from "next/link";
import type { ReactNode } from "react";
import "./ds.css";

interface NameCellProps {
  /** Ícono de la entidad, de 18 px: `<BookIcon size={18} />`. */
  icon: ReactNode;
  name: string;
  /** Detalle del registro. Sin `href`, el nombre es solo texto. */
  href?: string;
  /** `Chip` de estado al lado del nombre, ej. "Inactiva". */
  status?: ReactNode;
}

/** Primera columna de un listado (`Table`): ícono, nombre y estado. */
export function NameCell({ icon, name, href, status }: NameCellProps) {
  return (
    <div className="ac-name">
      <span className="ac-name__icon" aria-hidden="true">
        {icon}
      </span>
      {href ? (
        <Link href={href} className="ac-name__link">
          {name}
        </Link>
      ) : (
        <span>{name}</span>
      )}
      {status}
    </div>
  );
}
