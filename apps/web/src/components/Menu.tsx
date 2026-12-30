"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { CheckIcon } from "./icons";
import "./ds.css";

interface MenuProps {
  /** Nombre accesible del menú, ej. "Cuenta". */
  label: string;
  /** Contenido del botón que lo abre. */
  trigger: ReactNode;
  /** Nombre accesible del botón, si su texto no alcanza. */
  triggerLabel?: string;
  triggerClassName?: string;
  /** Se suma al panel flotante. */
  panelClassName?: string;
  /** Contenido fijo arriba de las opciones (ej. nombre y email). */
  header?: ReactNode;
  /** `MenuItem`, `MenuLink`, `MenuOption` y `MenuSeparator`. */
  children: ReactNode;
}

const ITEMS = '[role^="menuitem"]';

/**
 * Menú flotante. Teclado: flechas, Inicio y Fin recorren las opciones; Escape cierra y vuelve al
 * botón; Tab cierra y sigue. Elegir una opción o hacer clic afuera también cierra.
 */
export function Menu({ label, trigger, triggerLabel, triggerClassName, panelClassName, header, children }: MenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector<HTMLElement>(ITEMS)?.focus();
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  function close() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
      return;
    }
    if (e.key === "Tab") {
      // Desde el botón, así el Tab sigue con lo que viene después del menú.
      close();
      return;
    }
    const items = [...(listRef.current?.querySelectorAll<HTMLElement>(ITEMS) ?? [])];
    const current = items.indexOf(document.activeElement as HTMLElement);
    const target = {
      ArrowDown: (current + 1) % items.length,
      ArrowUp: (current - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    }[e.key];
    if (target === undefined) return;
    e.preventDefault();
    items[target]?.focus();
  }

  return (
    <div ref={rootRef} className="ac-menu">
      <button
        ref={triggerRef}
        type="button"
        className={triggerClassName}
        aria-label={triggerLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (!open && e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        {trigger}
      </button>
      {open ? (
        <div className={["ac-menu__panel", panelClassName].filter(Boolean).join(" ")}>
          {header ? <div className="ac-menu__header">{header}</div> : null}
          <div
            ref={listRef}
            id={menuId}
            role="menu"
            aria-label={label}
            className="ac-menu__list"
            onKeyDown={onKeyDown}
            onClick={(e) => {
              if ((e.target as HTMLElement).closest(ITEMS)) close();
            }}
          >
            {children}
          </div>
        </div>
      ) : null}
    </div>
  );
}

interface MenuEntryProps {
  icon?: ReactNode;
  children: ReactNode;
}

const itemClass = (danger = false) => (danger ? "ac-menu__item ac-menu__item--danger" : "ac-menu__item");

/** Opción que ejecuta una acción. */
export function MenuItem({ icon, danger, onSelect, children }: MenuEntryProps & { danger?: boolean; onSelect: () => void }) {
  return (
    <button type="button" role="menuitem" tabIndex={-1} className={itemClass(danger)} onClick={onSelect}>
      {icon}
      {children}
    </button>
  );
}

/** Opción que navega. */
export function MenuLink({ icon, href, current, children }: MenuEntryProps & { href: string; current?: boolean }) {
  return (
    <Link href={href} role="menuitem" tabIndex={-1} className={itemClass()} aria-current={current ? "page" : undefined}>
      {icon}
      {children}
    </Link>
  );
}

/** Una de varias opciones excluyentes; la elegida lleva una tilde. */
export function MenuOption({ checked, onSelect, children }: { checked: boolean; onSelect: () => void; children: ReactNode }) {
  return (
    <button type="button" role="menuitemradio" aria-checked={checked} tabIndex={-1} className={itemClass()} onClick={onSelect}>
      <span className="ac-menu__option-label">{children}</span>
      {checked ? <CheckIcon className="ac-menu__check" /> : null}
    </button>
  );
}

export function MenuSeparator() {
  return <div role="separator" className="ac-menu__separator" />;
}
