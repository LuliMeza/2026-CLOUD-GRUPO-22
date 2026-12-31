import type { Metadata } from "next";
import { Suspense } from "react";
import { MateriasList } from "./MateriasList";

export const metadata: Metadata = { title: "Materias · Aula Clara UTN" };

export default function AdminMateriasPage() {
  return (
    <Suspense>
      <MateriasList />
    </Suspense>
  );
}
