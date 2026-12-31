import type { Metadata } from "next";
import { PagePlaceholder } from "@/app/_shell/PagePlaceholder";

export const metadata: Metadata = { title: "Docentes · Aula Clara UTN" };

export default function AdminDocentesPage() {
  return <PagePlaceholder title="Docentes" subtitle="Profesores, JTP y ayudantes que dictan las cursadas." />;
}
