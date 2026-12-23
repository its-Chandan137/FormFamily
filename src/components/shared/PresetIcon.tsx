import type { CSSProperties } from 'react';
import {
  Award,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Clock,
  Code2,
  DollarSign,
  Globe,
  GraduationCap,
  Heart,
  Lock,
  Settings,
  ShieldCheck,
  Star,
  Users,
  Zap,
  type LucideIcon,
} from 'lucide-react';

const PRESET_ICON_MAP: Record<string, LucideIcon> = {
  clock: Clock,
  heart: Heart,
  dollar: DollarSign,
  chart: BarChart3,
  graduation: GraduationCap,
  users: Users,
  check: CheckCircle2,
  shield: ShieldCheck,
  code: Code2,
  globe: Globe,
  zap: Zap,
  lock: Lock,
  star: Star,
  briefcase: Briefcase,
  settings: Settings,
  award: Award,
};

export function PresetIcon({
  icon,
  className,
  style,
  strokeWidth = 1.6,
}: {
  icon: string;
  className?: string;
  style?: CSSProperties;
  strokeWidth?: number;
}) {
  const IconComponent = PRESET_ICON_MAP[icon] ?? Award;
  return (
    <IconComponent
      className={className}
      style={style}
      strokeWidth={strokeWidth}
    />
  );
}
