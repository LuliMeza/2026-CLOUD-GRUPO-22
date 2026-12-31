import { z } from "zod";
import { paginationQuery, queryInt } from "../contracts/pagination.js";

/*
 * Esquemas de Materias (TASK-020). Como en auth, el `message` de cada regla es una clave estable;
 * el texto lo pone el front.
 */

/** Años de una carrera (CHECK en la base). */
export const CARRERA_MIN_ANIO = 1;
export const CARRERA_MAX_ANIO = 5;
export const MATERIA_NOMBRE_MAX_LENGTH = 120;

/**
 * Claves que puede devolver la validación de una materia. Las que terminan en `Invalid` las devuelve
 * solo el back: la opción elegida ya no existe o, en una carrera, está inactiva.
 */
export const MATERIA_ISSUES = [
  "nombreRequired",
  "nombreTooLong",
  "carreraRequired",
  "carreraInvalid",
  "anioRequired",
  "departamentoRequired",
  "departamentoInvalid",
] as const;
export type MateriaIssue = (typeof MATERIA_ISSUES)[number];

const key = (issue: MateriaIssue) => issue;

/** Cuerpo de `POST /materias` y formulario de alta y edición. */
export const materiaSchema = z.object({
  nombre: z
    .string(key("nombreRequired"))
    .trim()
    .min(1, { message: key("nombreRequired"), abort: true })
    .max(MATERIA_NOMBRE_MAX_LENGTH, key("nombreTooLong")),
  carreraId: z.string(key("carreraRequired")).min(1, key("carreraRequired")),
  anio: z
    .number(key("anioRequired"))
    .int(key("anioRequired"))
    .min(CARRERA_MIN_ANIO, key("anioRequired"))
    .max(CARRERA_MAX_ANIO, key("anioRequired")),
  departamentoId: z.string(key("departamentoRequired")).min(1, key("departamentoRequired")),
});
export type MateriaValues = z.infer<typeof materiaSchema>;

/** Cuerpo de `PATCH /materias/:id`: solo lo que cambia. `activa` desactiva o reactiva. */
export const updateMateriaSchema = materiaSchema.partial().extend({ activa: z.boolean().optional() });
export type UpdateMateriaValues = z.infer<typeof updateMateriaSchema>;

/** Query de `GET /materias`. */
export const materiasQuerySchema = z.object({
  texto: z.string().trim().optional(),
  carreraId: z.string().optional(),
  departamentoId: z.string().optional(),
  anio: queryInt(CARRERA_MIN_ANIO, CARRERA_MAX_ANIO).optional(),
  ...paginationQuery,
});
export type MateriasQuery = z.input<typeof materiasQuerySchema>;
