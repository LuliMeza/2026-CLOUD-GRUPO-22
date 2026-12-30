"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { UserRole } from "@cloud-grupo-22/shared";
import { ButtonLink, HelpIcon, Menu, MenuLink, MoreIcon } from "@/components";
import { isActive, NAVIGATION, WORK_IN_PROGRESS_HREF, type NavItem } from "./nav-items";

function NavLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link href={item.href} className="shell-nav__item" aria-current={active ? "page" : undefined}>
      <Icon />
      {item.shortLabel ? (
        <>
          <span className="shell-nav__label--long">{item.label}</span>
          <span className="shell-nav__label--short">{item.shortLabel}</span>
        </>
      ) : (
        item.label
      )}
    </Link>
  );
}

/** El logo es un marcador hasta tener el definitivo. */
export function Brand() {
  return (
    <div className="shell-brand">
      <span className="shell-brand__logo" aria-hidden="true">
        Logo
      </span>
      <span className="shell-brand__name">
        Aula Clara <span className="shell-brand__utn">UTN</span>
      </span>
    </div>
  );
}

/** Navegación de desktop (barra lateral) y tablet (riel angosto): es la misma, cambia el CSS. */
export function SideNav({ role }: { role: UserRole }) {
  const pathname = usePathname();
  const { title, items, settings } = NAVIGATION[role];

  return (
    <aside className="shell-side ac-scroll">
      <Brand />
      <nav aria-label="Navegación principal" className="shell-nav">
        <span className="shell-nav__title" aria-hidden="true">
          {title}
        </span>
        {items.map((item) => (
          <NavLink key={item.href} item={item} active={isActive(pathname, item.href)} />
        ))}
      </nav>

      <div className="shell-side__bottom">
        <div className="shell-help">
          <p className="shell-help__title">
            <HelpIcon />
            ¿Necesitás ayuda?
          </p>
          <p className="shell-help__text">Contanos qué no funciona o qué te gustaría mejorar.</p>
          <ButtonLink href={WORK_IN_PROGRESS_HREF}>Ir a ayuda</ButtonLink>
        </div>
        <div className="shell-nav shell-nav--secondary">
          <Link href={WORK_IN_PROGRESS_HREF} className="shell-nav__item shell-nav__item--help">
            <HelpIcon />
            Ayuda
          </Link>
          {settings ? <NavLink item={settings} active={isActive(pathname, settings.href)} /> : null}
        </div>
      </div>
    </aside>
  );
}

const MOBILE_ITEMS = 4;

/** Barra inferior de mobile: cuatro módulos y "Más" con el resto. */
export function MobileNav({ role }: { role: UserRole }) {
  const pathname = usePathname();
  const { items, settings } = NAVIGATION[role];
  const more = [...items.slice(MOBILE_ITEMS), ...(settings ? [settings] : [])];
  const moreActive = more.some((item) => isActive(pathname, item.href));

  return (
    <nav aria-label="Navegación principal" className="shell-bottom">
      {items.slice(0, MOBILE_ITEMS).map((item) => (
        <NavLink key={item.href} item={item} active={isActive(pathname, item.href)} />
      ))}
      <Menu
        label="Más opciones"
        triggerClassName={moreActive ? "shell-nav__item shell-nav__item--active" : "shell-nav__item"}
        panelClassName="shell-menu--more"
        trigger={
          <>
            <MoreIcon />
            Más
          </>
        }
      >
        <MenuLink href={WORK_IN_PROGRESS_HREF} icon={<HelpIcon />}>
          Ayuda
        </MenuLink>
        {more.map(({ href, label, icon: Icon }) => (
          <MenuLink key={href} href={href} icon={<Icon />} current={isActive(pathname, href)}>
            {label}
          </MenuLink>
        ))}
      </Menu>
    </nav>
  );
}
