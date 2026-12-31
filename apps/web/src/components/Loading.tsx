import { Spinner } from "./Spinner";
import "./ds.css";

/** Carga de una pantalla o de un listado. Para un botón en curso va `Button loading`. */
export function Loading({ label = "Cargando…" }: { label?: string }) {
  return (
    <div className="ac-loading" role="status">
      <Spinner size={28} />
      <span>{label}</span>
    </div>
  );
}
