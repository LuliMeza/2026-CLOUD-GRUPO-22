import type { ReactNode } from "react";
import { EmptyState, PageHeader } from "@/components";

/** Pantalla que todavía no se hizo. La tarea que la hace la reemplaza entera. */
export function PagePlaceholder({ title, subtitle }: { title: string; subtitle: ReactNode }) {
  return (
    <>
      <PageHeader title={title} subtitle={subtitle} />
      <EmptyState title="Estamos trabajando en esto">Esta pantalla todavía no está lista.</EmptyState>
    </>
  );
}
