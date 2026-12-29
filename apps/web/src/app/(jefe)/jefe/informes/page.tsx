import type { Metadata } from "next";
import { PagePlaceholder } from "@/app/_shell/PagePlaceholder";

export const metadata: Metadata = { title: "Informes · Aula Clara UTN" };

export default function JefeInformesPage() {
  return <PagePlaceholder title="Informes" subtitle="Exportá los datos del departamento para llevarlos a una reunión o trabajarlos aparte." />;
}
