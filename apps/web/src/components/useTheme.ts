"use client";

import { useEffect, useState } from "react";
import { getEffectiveTheme, setTheme, type Theme } from "./theme";

/** Tema actual, el que sigue y cómo cambiarlo. Lo usan ThemeToggle y el menú de usuario. */
export function useTheme() {
  // En el servidor no se sabe el tema; se arranca en claro y se corrige al montar.
  const [theme, setThemeState] = useState<Theme>("light");

  useEffect(() => {
    setThemeState(getEffectiveTheme());
    // Mientras el usuario no elija, seguir los cambios del sistema.
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => setThemeState(getEffectiveTheme());
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const next: Theme = theme === "dark" ? "light" : "dark";

  return {
    theme,
    next,
    toggle: () => {
      setTheme(next);
      setThemeState(next);
    },
  };
}
