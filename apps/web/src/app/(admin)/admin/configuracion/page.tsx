import type { Metadata } from "next";
import { PagePlaceholder } from "@/app/_shell/PagePlaceholder";

export const metadata: Metadata = { title: "Configuración · Aula Clara UTN" };

export default function AdminConfiguracionPage() {
  return <PagePlaceholder title="Configuración" subtitle="Ajustes generales de Aula Clara." />;
}
