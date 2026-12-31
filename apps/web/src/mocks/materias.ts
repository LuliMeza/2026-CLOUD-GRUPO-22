import {
  carrerasOpcionesEndpoint,
  createMateriaEndpoint,
  deleteMateriaEndpoint,
  departamentosEndpoint,
  materiaDetailEndpoint,
  materiasListEndpoint,
  updateMateriaEndpoint,
  type MateriaDetalle,
  type MateriaValues,
  type Opcion,
} from "@cloud-grupo-22/shared";
import { mockEndpoint, ok } from "./mock-endpoint";
import { DEPARTAMENTOS, denied } from "./session";

/*
 * Materias simuladas. Los cambios duran hasta recargar la página.
 *
 *   buscar "error"            → INTERNAL_ERROR en el listado
 *   nombre "error" al guardar → INTERNAL_ERROR
 *   nombre repetido en la misma carrera → MATERIA_NAME_TAKEN
 *   Inglés I y Ética no están en uso (se pueden eliminar); Química General está inactiva
 */

const CARRERAS = [
  { id: "civil", nombre: "Ingeniería Civil", activa: true },
  { id: "sistemas", nombre: "Ingeniería en Sistemas de Información", activa: true },
  { id: "naval", nombre: "Ingeniería Naval", activa: false },
];

type Row = MateriaValues & { id: string; activa: boolean; cursadas: number; experiencias: number; resumenes: number };

const seed = (
  nombre: string,
  carreraId: string,
  anio: number,
  departamentoId: string,
  cursadas = 2,
  activa = true,
): Omit<Row, "id"> => ({ nombre, carreraId, anio, departamentoId, activa, cursadas, experiencias: cursadas * 4, resumenes: 0 });

let nextId = 1;
let materias: Row[] = [
  seed("Análisis Matemático I", "sistemas", 1, "basicas", 4),
  seed("Álgebra y Geometría Analítica", "sistemas", 1, "basicas", 3),
  seed("Física I", "sistemas", 1, "basicas", 3),
  seed("Inglés I", "sistemas", 1, "basicas", 0),
  seed("Lógica y Estructuras Discretas", "sistemas", 1, "sistemas"),
  seed("Algoritmos y Estructuras de Datos", "sistemas", 1, "sistemas", 5),
  seed("Arquitectura de Computadoras", "sistemas", 1, "sistemas", 1),
  seed("Sistemas y Procesos de Negocio", "sistemas", 1, "sistemas"),
  seed("Análisis Matemático II", "sistemas", 2, "basicas"),
  seed("Física II", "sistemas", 2, "basicas"),
  seed("Paradigmas de Programación", "sistemas", 2, "sistemas", 3),
  seed("Bases de Datos", "sistemas", 3, "sistemas"),
  seed("Desarrollo de Software", "sistemas", 3, "sistemas", 1),
  seed("Redes de Datos", "sistemas", 4, "sistemas", 1),
  seed("Proyecto Final", "sistemas", 5, "sistemas", 1),
  seed("Análisis Matemático I", "civil", 1, "basicas"),
  seed("Química General", "civil", 1, "quimica", 2, false),
  seed("Estabilidad", "civil", 2, "civil"),
  // Sin cursadas pero con un resumen: tampoco se puede eliminar.
  { ...seed("Tecnología del Hormigón", "civil", 3, "civil", 0), resumenes: 1 },
  seed("Ética", "civil", 5, "basicas", 0),
].map((m) => ({ ...m, id: String(nextId++) }));

const find = (list: readonly Opcion[], id: string): Opcion => {
  const item = list.find((o) => o.id === id);
  return { id, nombre: item?.nombre ?? id };
};

const inUse = (m: Row) => m.cursadas > 0 || m.resumenes > 0;

const toDetail = (m: Row): MateriaDetalle => ({
  id: m.id,
  nombre: m.nombre,
  anio: m.anio,
  carrera: find(CARRERAS, m.carreraId),
  departamento: find(DEPARTAMENTOS, m.departamentoId),
  activa: m.activa,
  cantidadCursadas: m.cursadas,
  cantidadExperiencias: m.experiencias,
  sePuedeEliminar: !inUse(m),
});

const nameTaken = (nombre: string, carreraId: string, exceptId?: string) =>
  materias.some((m) => m.id !== exceptId && m.carreraId === carreraId && m.nombre.toLowerCase() === nombre.toLowerCase());

const FAST = 500;

export const materiasHandlers = [
  mockEndpoint(
    departamentosEndpoint,
    () => {
      if (denied()) return { ok: false, code: "AUTH_SESSION_REQUIRED" };
      return ok({ items: [...DEPARTAMENTOS].sort((a, b) => a.nombre.localeCompare(b.nombre, "es")) });
    },
    FAST,
  ),

  mockEndpoint(
    carrerasOpcionesEndpoint,
    () => (denied() ? { ok: false, code: "AUTH_SESSION_REQUIRED" } : ok({ items: CARRERAS })),
    FAST,
  ),

  mockEndpoint(
    materiasListEndpoint,
    ({ texto = "", carreraId, departamentoId, anio, page, pageSize }) => {
      if (denied()) return { ok: false, code: "AUTH_SESSION_REQUIRED" };
      if (texto.toLowerCase() === "error") return { ok: false, code: "INTERNAL_ERROR" };
      const found = materias
        .filter(
          (m) =>
            m.nombre.toLowerCase().includes(texto.toLowerCase()) &&
            (!carreraId || m.carreraId === carreraId) &&
            (!departamentoId || m.departamentoId === departamentoId) &&
            (!anio || m.anio === anio),
        )
        .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
      const start = (page - 1) * pageSize;
      return ok({ items: found.slice(start, start + pageSize).map(toDetail), total: found.length, page, pageSize });
    },
    FAST,
  ),

  mockEndpoint(
    materiaDetailEndpoint,
    (_, { id }) => {
      if (denied()) return { ok: false, code: "AUTH_SESSION_REQUIRED" };
      const materia = materias.find((m) => m.id === id);
      return materia ? ok({ materia: toDetail(materia) }) : { ok: false, code: "MATERIA_NOT_FOUND" };
    },
    FAST,
  ),

  mockEndpoint(createMateriaEndpoint, (values) => {
    const code = denied(true);
    if (code) return { ok: false, code };
    if (values.nombre.toLowerCase() === "error") return { ok: false, code: "INTERNAL_ERROR" };
    if (nameTaken(values.nombre, values.carreraId)) return { ok: false, code: "MATERIA_NAME_TAKEN" };
    const materia: Row = { ...values, id: String(nextId++), activa: true, cursadas: 0, experiencias: 0, resumenes: 0 };
    materias = [...materias, materia];
    return ok({ materia: toDetail(materia) });
  }),

  mockEndpoint(updateMateriaEndpoint, (values, { id }) => {
    const code = denied(true);
    if (code) return { ok: false, code };
    if (values.nombre?.toLowerCase() === "error") return { ok: false, code: "INTERNAL_ERROR" };
    const current = materias.find((m) => m.id === id);
    if (!current) return { ok: false, code: "MATERIA_NOT_FOUND" };
    const updated: Row = { ...current, ...values };
    if (current.cursadas > 0 && updated.carreraId !== current.carreraId) return { ok: false, code: "MATERIA_CARRERA_LOCKED" };
    if (nameTaken(updated.nombre, updated.carreraId, id)) return { ok: false, code: "MATERIA_NAME_TAKEN" };
    materias = materias.map((m) => (m.id === id ? updated : m));
    return ok({ materia: toDetail(updated) });
  }),

  mockEndpoint(deleteMateriaEndpoint, (_, { id }) => {
    const code = denied(true);
    if (code) return { ok: false, code };
    const materia = materias.find((m) => m.id === id);
    if (!materia) return { ok: false, code: "MATERIA_NOT_FOUND" };
    if (inUse(materia)) return { ok: false, code: "MATERIA_IN_USE" };
    materias = materias.filter((m) => m.id !== id);
    return ok({});
  }),
];
