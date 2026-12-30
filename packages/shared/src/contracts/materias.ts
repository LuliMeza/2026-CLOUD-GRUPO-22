import { z } from "zod";
import { materiaSchema, materiasQuerySchema, updateMateriaSchema } from "../schemas/materias.js";
import { defineEndpoint } from "./define.js";
import { opcionSchema } from "./opciones.js";
import { paginated } from "./pagination.js";

/*
 * Contratos de Materias (TASK-020). Leer pide sesión; crear, editar y eliminar, además, ser
 * administrador.
 */

export const materiaListItemSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  anio: z.number().int(),
  carrera: opcionSchema,
  departamento: opcionSchema,
  activa: z.boolean(),
  cantidadCursadas: z.number().int().nonnegative(),
  /** `false` si tiene cursadas o resúmenes: en ese caso se desactiva. */
  sePuedeEliminar: z.boolean(),
});
export type MateriaListItem = z.infer<typeof materiaListItemSchema>;

export const materiaDetalleSchema = materiaListItemSchema.extend({
  cantidadExperiencias: z.number().int().nonnegative(),
});
export type MateriaDetalle = z.infer<typeof materiaDetalleSchema>;

const materiaResponse = z.object({ materia: materiaDetalleSchema });

export const materiasListEndpoint = defineEndpoint({
  id: "materias.list",
  method: "GET",
  path: "/materias",
  summary: "Lista las materias por nombre, con filtros y paginación. La búsqueda no distingue mayúsculas.",
  body: materiasQuerySchema,
  successStatus: 200,
  response: paginated(materiaListItemSchema),
  errors: ["AUTH_SESSION_REQUIRED"],
});

export const materiaDetailEndpoint = defineEndpoint({
  id: "materias.detail",
  method: "GET",
  path: "/materias/:id",
  summary: "Devuelve una materia.",
  body: z.object({}),
  successStatus: 200,
  response: materiaResponse,
  errors: ["AUTH_SESSION_REQUIRED", "MATERIA_NOT_FOUND"],
});

export const createMateriaEndpoint = defineEndpoint({
  id: "materias.create",
  method: "POST",
  path: "/materias",
  summary: "Crea una materia, activa.",
  body: materiaSchema,
  successStatus: 201,
  response: materiaResponse,
  errors: ["AUTH_SESSION_REQUIRED", "AUTH_FORBIDDEN", "MATERIA_NAME_TAKEN"],
});

export const updateMateriaEndpoint = defineEndpoint({
  id: "materias.update",
  method: "PATCH",
  path: "/materias/:id",
  summary: "Edita los campos que recibe; con `activa`, la desactiva o la reactiva.",
  body: updateMateriaSchema,
  successStatus: 200,
  response: materiaResponse,
  errors: ["AUTH_SESSION_REQUIRED", "AUTH_FORBIDDEN", "MATERIA_NOT_FOUND", "MATERIA_NAME_TAKEN", "MATERIA_CARRERA_LOCKED"],
});

export const deleteMateriaEndpoint = defineEndpoint({
  id: "materias.delete",
  method: "DELETE",
  path: "/materias/:id",
  summary: "Elimina una materia que no esté en uso.",
  body: z.object({}),
  successStatus: 200,
  response: z.object({}),
  errors: ["AUTH_SESSION_REQUIRED", "AUTH_FORBIDDEN", "MATERIA_NOT_FOUND", "MATERIA_IN_USE"],
});

export const MATERIAS_ENDPOINTS = [
  materiasListEndpoint,
  materiaDetailEndpoint,
  createMateriaEndpoint,
  updateMateriaEndpoint,
  deleteMateriaEndpoint,
] as const;
