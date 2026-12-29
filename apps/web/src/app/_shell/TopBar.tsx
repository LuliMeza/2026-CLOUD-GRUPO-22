"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import {
  BellIcon,
  ChevronDownIcon,
  Chip,
  LogOutIcon,
  Menu,
  MenuItem,
  MenuLink,
  MenuSeparator,
  MoonIcon,
  SunIcon,
  UserIcon,
  useTheme,
} from "@/components";
import { displayName, useSession } from "@/hooks/useSession";
import { ApiErrorAlert } from "@/messages/ApiErrorAlert";
import type { ApiErrorCode } from "@/messages/api-errors";
import { logout } from "@/services/auth";
import { LOGIN_HREF } from "../_auth/routes";
import { NAVIGATION, WORK_IN_PROGRESS_HREF } from "./nav-items";
import { Brand } from "./Navigation";

/** Encabezado: `start` a la izquierda (el jefe pone su selector), notificaciones y menú de usuario. */
export function TopBar({ start }: { start?: ReactNode }) {
  const [logoutError, setLogoutError] = useState<ApiErrorCode | null>(null);

  async function onLogout() {
    setLogoutError(null);
    const result = await logout();
    // Recarga completa: no queda en memoria nada del usuario que salió.
    if (result.ok) window.location.replace(LOGIN_HREF);
    else setLogoutError(result.code);
  }

  return (
    <>
      <header className="shell-top">
        <Brand />
        <div className="shell-top__start">{start}</div>
        <div className="shell-top__actions">
          {/* TODO(L8): panel de notificaciones, con el aviso de novedades sin leer. */}
          <Link href={WORK_IN_PROGRESS_HREF} className="ac-icon-btn shell-top__bell" aria-label="Notificaciones" title="Notificaciones">
            <BellIcon />
          </Link>
          <UserMenu onLogout={() => void onLogout()} />
        </div>
      </header>
      {logoutError ? <ApiErrorAlert code={logoutError} title="No pudimos cerrar la sesión" /> : null}
    </>
  );
}

function UserMenu({ onLogout }: { onLogout: () => void }) {
  const user = useSession();
  const { next, toggle } = useTheme();
  const name = displayName(user);
  const { roleLabel } = NAVIGATION[user.role];

  return (
    <Menu
      label="Cuenta"
      triggerLabel={`Cuenta de ${name}, ${roleLabel}`}
      triggerClassName="shell-trigger shell-trigger--user"
      panelClassName="shell-menu--user"
      trigger={
        <>
          <span className="shell-trigger__avatar">
            <UserIcon size={18} />
          </span>
          <span className="shell-trigger__text shell-trigger__desktop">{name}</span>
          <span className="shell-trigger__desktop">
            <Chip>{roleLabel}</Chip>
          </span>
          <ChevronDownIcon size={18} className="shell-trigger__chevron" />
        </>
      }
      header={
        <>
          <span className="shell-menu__name">{name}</span>
          {name !== user.email ? <span className="shell-menu__email">{user.email}</span> : null}
          <span className="shell-menu__role">
            <Chip>{roleLabel}</Chip>
          </span>
        </>
      }
    >
      <MenuLink href={WORK_IN_PROGRESS_HREF} icon={<UserIcon size={18} />}>
        Mi perfil
      </MenuLink>
      <MenuItem icon={next === "dark" ? <MoonIcon size={18} /> : <SunIcon size={18} />} onSelect={toggle}>
        {next === "dark" ? "Activar modo oscuro" : "Activar modo claro"}
      </MenuItem>
      <MenuSeparator />
      <MenuItem icon={<LogOutIcon size={18} />} danger onSelect={onLogout}>
        Cerrar sesión
      </MenuItem>
    </Menu>
  );
}
