import type { Metadata } from "next";
import { PagePlaceholder } from "@/app/_shell/PagePlaceholder";

export const metadata: Metadata = { title: "Cursadas · Aula Clara UTN" };

export default function AdminCursadasPage() {
  return <PagePlaceholder title="Cursadas" subtitle="Cada comisión por ciclo lectivo." />;
}
