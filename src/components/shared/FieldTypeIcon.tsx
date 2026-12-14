import {
  Type,
  Mail,
  Phone,
  Hash,
  Calendar,
  AlignLeft,
  ChevronDownCircle,
  CircleDot,
  CheckSquare,
  Upload,
  BadgeDollarSign,
  Link2,
  ListChecks,
  EyeOff,
  LayoutTemplate,
  Sparkles,
  Navigation,
  Megaphone,
  Columns2,
  Quote,
  Award,
  BarChart3,
  Images,
  ListCollapse,
  ClipboardList,
  HeartHandshake,
  PanelBottom,
  Image as ImageIcon,
  Heading1,
  Minus,
  SeparatorHorizontal,
  type LucideIcon,
} from 'lucide-react';
import type { FieldType } from '@/types';
import { cn } from '@/lib/utils';

const map: Record<string, LucideIcon> = {
  text: Type,
  email: Mail,
  phone: Phone,
  number: Hash,
  date: Calendar,
  textarea: AlignLeft,
  select: ChevronDownCircle,
  radio: CircleDot,
  checkbox: CheckSquare,
  checkbox_group: CheckSquare,
  toggle: CheckSquare,
  rating: CircleDot,
  slider: CircleDot,
  likert: CircleDot,
  time: Type,
  datetime: Type,
  daterange: Type,
  multiselect: ListChecks,
  file: Upload,
  file_multiple: Upload,
  signature: Type,
  address_group: ListChecks,
  name_group: Type,
  repeater: ListChecks,
  hidden: EyeOff,
  currency: BadgeDollarSign,
  url: Link2,
  page_header: LayoutTemplate,
  hero_banner: Sparkles,
  sticky_nav: Navigation,
  banner_cta: Megaphone,
  split_feature: Columns2,
  testimonial: Quote,
  icon_pillars: Award,
  stats_grid: BarChart3,
  logo_strip: Images,
  content_columns: Columns2,
  accordion: ListCollapse,
  form_section: ClipboardList,
  trust_donate: HeartHandshake,
  site_footer: PanelBottom,
  logo: ImageIcon,
  heading: Heading1,
  richtext: AlignLeft,
  divider: Minus,
  section: SeparatorHorizontal,
};

export function FieldTypeIcon({
  type,
  className,
}: {
  type: FieldType | string;
  className?: string;
}) {
  const Icon = map[type] ?? Type;
  return (
    <Icon
      className={cn('text-muted-foreground size-4', className)}
      aria-hidden
    />
  );
}
