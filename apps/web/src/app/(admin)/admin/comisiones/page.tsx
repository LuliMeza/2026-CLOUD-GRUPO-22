import type { Metadata } from "next";
import { PagePlaceholder } from "@/app/_shell/PagePlaceholder";

export const metadata: Metadata = { title: "Comisiones · Aula Clara UTN" };

export default function AdminComisionesPage() {
  return <PagePlaceholder title="Comisiones" subtitle="Las comisiones de cada año de la carrera." />;
}
