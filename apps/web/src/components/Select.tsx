import type { ComponentPropsWithRef, ReactNode } from "react";
import { ChevronDownIcon } from "./icons";
import { FieldMessage } from "./TextField";
import "./ds.css";

interface SelectProps extends Omit<ComponentPropsWithRef<"select">, "id" | "children"> {
  /** Obligatorio: lo usan el <label for> y el aria-describedby. */
  id: string;
  label: string;
  options: readonly { value: string; label: string }[];
  /** Primera opción, con valor vacío: "Todas las carreras" en un filtro, "Elegí una carrera" en un formulario. */
  placeholder?: string;
  helper?: ReactNode;
  error?: ReactNode;
}

/** Selector nativo con el aspecto de `TextField`. Acepta `ref`, así funciona con `register()`. */
export function Select({ id, label, options, placeholder, helper, error, className, ...rest }: SelectProps) {
  return (
    <div className="ac-field">
      <label className="ac-field__label" htmlFor={id}>
        {label}
      </label>
      <div className="ac-field__control">
        <select
          id={id}
          className={["ac-field__input", "ac-field__select", error ? "ac-field__input--invalid" : null, className].filter(Boolean).join(" ")}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : helper ? `${id}-help` : undefined}
          {...rest}
        >
          {placeholder !== undefined ? <option value="">{placeholder}</option> : null}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDownIcon className="ac-field__chevron" size={18} />
      </div>
      <FieldMessage id={id} helper={helper} error={error} />
    </div>
  );
}
