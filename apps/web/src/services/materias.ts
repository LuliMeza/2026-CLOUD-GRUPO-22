import {
  createMateriaEndpoint,
  deleteMateriaEndpoint,
  materiaDetailEndpoint,
  materiasListEndpoint,
  updateMateriaEndpoint,
  type MateriasQuery,
  type MateriaValues,
  type UpdateMateriaValues,
} from "@cloud-grupo-22/shared";
import { callEndpoint } from "./api";

export const listMaterias = (query: MateriasQuery) => callEndpoint(materiasListEndpoint, query);

export const getMateria = (id: string) => callEndpoint(materiaDetailEndpoint, {}, { id });

export const createMateria = (values: MateriaValues) => callEndpoint(createMateriaEndpoint, values);

export const updateMateria = (id: string, values: UpdateMateriaValues) => callEndpoint(updateMateriaEndpoint, values, { id });

export const deleteMateria = (id: string) => callEndpoint(deleteMateriaEndpoint, {}, { id });
