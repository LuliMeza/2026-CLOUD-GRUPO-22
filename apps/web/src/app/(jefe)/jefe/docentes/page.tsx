import type { Metadata } from "next";
import { PagePlaceholder } from "@/app/_shell/PagePlaceholder";

export const metadata: Metadata = { title: "Docentes · Aula Clara UTN" };

export default function JefeDocentesPage() {
  return <PagePlaceholder title="Docentes" subtitle="Los docentes de las cursadas, con sus puntajes del ciclo y cómo cambiaron." />;
}
