import type { Metadata } from "next";
import { EmptyState } from "@/components";
import { BackButton } from "./BackButton";

export const metadata: Metadata = { title: "Estamos trabajando en esto · Aula Clara UTN" };

/** Destino de lo que todavía no tiene pantalla: ayuda, perfil y notificaciones. */
export default function WorkInProgressPage() {
  return (
    <main>
      <h1 className="h1" style={{ marginBottom: "var(--space-6)" }}>
        Aula Clara UTN
      </h1>
      <EmptyState title="Estamos trabajando en esto" action={<BackButton />}>
        Esta parte todavía no está lista.
      </EmptyState>
    </main>
  );
}
