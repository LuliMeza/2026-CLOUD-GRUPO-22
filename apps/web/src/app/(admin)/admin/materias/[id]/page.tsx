import type { Metadata } from "next";
import { MateriaDetail } from "./MateriaDetail";

export const metadata: Metadata = { title: "Detalle de materia · Aula Clara UTN" };

export default async function AdminMateriaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <MateriaDetail id={id} />;
}
