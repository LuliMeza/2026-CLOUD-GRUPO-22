import type { Metadata } from "next";
import { PagePlaceholder } from "@/app/_shell/PagePlaceholder";

export const metadata: Metadata = { title: "Comisiones · Aula Clara UTN" };

export default function AlumnoComisionesPage() {
  return <PagePlaceholder title="Comisiones" subtitle="Compará las comisiones de cada año: cómo les fue a sus materias según quienes las cursaron." />;
}
