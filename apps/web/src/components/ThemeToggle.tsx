"use client";

import { MoonIcon, SunIcon } from "./icons";
import { useTheme } from "./useTheme";
import "./ds.css";

interface ThemeToggleProps {
  className?: string;
}

/** Botón día/noche. Pone data-theme en <html> y recuerda la elección. */
export function ThemeToggle({ className }: ThemeToggleProps) {
  // El ícono no depende de este estado (lo resuelve CSS), así no parpadea.
  const { next, toggle } = useTheme();

  return (
    <button
      type="button"
      className={["ac-icon-btn", "ac-theme-toggle", className].filter(Boolean).join(" ")}
      aria-label={next === "dark" ? "Activar modo oscuro" : "Activar modo claro"}
      onClick={toggle}
    >
      <MoonIcon className="ac-theme-toggle__moon" />
      <SunIcon className="ac-theme-toggle__sun" />
    </button>
  );
}
