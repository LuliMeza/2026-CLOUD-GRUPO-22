import type { ReactNode } from "react";
import "./ds.css";

/**
 * - `neutral`: rol, u "Oculta" / "No publicado".
 * - `outline`: estado normal ("Publicada").
 * - `warning`: hay que atenderlo ("En revisión").
 * - `danger`: tiene un problema ("Reportada · 3").
 */
export type ChipTone = "neutral" | "outline" | "warning" | "danger";

/** Chip de rol o de estado. Para la valoración (Buena / Regular / Mala) va `Badge`. */
export function Chip({ tone = "neutral", children }: { tone?: ChipTone; children: ReactNode }) {
  return <span className={`ac-chip ac-chip--${tone}`}>{children}</span>;
}
