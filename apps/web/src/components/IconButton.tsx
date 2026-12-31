import type { ButtonHTMLAttributes, ReactNode } from "react";
import "./ds.css";

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label" | "title" | "children"> {
  /**
   * Nombre accesible. En una fila, que diga sobre qué actúa: "Editar Análisis Matemático I".
   * Obligatorio porque el botón no tiene texto visible.
   */
  label: string;
  /** Texto al pasar el mouse. Default: `label`. */
  tooltip?: string;
  /** `ghost`: acciones de una fila. `danger`: eliminar. `outline`: con borde. */
  variant?: "ghost" | "danger" | "outline";
  /** Un ícono de `icons.tsx`. */
  children: ReactNode;
}

/** Botón de 44 px con solo un ícono. */
export function IconButton({ label, tooltip = label, variant = "ghost", className, children, ...rest }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={tooltip}
      className={["ac-icon-btn", variant === "outline" ? null : `ac-icon-btn--${variant}`, className].filter(Boolean).join(" ")}
      {...rest}
    >
      {children}
    </button>
  );
}
