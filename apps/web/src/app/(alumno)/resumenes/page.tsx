import type { Metadata } from "next";
import { PagePlaceholder } from "@/app/_shell/PagePlaceholder";

export const metadata: Metadata = { title: "Resúmenes · Aula Clara UTN" };

export default function AlumnoResumenesPage() {
  return <PagePlaceholder title="Resúmenes" subtitle="Apuntes, resúmenes y parciales que comparten otros alumnos." />;
}
