import { carrerasOpcionesEndpoint, departamentosEndpoint } from "@cloud-grupo-22/shared";
import { callEndpoint } from "./api";

/* Listas completas para los desplegables. */

export const getDepartamentos = () => callEndpoint(departamentosEndpoint, {});

export const getCarrerasOpciones = () => callEndpoint(carrerasOpcionesEndpoint, {});
