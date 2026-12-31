import type { Metadata } from "next";
import { PagePlaceholder } from "@/app/_shell/PagePlaceholder";

export const metadata: Metadata = { title: "Experiencias · Aula Clara UTN" };

export default function AdminExperienciasPage() {
  return <PagePlaceholder title="Experiencias" subtitle="Lo que cuentan los alumnos de cada cursada, y lo que se reportó." />;
}
