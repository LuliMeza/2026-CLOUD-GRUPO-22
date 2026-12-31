import type { UserRole } from "@cloud-grupo-22/shared";

const HOME: Record<UserRole, string> = { admin: "/admin/usuarios", alumno: "/inicio", jefe: "/jefe/panel" };

/** Pantalla inicial de cada rol. */
export const homeForRole = (role: UserRole): string => HOME[role];
