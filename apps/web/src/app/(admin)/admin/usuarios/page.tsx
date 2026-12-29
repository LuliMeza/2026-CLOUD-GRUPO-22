import type { Metadata } from "next";
import { PagePlaceholder } from "@/app/_shell/PagePlaceholder";

export const metadata: Metadata = { title: "Usuarios · Aula Clara UTN" };

export default function AdminUsuariosPage() {
  return <PagePlaceholder title="Usuarios" subtitle="Alumnos, jefes y administradores con acceso a Aula Clara." />;
}
