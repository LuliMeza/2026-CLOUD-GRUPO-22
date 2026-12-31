import type { Metadata } from "next";
import { PagePlaceholder } from "@/app/_shell/PagePlaceholder";

export const metadata: Metadata = { title: "Docentes · Aula Clara UTN" };

export default function AlumnoDocentesPage() {
  return <PagePlaceholder title="Docentes" subtitle="Cómo dan clase, según las experiencias de las cursadas donde estuvieron." />;
}
