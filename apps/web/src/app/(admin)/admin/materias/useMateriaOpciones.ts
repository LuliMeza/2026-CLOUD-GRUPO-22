"use client";

import { useApi } from "@/hooks/useApi";
import { getCarrerasOpciones, getDepartamentos } from "@/services/opciones";

/** Carreras y departamentos para los filtros y el formulario. */
export function useMateriaOpciones() {
  const carreras = useApi(getCarrerasOpciones, "");
  const departamentos = useApi(getDepartamentos, "");

  return {
    carreras: carreras.data?.items ?? [],
    departamentos: departamentos.data?.items ?? [],
    error: carreras.error ?? departamentos.error,
    reload: () => {
      void carreras.reload();
      void departamentos.reload();
    },
  };
}

export type MateriaOpciones = ReturnType<typeof useMateriaOpciones>;
