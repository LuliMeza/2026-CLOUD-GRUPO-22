import type { Metadata } from "next";
import { PagePlaceholder } from "@/app/_shell/PagePlaceholder";

export const metadata: Metadata = { title: "Materias · Aula Clara UTN" };

export default function AdminMateriasPage() {
  return <PagePlaceholder title="Materias" subtitle="Las materias de cada carrera." />;
}
