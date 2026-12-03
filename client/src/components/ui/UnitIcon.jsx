import {
  ArrowLeftRight,
  Award,
  BedDouble,
  BookMarked,
  BookOpen,
  Briefcase,
  Building2,
  Bus,
  CalendarClock,
  ClipboardCheck,
  FileText,
  GraduationCap,
  KeyRound,
  LayoutDashboard,
  Library,
  Megaphone,
  PartyPopper,
  Receipt,
  Rocket,
  School,
  Ticket,
  UserRoundCheck,
  Wallet,
  Box,
} from 'lucide-react';

// Named imports keep the bundle small (only these icons are shipped).
const ICONS = {
  ArrowLeftRight,
  Award,
  BedDouble,
  BookMarked,
  BookOpen,
  Briefcase,
  Building2,
  Bus,
  CalendarClock,
  ClipboardCheck,
  FileText,
  GraduationCap,
  KeyRound,
  LayoutDashboard,
  Library,
  Megaphone,
  PartyPopper,
  Receipt,
  Rocket,
  School,
  Ticket,
  UserRoundCheck,
  Wallet,
};

export function UnitIcon({ name, size = 18 }) {
  const Icon = ICONS[name] ?? Box;
  return <Icon size={size} />;
}
