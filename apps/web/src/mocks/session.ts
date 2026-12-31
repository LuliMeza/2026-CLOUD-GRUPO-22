import type { CurrentUser } from "@cloud-grupo-22/shared";

/** Dónde guarda la API simulada quién ingresó. */
export const SESSION_KEY = "aula-clara-mock-session";

export const DEPARTAMENTOS = [
  { id: "sistemas", nombre: "Sistemas" },
  { id: "basicas", nombre: "Ciencias Básicas" },
  { id: "civil", nombre: "Civil" },
  { id: "industrial", nombre: "Industrial" },
  { id: "mecanica", nombre: "Mecánica" },
  { id: "quimica", nombre: "Química" },
];

/** Usuario simulado para un email: el rol sale de la parte antes de @. */
export function mockUser(email: string): CurrentUser {
  switch (userOf(email)) {
    case "admin":
      return { email, role: "admin", nombre: "Ana", apellido: "Administradora", departamentos: [] };
    case "jefe":
      return { email, role: "jefe", nombre: "Julio", apellido: "Jefe", departamentos: DEPARTAMENTOS.slice(0, 2) };
    case "jefe-uno":
      return { email, role: "jefe", nombre: "Julia", apellido: "Jefa", departamentos: DEPARTAMENTOS.slice(0, 1) };
    default:
      return { email, role: "alumno", nombre: null, apellido: null, departamentos: [] };
  }
}

export const userOf = (email: string) => email.split("@")[0]?.toLowerCase() ?? "";

/** Error de permiso del pedido, o `null` si puede seguir. */
export function denied(adminOnly = false): "AUTH_SESSION_REQUIRED" | "AUTH_FORBIDDEN" | null {
  const email = localStorage.getItem(SESSION_KEY);
  if (!email) return "AUTH_SESSION_REQUIRED";
  return adminOnly && mockUser(email).role !== "admin" ? "AUTH_FORBIDDEN" : null;
}
