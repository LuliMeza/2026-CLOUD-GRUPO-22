import type { Metadata } from "next";
import { PagePlaceholder } from "@/app/_shell/PagePlaceholder";

export const metadata: Metadata = { title: "Carreras · Aula Clara UTN" };

export default function AdminCarrerasPage() {
  return <PagePlaceholder title="Carreras" subtitle="Las carreras que se dictan en la facultad." />;
}
