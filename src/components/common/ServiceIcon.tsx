import {
  CalendarHeart,
  Coffee,
  GraduationCap,
  Library,
  Sparkles,
} from 'lucide-react';
import type { ServiceCategory } from '../../types';

interface ServiceIconProps {
  icon: ServiceCategory['icon'];
  size?: number;
}

const iconMap = {
  'graduation-cap': GraduationCap,
  library: Library,
  coffee: Coffee,
  'calendar-heart': CalendarHeart,
  sparkles: Sparkles,
};

export function ServiceIcon({ icon, size = 22 }: ServiceIconProps) {
  const Icon = iconMap[icon];
  return <Icon size={size} strokeWidth={1.9} aria-hidden="true" />;
}
