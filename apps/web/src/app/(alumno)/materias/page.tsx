import type { Metadata } from "next";
import { PagePlaceholder } from "@/app/_shell/PagePlaceholder";

export const metadata: Metadata = { title: "Materias · Aula Clara UTN" };

export default function AlumnoMateriasPage() {
  return <PagePlaceholder title="Materias" subtitle="Cómo le va a cada materia según quienes la cursaron, y en qué comisión conviene hacerla." />;
}
