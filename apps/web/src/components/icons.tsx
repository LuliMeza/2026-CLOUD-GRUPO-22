import type { LucideIcon, LucideProps } from "lucide-react";
import {
  Bell,
  Book,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CircleQuestionMark,
  Clock,
  Download,
  Ellipsis,
  Eye,
  EyeOff,
  Folder,
  GraduationCap,
  House,
  Layers,
  LayoutGrid,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  MessageSquare,
  Moon,
  Pencil,
  Plus,
  Presentation,
  Search,
  Settings,
  Sun,
  Trash2,
  User,
  Users,
  X,
} from "lucide-react";

/* Íconos del Design System, sobre lucide-react (ver docs/standards/frontend-design-system.md).
   Este archivo fija los valores del sistema — 20 px, trazo 1,8 — y que sean
   decorativos (aria-hidden): el nombre accesible lo pone el control que los contiene.
   La app importa siempre desde acá, nunca directo de lucide-react, así el estilo
   se cambia en un solo lugar. Para sumar un ícono: importarlo de lucide-react y
   exportarlo con dsIcon(). */

export type IconProps = Omit<LucideProps, "ref">;

function dsIcon(Icon: LucideIcon, displayName: string) {
  function DsIcon(props: IconProps) {
    return <Icon size={20} strokeWidth={1.8} aria-hidden="true" focusable="false" {...props} />;
  }
  DsIcon.displayName = displayName;
  return DsIcon;
}

export const EyeIcon = dsIcon(Eye, "EyeIcon");
export const EyeOffIcon = dsIcon(EyeOff, "EyeOffIcon");
export const MoonIcon = dsIcon(Moon, "MoonIcon");
export const SunIcon = dsIcon(Sun, "SunIcon");
export const AlertCircleIcon = dsIcon(CircleAlert, "AlertCircleIcon");
export const MailIcon = dsIcon(Mail, "MailIcon");
export const LockIcon = dsIcon(Lock, "LockIcon");
export const ClockIcon = dsIcon(Clock, "ClockIcon");
export const BellIcon = dsIcon(Bell, "BellIcon");
export const BookIcon = dsIcon(Book, "BookIcon");
export const CalendarIcon = dsIcon(Calendar, "CalendarIcon");
export const CheckIcon = dsIcon(Check, "CheckIcon");
export const ChevronDownIcon = dsIcon(ChevronDown, "ChevronDownIcon");
export const ChevronLeftIcon = dsIcon(ChevronLeft, "ChevronLeftIcon");
export const ChevronRightIcon = dsIcon(ChevronRight, "ChevronRightIcon");
export const HelpIcon = dsIcon(CircleQuestionMark, "HelpIcon");
export const DownloadIcon = dsIcon(Download, "DownloadIcon");
export const MoreIcon = dsIcon(Ellipsis, "MoreIcon");
export const FolderIcon = dsIcon(Folder, "FolderIcon");
export const GraduationCapIcon = dsIcon(GraduationCap, "GraduationCapIcon");
export const HomeIcon = dsIcon(House, "HomeIcon");
export const LayersIcon = dsIcon(Layers, "LayersIcon");
export const DashboardIcon = dsIcon(LayoutGrid, "DashboardIcon");
export const LogOutIcon = dsIcon(LogOut, "LogOutIcon");
export const ContributionsIcon = dsIcon(MessageCircle, "ContributionsIcon");
export const CommentIcon = dsIcon(MessageSquare, "CommentIcon");
export const EditIcon = dsIcon(Pencil, "EditIcon");
export const PlusIcon = dsIcon(Plus, "PlusIcon");
export const TeacherIcon = dsIcon(Presentation, "TeacherIcon");
export const SearchIcon = dsIcon(Search, "SearchIcon");
export const SettingsIcon = dsIcon(Settings, "SettingsIcon");
export const TrashIcon = dsIcon(Trash2, "TrashIcon");
export const UserIcon = dsIcon(User, "UserIcon");
export const UsersIcon = dsIcon(Users, "UsersIcon");
export const CloseIcon = dsIcon(X, "CloseIcon");
