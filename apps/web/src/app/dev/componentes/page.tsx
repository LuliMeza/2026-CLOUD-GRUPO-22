import type { Metadata } from "next";
import { ComponentGallery } from "./ComponentGallery";

export const metadata: Metadata = { title: "Componentes · Aula Clara UTN", robots: { index: false } };

/** Página de muestra para el equipo: cómo se ven y se usan los componentes compartidos. */
export default function ComponentsPage() {
  return <ComponentGallery />;
}
