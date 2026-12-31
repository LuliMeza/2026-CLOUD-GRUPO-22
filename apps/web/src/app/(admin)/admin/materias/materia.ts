import { CARRERA_MAX_ANIO, CARRERA_MIN_ANIO, type Opcion } from "@cloud-grupo-22/shared";
import { formatAnio } from "@/utils/format";

export const MATERIAS_HREF = "/admin/materias";
export const materiaHref = (id: string) => `${MATERIAS_HREF}/${encodeURIComponent(id)}`;

/** Opciones de `Select`. */
export const toOptions = (items: readonly Opcion[]) => items.map((o) => ({ value: o.id, label: o.nombre }));

export const ANIO_OPTIONS = Array.from({ length: CARRERA_MAX_ANIO - CARRERA_MIN_ANIO + 1 }, (_, i) => {
  const anio = CARRERA_MIN_ANIO + i;
  return { value: String(anio), label: formatAnio(anio) };
});
