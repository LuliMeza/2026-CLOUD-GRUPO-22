import { MATERIA_NOMBRE_MAX_LENGTH, type MateriaIssue } from "@cloud-grupo-22/shared";

/** Error del campo nombre cuando el back responde MATERIA_NAME_TAKEN; no es una regla del esquema. */
export const NOMBRE_TAKEN = "nombreTaken";

/** Texto de cada error de validación de una materia. */
export const MATERIA_MESSAGES = {
  nombreRequired: "Escribí el nombre de la materia.",
  nombreTooLong: `El nombre puede tener hasta ${MATERIA_NOMBRE_MAX_LENGTH} caracteres.`,
  [NOMBRE_TAKEN]: "Ya hay una materia con ese nombre en la carrera. Buscala en el listado para editarla.",
  carreraRequired: "Elegí la carrera.",
  carreraInvalid: "Esa carrera ya no está disponible. Elegí otra.",
  anioRequired: "Elegí el año.",
  departamentoRequired: "Elegí el departamento.",
  departamentoInvalid: "Ese departamento ya no está disponible. Elegí otro.",
} as const satisfies Record<MateriaIssue | typeof NOMBRE_TAKEN, string>;
