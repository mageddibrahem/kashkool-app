import type { TaskIcon, WeekDay } from "@/lib/study/types";

export type Busy = { day: WeekDay; hour: number; duration?: number; title: string };

export type Planned = {
  title: string;
  icon: TaskIcon;
  day: WeekDay;
  hour: number;
  duration: number;
  assumption: string;
};

const DIGITS = "٠١٢٣٤٥٦٧٨٩";
const RANGE =
  /من\s*(\d{1,2})\s*(الصبح|صباحاً|صباحا|صباح|بالليل|الليل|العصر|المساء|مساء|الظهر|ص|م)?\s*(?:لـ|لل|ل|إلى|الى|حتى|-)\s*(\d{1,2})\s*(الصبح|صباحاً|صباحا|صباح|بالليل|الليل|العصر|المساء|مساء|الظهر|ص|م)?/;

type Kind = "sleep" | "study" | "sport" | "task";
type DayPick = WeekDay | "all" | "free" | null;

type Wish = {
  title: string;
  icon: TaskIcon;
  day: DayPick;
  hour: number | null;
  duration: number;
  kind: Kind;
  assumedPeriod: boolean;
};

function digits(text: string): string {
  return text.replace(/[٠-٩]/g, (digit) => String(DIGITS.indexOf(digit)));
}

function overlap(start: number, span: number, other: number, otherSpan: number): boolean {
  return start < other + otherSpan && other < start + span;
}

function iconFor(text: string, kind: Kind): TaskIcon {
  if (kind === "sleep") return "coffee";
  if (kind === "sport" || /رياض/.test(text)) return "sport";
  if (/معمل|كيميا/.test(text)) return "lab";
  if (/ريض|حساب/.test(text)) return "calc";
  if (/فيز|علوم|أحيا|إنزيم/.test(text)) return "atom";
  if (/لغة|إنجل|عرب/.test(text)) return "lang";
  return "book";
}

function kindOf(text: string): Kind {
  if (/نوم|أنام|انام/.test(text)) return "sleep";
  if (/رياض/.test(text)) return "sport";
  if (/مذاكر|مراج|مراجع/.test(text)) return "study";
  return "task";
}

function dayOf(text: string): DayPick {
  if (/أي\s*يوم|يوم\s*فاضي|فاضي/.test(text)) return "free";
  if (/كل\s*(?:ال)?أيام|كل\s*يوم|يومي/.test(text)) return "all";
  if (/سبت/.test(text)) return 0;
  if (/أحد|احد|الأحد|الاحد/.test(text)) return 1;
  if (/اثنين|إثنين|اتنين/.test(text)) return 2;
  if (/ثلاث/.test(text)) return 3;
  if (/أربع|اربع/.test(text)) return 4;
  if (/خميس/.test(text)) return 5;
  if (/جمع/.test(text)) return 6;
  return null;
}

function face(hour: number, period?: string): number {
  const mark = period ?? "";
  if (hour === 12 && /ليل/.test(mark)) return 0;
  if (/صبح|صباح|^ص$/.test(mark)) return hour === 12 ? 0 : hour % 12;
  if (/عصر|مساء|ليل|ظهر|^م$/.test(mark)) return hour === 12 ? 12 : (hour % 12) + 12;
  return hour === 12 ? 12 : hour % 12;
}

function durationOf(text: string): number | null {
  if (/ساعة\s*ونص|ساعة\s*ونصف|ساعه\s*ونص/.test(text)) return 1.5;
  if (/ساعتين|ساعتان/.test(text)) return 2;
  if (/ثلاث\s*ساعات|٣\s*ساعات|3\s*ساعات/.test(text)) return 3;
  const match = text.match(/(\d+)\s*(?:ساعة|ساعات)/);
  if (match) return Math.min(8, Math.max(1, Number(match[1])));
  return null;
}

function titleOf(raw: string, range: string): string {
  const title = raw
    .replace(range, "")
    .replace(/أي\s*يوم\s*فاضي|يوم\s*فاضي|كل\s*يوم|كل\s*الأيام|يومي/g, "")
    .replace(/السبت|الأحد|الاحد|الإثنين|الاثنين|الاتنين|الثلاثاء|الأربعاء|الاربعاء|الأربع|الاربع|الخميس|الجمعة/g, "")
    .replace(/ساعة\s*ونص|ساعة\s*ونصف|ساعتين|ساعتان|\d+\s*ساعات?/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!title || /^(أنام|انام|نوم)$/.test(title)) return /نوم|أنام|انام/.test(raw) ? "نوم" : "حصة";
  return title.slice(0, 42);
}

function parseWish(line: string): Wish | null {
  const raw = digits(line).trim();
  if (!raw) return null;
  const kind = kindOf(raw);
  const match = raw.match(RANGE);
  let hour: number | null = null;
  let duration = durationOf(raw) ?? 1;
  let assumedPeriod = false;
  if (match) {
    let start = face(Number(match[1]), match[2]);
    let end = face(Number(match[3]), match[4]);
    if (!match[2] && !match[4] && start <= 7 && kind !== "sleep") {
      start += start === 12 ? 0 : 12;
      if (end < 12) end += 12;
      assumedPeriod = true;
    } else if (!match[4]) {
      if (start >= 12 && end <= 12 && Number(match[3]) < 12) end = Number(match[3]) === 12 ? 12 : Number(match[3]) + 12;
      else if (end <= start && Number(match[3]) < 12) end = Number(match[3]) + 12;
    }
    let span = end - start;
    if (span <= 0) span += 24;
    duration = Math.min(kind === "sleep" ? 10 : 6, span);
    hour = start;
  } else if (kind === "sleep") {
    hour = 0;
    duration = durationOf(raw) ?? 8;
  }
  const day = dayOf(raw) ?? (kind === "sleep" ? "all" : null);
  return {
    title: titleOf(raw, match?.[0] ?? ""),
    icon: iconFor(raw, kind),
    day,
    hour,
    duration,
    kind,
    assumedPeriod,
  };
}

function spanOf(item: { duration?: number }): number {
  const span = Number(item.duration ?? 1);
  if (!Number.isFinite(span) || span < 0.5) return 1;
  return Math.min(24, Math.round(span * 2) / 2);
}

function fits(day: WeekDay, hour: number, span: number, busy: Busy[]): boolean {
  if (hour < 0 || hour + span > 24) return false;
  return !busy.some((item) => item.day === day && overlap(hour, span, item.hour, spanOf(item)));
}

function prefer(kind: Kind): number {
  if (kind === "sleep") return 0;
  if (kind === "sport") return 17;
  if (kind === "study") return 19;
  return 16;
}

function firstHour(day: WeekDay, span: number, kind: Kind, busy: Busy[]): number | null {
  const start = prefer(kind);
  const order = [start];
  for (let hour = 8; hour + span <= 22; hour += 1) if (hour !== start) order.push(hour);
  return order.find((hour) => fits(day, hour, span, busy)) ?? null;
}

function clock(hour: number): string {
  const whole = Math.floor(hour);
  const suffix = whole < 12 ? "ص" : "م";
  const faceHour = whole % 12 || 12;
  const minutes = Math.round((hour - whole) * 60);
  return minutes ? `${faceHour}:${String(minutes).padStart(2, "0")} ${suffix}` : `${faceHour} ${suffix}`;
}

const DAYS = ["السبت", "الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];

export function planWeek(text: string, existing: Busy[]): { placed: Planned[]; notes: string[] } {
  const wishes = text
    .split(/[\n،,]+/)
    .map(parseWish)
    .filter((item): item is Wish => item !== null);
  const busy: Busy[] = existing.map((item) => ({ ...item }));
  const placed: Planned[] = [];
  const notes: string[] = [];
  let cursor = 0;

  function put(wish: Wish, day: WeekDay, hour: number, assumption: string) {
    const duration = wish.duration;
    busy.push({ day, hour, duration, title: wish.title });
    placed.push({ title: wish.title, icon: wish.icon, day, hour, duration, assumption });
    notes.push(`${wish.title}: ${DAYS[day]} من ${clock(hour)} لـ ${clock(hour + duration)}${assumption ? ` — ${assumption}` : ""}`);
  }

  for (const wish of wishes) {
    const days: WeekDay[] =
      wish.day === "all" ? [0, 1, 2, 3, 4, 5, 6] : typeof wish.day === "number" ? [wish.day] : [];
    if (wish.hour != null && days.length) {
      const assumption = wish.assumedPeriod ? "افترضت العصر مش الصبح" : "";
      for (const day of days) {
        if (fits(day, wish.hour, wish.duration, busy)) put(wish, day, wish.hour, assumption);
        else notes.push(`${wish.title}: ${DAYS[day]} متعارض، متتحطش.`);
      }
      continue;
    }
    if (wish.hour != null && wish.day === "free") {
      const day = ([0, 1, 2, 3, 4, 5, 6] as WeekDay[]).find((item) => fits(item, wish.hour as number, wish.duration, busy));
      if (day == null) notes.push(`${wish.title}: مفيش يوم فاضي في الوقت ده.`);
      else put(wish, day, wish.hour, "أول يوم فاضي");
      continue;
    }
    const targets: WeekDay[] =
      typeof wish.day === "number"
        ? [wish.day]
        : wish.day === "all"
          ? [0, 1, 2, 3, 4, 5, 6]
          : ([0, 1, 2, 3, 4, 5, 6] as WeekDay[]).slice(cursor).concat(([0, 1, 2, 3, 4, 5, 6] as WeekDay[]).slice(0, cursor));
    let parked = false;
    for (const day of targets) {
      const hour = firstHour(day, wish.duration, wish.kind, busy);
      if (hour == null) continue;
      const why =
        wish.kind === "study"
          ? "المذاكرة بالليل"
          : wish.kind === "sport"
            ? "الرياضة العصر"
            : wish.kind === "sleep"
              ? "النوم بالليل"
              : wish.day == null
                ? "وزعتها على يوم فاضي"
                : "بعد الظهر";
      put(wish, day, hour, why);
      if (wish.day == null || wish.day === "free") cursor = (day + 1) % 7;
      parked = true;
      if (wish.day !== "all") break;
    }
    if (!parked) notes.push(`${wish.title}: الأسبوع مليان، مفيش مكان.`);
  }

  return { placed, notes };
}
