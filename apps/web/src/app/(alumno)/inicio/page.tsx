import type { Metadata } from "next";
import { PagePlaceholder } from "@/app/_shell/PagePlaceholder";

export const metadata: Metadata = { title: "Inicio · Aula Clara UTN" };

export default function AlumnoInicioPage() {
  return <PagePlaceholder title="Inicio" subtitle="Decidí dónde anotarte y contá cómo te fue." />;
}
