import { CARRERA_MAX_ANIO, CARRERA_MIN_ANIO, type Opcion } from "@cloud-grupo-22/shared";
import { formatAnio } from "./format";

/** Opciones de `Select`. */
export const toOptions = (items: readonly Opcion[]) => items.map((o) => ({ value: o.id, label: o.nombre }));

/** Suma la opción que ya tiene el registro, por si está inactiva o la lista todavía no llegó. */
export const withCurrent = (items: readonly Opcion[], current: Opcion | undefined) =>
  current && !items.some((o) => o.id === current.id) ? [current, ...items] : items;

/** Años de una carrera, para un `Select`. */
export const ANIO_OPTIONS = Array.from({ length: CARRERA_MAX_ANIO - CARRERA_MIN_ANIO + 1 }, (_, i) => {
  const anio = CARRERA_MIN_ANIO + i;
  return { value: String(anio), label: formatAnio(anio) };
});
