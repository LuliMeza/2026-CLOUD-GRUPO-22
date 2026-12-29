import type { ComponentType } from "react";
import type { UserRole } from "@cloud-grupo-22/shared";
import {
  BookIcon,
  CalendarIcon,
  CommentIcon,
  ContributionsIcon,
  DashboardIcon,
  DownloadIcon,
  FolderIcon,
  GraduationCapIcon,
  HomeIcon,
  LayersIcon,
  SettingsIcon,
  TeacherIcon,
  UsersIcon,
  type IconProps,
} from "@/components";

export interface NavItem {
  href: string;
  label: string;
  /** Etiqueta del riel de tablet, si la normal no entra. */
  shortLabel?: string;
  icon: ComponentType<IconProps>;
}

interface RoleNavigation {
  /** Nombre del rol en el menú de usuario. */
  roleLabel: string;
  /** Título de la navegación en desktop. */
  title: string;
  /** Módulos. En mobile, los primeros cuatro van en la barra y el resto en "Más". */
  items: readonly NavItem[];
  /** Al pie de la navegación. */
  settings?: NavItem;
}

/** Lo único que cambia entre los tres layouts. */
export const NAVIGATION: Record<UserRole, RoleNavigation> = {
  admin: {
    roleLabel: "Administrador",
    title: "Gestión",
    items: [
      { href: "/admin/usuarios", label: "Usuarios", icon: UsersIcon },
      { href: "/admin/carreras", label: "Carreras", icon: GraduationCapIcon },
      { href: "/admin/materias", label: "Materias", icon: BookIcon },
      { href: "/admin/comisiones", label: "Comisiones", icon: LayersIcon },
      { href: "/admin/cursadas", label: "Cursadas", icon: CalendarIcon },
      { href: "/admin/docentes", label: "Docentes", icon: TeacherIcon },
      { href: "/admin/experiencias", label: "Experiencias", icon: CommentIcon },
      { href: "/admin/resumenes", label: "Resúmenes", icon: FolderIcon },
    ],
    settings: { href: "/admin/configuracion", label: "Configuración", shortLabel: "Ajustes", icon: SettingsIcon },
  },
  alumno: {
    roleLabel: "Alumno",
    title: "Tu espacio",
    items: [
      { href: "/inicio", label: "Inicio", icon: HomeIcon },
      { href: "/materias", label: "Materias", icon: BookIcon },
      { href: "/comisiones", label: "Comisiones", icon: LayersIcon },
      { href: "/docentes", label: "Docentes", icon: TeacherIcon },
      { href: "/resumenes", label: "Resúmenes", icon: FolderIcon },
      { href: "/mis-aportes", label: "Mis aportes", icon: ContributionsIcon },
    ],
  },
  jefe: {
    roleLabel: "Jefe de departamento",
    title: "Tu departamento",
    items: [
      { href: "/jefe/panel", label: "Panel", icon: DashboardIcon },
      { href: "/jefe/docentes", label: "Docentes", icon: TeacherIcon },
      { href: "/jefe/materias", label: "Materias", icon: BookIcon },
      { href: "/jefe/informes", label: "Informes", icon: DownloadIcon },
    ],
  },
};

/** "Estamos trabajando en esto": destino de lo que todavía no tiene pantalla (ayuda, perfil, notificaciones). */
export const WORK_IN_PROGRESS_HREF = "/en-construccion";

/** Un ítem está activo en su pantalla y en las de adentro (ej. el detalle de una materia). */
export const isActive = (pathname: string, href: string): boolean => pathname === href || pathname.startsWith(`${href}/`);
