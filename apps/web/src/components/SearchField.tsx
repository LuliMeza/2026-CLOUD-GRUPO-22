import type { ComponentPropsWithRef } from "react";
import { SearchIcon } from "./icons";
import "./ds.css";

interface SearchFieldProps extends Omit<ComponentPropsWithRef<"input">, "id" | "type"> {
  id: string;
  label: string;
}

/** Campo de búsqueda con lupa. Va solo dentro de `FilterBar`. */
export function SearchField({ id, label, className, ...rest }: SearchFieldProps) {
  return (
    <div className="ac-field">
      <label className="ac-field__label" htmlFor={id}>
        {label}
      </label>
      <div className="ac-field__control">
        <SearchIcon className="ac-field__search-icon" />
        <input id={id} type="search" className={["ac-field__input", "ac-field__input--search", className].filter(Boolean).join(" ")} {...rest} />
      </div>
    </div>
  );
}
