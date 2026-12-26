import {
  Brain,
  Crosshair,
  Eye,
  Flame,
  GraduationCap,
  HeartPulse,
  LucideIcon,
  Plane,
  Radio,
  Shield,
  Users,
} from "lucide-react";

/** Icons an admin can choose from. Keys are stored in the database. */
const ICONS: Record<string, LucideIcon> = {
  Shield,
  Eye,
  Plane,
  CrosshairIcon: Crosshair,
  Brain,
  HeartPulse,
  Flame,
  Radio,
  Users,
  GraduationCap,
};

export const ICON_NAMES = Object.keys(ICONS);

export function CategoryIcon({ name, size }: { name: string; size: number }) {
  const Icon = ICONS[name] ?? Shield;
  return <Icon size={size} />;
}
