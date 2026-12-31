import type { ComponentPropsWithRef } from "react";
import "./ds.css";

/**
 * Zona que se desliza adentro, con la barra siempre visible. Los layouts ya la usan para el
 * contenido; en una pantalla hace falta solo si una parte se desliza aparte.
 * Es enfocable para poder deslizarla con el teclado: darle un `aria-label`.
 */
export function ScrollArea({ className, ...rest }: ComponentPropsWithRef<"div">) {
  return <div role="region" tabIndex={0} className={["ac-scroll", className].filter(Boolean).join(" ")} {...rest} />;
}
