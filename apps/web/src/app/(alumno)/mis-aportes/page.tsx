import type { Metadata } from "next";
import { PagePlaceholder } from "@/app/_shell/PagePlaceholder";

export const metadata: Metadata = { title: "Mis aportes · Aula Clara UTN" };

export default function AlumnoMisAportesPage() {
  return <PagePlaceholder title="Mis aportes" subtitle="Lo que contaste y lo que subiste. Podés editarlo o borrarlo cuando quieras." />;
}
