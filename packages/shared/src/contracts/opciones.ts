import { z } from "zod";
import { defineEndpoint } from "./define.js";

/* Listas completas y livianas para los desplegables (los ABMC tienen su propio listado paginado). */

/** Referencia a otra entidad dentro de una respuesta. */
export const opcionSchema = z.object({ id: z.string(), nombre: z.string() });
export type Opcion = z.infer<typeof opcionSchema>;

export const carreraOpcionSchema = opcionSchema.extend({
  /** Una carrera inactiva sirve para filtrar, pero no para elegirla en un alta. */
  activa: z.boolean(),
});
export type CarreraOpcion = z.infer<typeof carreraOpcionSchema>;

export const departamentosEndpoint = defineEndpoint({
  id: "departamentos.list",
  method: "GET",
  path: "/departamentos",
  summary: "Todos los departamentos, ordenados por nombre. Es una lista fija, sin ABMC.",
  body: z.object({}),
  successStatus: 200,
  response: z.object({ items: z.array(opcionSchema) }),
  errors: ["AUTH_SESSION_REQUIRED"],
});

export const carrerasOpcionesEndpoint = defineEndpoint({
  id: "carreras.opciones",
  method: "GET",
  path: "/carreras/opciones",
  summary: "Todas las carreras, activas o no, ordenadas por nombre, para los desplegables.",
  body: z.object({}),
  successStatus: 200,
  response: z.object({ items: z.array(carreraOpcionSchema) }),
  errors: ["AUTH_SESSION_REQUIRED"],
});

export const OPCIONES_ENDPOINTS = [departamentosEndpoint, carrerasOpcionesEndpoint] as const;
