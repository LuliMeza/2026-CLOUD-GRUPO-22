import type { ReactNode } from "react";
import { LockIcon } from "./icons";
import { TextField } from "./TextField";
import "./ds.css";

interface LockedFieldProps {
  id: string;
  label: string;
  value: string;
  /** Por qué no se puede cambiar. */
  helper: ReactNode;
}

/** Dato que se ve en el formulario pero ya no se puede cambiar. Se lee y se enfoca, a diferencia de uno deshabilitado. */
export function LockedField(props: LockedFieldProps) {
  return <TextField {...props} readOnly className="ac-field__input--locked" trailing={<LockIcon className="ac-field__lock" size={18} />} />;
}
