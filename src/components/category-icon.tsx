import {
  Binary,
  Briefcase,
  Cake,
  Calculator,
  CalendarDays,
  ChartColumn,
  FlaskConical,
  GraduationCap,
  HardHat,
  HeartPulse,
  IndianRupee,
  Percent,
  Route,
  Ruler,
  Shapes,
  Sparkles,
  type LucideProps,
} from "lucide-react";

const icons = {
  Binary,
  Briefcase,
  Cake,
  Calculator,
  CalendarDays,
  ChartColumn,
  FlaskConical,
  GraduationCap,
  HardHat,
  HeartPulse,
  IndianRupee,
  Percent,
  Route,
  Ruler,
  Shapes,
  Sparkles,
};

export function CategoryIcon({
  name,
  ...props
}: { name: string } & LucideProps) {
  const Icon = icons[name as keyof typeof icons] ?? Calculator;
  return <Icon aria-hidden="true" {...props} />;
}
