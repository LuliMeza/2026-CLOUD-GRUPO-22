import Link from "next/link";
import { ChevronLeftIcon } from "./icons";
import "./ds.css";

interface BreadcrumbProps {
  /** El listado del que cuelga la pantalla: lleva de vuelta ahí. */
  parent: { href: string; label: string };
  /** Nombre de lo que se está viendo. */
  current: string;
}

/** Ruta de una pantalla de detalle: "‹ Materias / Análisis Matemático I". */
export function Breadcrumb({ parent, current }: BreadcrumbProps) {
  return (
    <nav aria-label="Ruta" className="ac-breadcrumb">
      <Link href={parent.href} className="ac-breadcrumb__back">
        <ChevronLeftIcon size={16} />
        {parent.label}
      </Link>
      <span aria-hidden="true">/</span>
      <span aria-current="page" className="ac-breadcrumb__current">
        {current}
      </span>
    </nav>
  );
}
