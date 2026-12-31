"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { IconButton } from "./IconButton";
import { CloseIcon } from "./icons";
import "./ds.css";

interface ModalProps {
  open: boolean;
  /** Se llama con la ✕ y con Escape. Un clic afuera no cierra, para no perder lo cargado. */
  onClose: () => void;
  title: string;
  description?: ReactNode;
  /** Contenido, normalmente un formulario. */
  children?: ReactNode;
  /**
   * Botones del pie: "Cancelar" (ghost) y la acción, en tamaño `lg`. Para enviar el formulario de
   * `children` desde acá: `<form id="x">` y `<Button type="submit" form="x">`.
   */
  footer?: ReactNode;
  /** Confirmación de algo que no se deshace: más angosto, sin ✕ y anunciado como alerta. */
  confirm?: boolean;
}

/**
 * Popup sobre <dialog>: el navegador atrapa el foco, deja inactivo lo de atrás y devuelve el foco
 * al cerrar. Al abrir, el foco va al primer campo editable; si no hay, al primer botón.
 */
export function Modal({ open, onClose, title, description, children, footer, confirm = false }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      dialog.querySelector<HTMLElement>(".ac-modal__body :is(input, select, textarea):not(:disabled, [readonly])")?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      role={confirm ? "alertdialog" : undefined}
      className={confirm ? "ac-modal ac-modal--confirm" : "ac-modal"}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(e) => {
        // El evento también burbujea desde un <input type="file"> de adentro.
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        onClose();
      }}
      // Chrome cierra igual con un segundo Escape seguido: se avisa para no quedar desincronizado.
      onClose={() => {
        if (open) onClose();
      }}
    >
      {open ? (
        <>
          <div className="ac-modal__header">
            <div className="ac-modal__heading">
              <h2 id={titleId} className="ac-modal__title">
                {title}
              </h2>
              {description ? (
                <p id={descriptionId} className="ac-modal__description">
                  {description}
                </p>
              ) : null}
            </div>
            {confirm ? null : (
              <IconButton label="Cerrar" onClick={onClose}>
                <CloseIcon />
              </IconButton>
            )}
          </div>
          {children ? <div className="ac-modal__body">{children}</div> : null}
          {footer ? <div className="ac-modal__footer">{footer}</div> : null}
        </>
      ) : null}
    </dialog>
  );
}
