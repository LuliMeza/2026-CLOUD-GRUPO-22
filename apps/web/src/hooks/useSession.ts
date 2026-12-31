"use client";

import { createContext, useContext } from "react";
import type { CurrentUser } from "@cloud-grupo-22/shared";

export const SessionContext = createContext<CurrentUser | null>(null);

/** El usuario que ingresó. Solo dentro de los layouts de admin, alumno y jefe, donde siempre hay uno. */
export function useSession(): CurrentUser {
  const user = useContext(SessionContext);
  if (!user) throw new Error("useSession() se usa dentro de un layout con sesión (AppShell).");
  return user;
}

/** Nombre y apellido, o el email si todavía no los cargó. */
export function displayName({ nombre, apellido, email }: CurrentUser): string {
  return [nombre, apellido].filter(Boolean).join(" ") || email;
}
