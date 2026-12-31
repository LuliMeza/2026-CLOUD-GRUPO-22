import type { Metadata } from "next";
import { PagePlaceholder } from "@/app/_shell/PagePlaceholder";

export const metadata: Metadata = { title: "Resúmenes · Aula Clara UTN" };

export default function AdminResumenesPage() {
  return <PagePlaceholder title="Resúmenes" subtitle="Los que suben los alumnos: revisalos antes de publicarlos." />;
}
