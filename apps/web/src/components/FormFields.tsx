import type { ReactNode } from "react";
import "./ds.css";

interface FormFieldsProps {
  /** Mientras se guarda: deshabilita todos los campos juntos. */
  disabled?: boolean;
  children: ReactNode;
}

/** Los campos de un formulario, uno debajo del otro. Va dentro de `<form>`. */
export function FormFields({ disabled, children }: FormFieldsProps) {
  return (
    <fieldset className="ac-form" disabled={disabled}>
      {children}
    </fieldset>
  );
}

/** Campos en la misma fila; si no entran, bajan. */
export function FormRow({ children }: { children: ReactNode }) {
  return <div className="ac-form__row">{children}</div>;
}
