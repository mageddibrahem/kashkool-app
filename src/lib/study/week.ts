import type { LucideIcon } from "lucide-react";
import {
  Atom,
  BookOpen,
  Bus,
  Calculator,
  Coffee,
  Dumbbell,
  FlaskConical,
  Landmark,
  Languages,
  Laptop,
  PenLine,
  Users,
} from "lucide-react";
import type { TaskColor, TaskIcon, WeekDay } from "@/lib/study/types";

export const WEEK_DAYS: { id: WeekDay; short: string; name: string }[] = [
  { id: 0, short: "سبت", name: "السبت" },
  { id: 1, short: "أحد", name: "الأحد" },
  { id: 2, short: "إثنين", name: "الإثنين" },
  { id: 3, short: "ثلاث", name: "الثلاثاء" },
  { id: 4, short: "أربع", name: "الأربعاء" },
  { id: 5, short: "خميس", name: "الخميس" },
  { id: 6, short: "جمع", name: "الجمعة" },
];

export const TASK_COLORS: { id: TaskColor; label: string; chip: string; dot: string }[] = [
  { id: "sage", label: "أخضر", chip: "border-sage bg-sage-soft", dot: "bg-sage" },
  { id: "clay", label: "طين", chip: "border-clay bg-clay-soft", dot: "bg-clay" },
  { id: "slate", label: "رمادي", chip: "border-slate bg-slate-soft", dot: "bg-slate" },
  { id: "dusk", label: "ليل", chip: "border-dusk bg-dusk-soft", dot: "bg-dusk" },
  { id: "honey", label: "ذهبي", chip: "border-honey bg-honey-soft", dot: "bg-honey" },
  { id: "ink", label: "حبر", chip: "border-border-strong bg-bg-subtle", dot: "bg-fg" },
];

export const TASK_ICONS: { id: TaskIcon; label: string; Icon: LucideIcon }[] = [
  { id: "book", label: "كتاب", Icon: BookOpen },
  { id: "lab", label: "معمل", Icon: FlaskConical },
  { id: "calc", label: "حساب", Icon: Calculator },
  { id: "lang", label: "لغة", Icon: Languages },
  { id: "pen", label: "كتابة", Icon: PenLine },
  { id: "laptop", label: "كمبيوتر", Icon: Laptop },
  { id: "atom", label: "علوم", Icon: Atom },
  { id: "law", label: "قانون", Icon: Landmark },
  { id: "people", label: "جماعة", Icon: Users },
  { id: "sport", label: "رياضة", Icon: Dumbbell },
  { id: "bus", label: "مواصلات", Icon: Bus },
  { id: "coffee", label: "راحة", Icon: Coffee },
];

export const MORNING_HOURS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
export const EVENING_HOURS = [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23];

export function hourLabel(hour: number): string {
  const suffix = hour < 12 ? "ص" : "م";
  const face = hour % 12 || 12;
  return `${face} ${suffix}`;
}

export function iconFor(id: TaskIcon): LucideIcon {
  return TASK_ICONS.find((item) => item.id === id)?.Icon ?? BookOpen;
}

export function chipFor(id: TaskColor): string {
  return TASK_COLORS.find((item) => item.id === id)?.chip ?? TASK_COLORS[0].chip;
}

export function taskSpan(task: { duration?: number }): number {
  const span = Number(task.duration ?? 1);
  if (!Number.isFinite(span) || span < 0.5) return 1;
  return Math.min(24, Math.round(span * 2) / 2);
}

export function rangesOverlap(start: number, span: number, otherStart: number, otherSpan: number): boolean {
  return start < otherStart + otherSpan && otherStart < start + span;
}
export function todayIndex(): WeekDay {
  const js = new Date().getDay();
  return ((js + 1) % 7) as WeekDay;
}