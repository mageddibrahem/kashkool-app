import type { SpokenPlan } from "@/lib/study/ask";
import type { StudyTask, TaskColor, TaskIcon, WeekDay } from "@/lib/study/types";
import { rangesOverlap, taskSpan } from "@/lib/study/week";

export type TalkAdd = Omit<StudyTask, "id">;
export type TalkMove = { id: string; day: WeekDay; hour: number };

export type TalkResult = {
  adds: TalkAdd[];
  moves: TalkMove[];
  removes?: string[];
  sentence: string;
  assumptions: string[];
};

const DIGITS = "٠١٢٣٤٥٦٧٨٩";
const COLORS: TaskColor[] = ["sage", "clay", "slate", "honey", "dusk"];

type Slot = { id: string; day: WeekDay; hour: number; duration: number; title: string };

function digits(text: string): string {
  return text.replace(/[٠-٩]/g, (digit) => String(DIGITS.indexOf(digit)));
}

function nextDay(day: WeekDay): WeekDay {
  return ((day + 1) % 7) as WeekDay;
}

function iconOf(title: string): TaskIcon {
  if (/نوم/.test(title)) return "coffee";
  if (/رياض/.test(title)) return "sport";
  if (/كيم/.test(title)) return "lab";
  if (/فيز|أحيا|احيا/.test(title)) return "atom";
  if (/ريض/.test(title)) return "calc";
  return "book";
}

function slotsFrom(tasks: StudyTask[], moves: TalkMove[]): Slot[] {
  return tasks.map((task) => {
    const move = moves.find((item) => item.id === task.id);
    return {
      id: task.id,
      day: move?.day ?? task.day,
      hour: move?.hour ?? task.hour,
      duration: taskSpan(task),
      title: task.title,
    };
  });
}

function hits(day: WeekDay, hour: number, duration: number, busy: Slot[], ignore?: string): boolean {
  return busy.some((item) => item.id !== ignore && item.day === day && rangesOverlap(hour, duration, item.hour, item.duration));
}

function freeHour(day: WeekDay, duration: number, from: number, busy: Slot[], ignore?: string): number | null {
  const start = Math.max(0, Math.floor(from));
  for (let hour = start; hour + duration <= 24; hour += 1) {
    if (!hits(day, hour, duration, busy, ignore)) return hour;
  }
  return null;
}

function pushAdd(adds: TalkAdd[], busy: Slot[], task: TalkAdd) {
  adds.push(task);
  busy.push({ id: `new-${busy.length}`, day: task.day, hour: task.hour, duration: taskSpan(task), title: task.title });
}

export function todayPlan(tasks: StudyTask[], day: WeekDay, nowHour: number): string {
  const items = tasks.filter((task) => task.day === day).sort((a, b) => a.hour - b.hour);
  const current = items.find((task) => !/نوم/.test(task.title) && task.hour <= nowHour && nowHour < task.hour + taskSpan(task));
  const later = items.filter((task) => task.hour > nowHour && !/نوم/.test(task.title));
  const sleep = items.find((task) => /نوم/.test(task.title) && task.hour + taskSpan(task) > nowHour);
  const parts: string[] = [];
  if (current) parts.push(`دلوقتي ${current.title}`);
  else if (later[0]) parts.push(`دلوقتي فاضي، بعدين ${later[0].title}`);
  if (current && later[0]) parts.push(`بعدين ${later[0].title}`);
  if (sleep) parts.push("وبعدين نام");
  return parts.join("، ") || "لسه مفيش خطة النهاردة.";
}

export function talkSchedule(text: string, tasks: StudyTask[], now = new Date()): TalkResult {
  const raw = digits(text).replace(/\s+/g, " ").trim();
  const today = todayIndexFrom(now);
  const assumptions: string[] = [];
  const adds: TalkAdd[] = [];
  const moves: TalkMove[] = [];
  const busy = slotsFrom(tasks, moves);
  let color = 0;

  const postpone = raw.match(/(?:أجّ?ل|اجل|أخر|اخر)\s+(?:ال)?(\S+?)(?:\s|$)(?:ل\s*)?(?:بكرة|بكره|الغد|غد)/);
  const extra = raw.match(/(?:زوّ?د|زود|ضيف|أضف|اضف)\s+(.+?)\s+(?:الساعة|الساعه|ساعة)\s*(\d{1,2})/);
  const counted = [...raw.matchAll(/(\d+)\s*(كيمياء|كيميا|فيزياء|أحياء|احياء|رياضيات|رياضة)(\s*باب\s*[^\s،,.]*)?/g)];
  const bare = counted.length
    ? []
    : ["كيمياء", "فيزياء", "أحياء", "احياء", "رياضيات", "رياضة"].filter((name) => raw.includes(name) && !(name === "احياء" && raw.includes("أحياء")));
  const planning = counted.length > 0 || bare.length > 0 || /نوم|هنام|أنام|انام|أظبط نوم|اظبط نوم/.test(raw);

  if ((postpone || extra) && !planning) {
    if (postpone) {
      const stem = postpone[1].replace(/^ال/, "");
      const found = tasks.filter((task) => task.title.includes(stem) || stem.includes(task.title.replace(/^ال/, "")));
      if (!found.length) {
        return { adds, moves, assumptions, sentence: `مش لاقي ${stem} في الجدول.` };
      }
      for (const task of found) {
        const day = nextDay(task.day);
        const duration = taskSpan(task);
        const hour = freeHour(day, duration, task.hour, busy, task.id) ?? freeHour(day, duration, 8, busy, task.id);
        if (hour == null) {
          assumptions.push(`${task.title}: بكرة مليان`);
          continue;
        }
        moves.push({ id: task.id, day, hour });
        const slot = busy.find((item) => item.id === task.id);
        if (slot) {
          slot.day = day;
          slot.hour = hour;
        }
      }
    }
    if (extra) {
      let hour = Number(extra[2]);
      const title = extra[1].replace(/^ال/, "").trim();
      if (!/صبح|صباح|مساء|عصر|ليل|\sص\s|\sم\s/.test(raw) && hour > 0 && hour < 8) {
        assumptions.push(`افترضت ${hour} العصر`);
        hour += 12;
      }
      if (hour === 12 && /ليل/.test(raw)) hour = 0;
      hour = Math.min(23, Math.max(0, hour));
      const duration = 1;
      const day = today;
      const spot = hits(day, hour, duration, busy) ? freeHour(day, duration, hour, busy) : hour;
      if (spot == null) assumptions.push(`${title}: النهاردة مليانة`);
      else {
        if (spot !== hour) assumptions.push(`${title}: اتزحزحت عشان مفيش تعارض`);
        pushAdd(adds, busy, {
          day,
          hour: spot,
          duration,
          title,
          detail: assumptions.at(-1) ?? "",
          color: /رياض/.test(title) ? "honey" : COLORS[color++ % COLORS.length],
          icon: iconOf(title),
          done: false,
        });
      }
    }
    const sentence = [
      postpone ? `أجلت ${postpone[1].replace(/^ال/, "")} لبكرة` : "",
      extra ? `زودت ${extra[1].trim()}` : "",
    ]
      .filter(Boolean)
      .join("، ");
    return { adds, moves, assumptions, sentence: sentence || "اتعدل الجدول." };
  }

  if (!planning) {
    return { adds, moves, assumptions, sentence: "مقدرتش أحط بلوكات من الكلام ده. كمّل وقول المواد أو عدّل بلوك موجود." };
  }

  const subjects = counted.length
    ? counted.map((match) => ({
        title: `${match[2]}${match[3] ?? ""}`.replace(/\s+/g, " ").trim(),
        duration: Math.min(8, Math.max(1, Number(match[1]))),
      }))
    : bare.map((name) => ({ title: name === "كيمياء" ? "كيميا" : name === "احياء" ? "أحياء" : name, duration: 2 }));
  if (!counted.length && subjects.length) assumptions.push("افترضت ساعتين لكل مادة");
  const wakeMatch = raw.match(/(?:لـ|ل|حتى)\s*(\d{1,2})\s*(?:الصبح|صباح)/);
  const wake = wakeMatch ? Math.min(11, Math.max(5, Number(wakeMatch[1]))) : 8;
  if (!wakeMatch && /نوم|هنام|أنام|انام|أظبط نوم|اظبط نوم/.test(raw)) assumptions.push("افترضت النوم لحد 8 الصبح");

  const bedMatch = raw.match(/(?:هنام|أنام|انام)(?:\s+الساعة|\s+ساعة)?\s*(\d{1,2})/);
  let bed = 0;
  if (bedMatch) {
    const face = Number(bedMatch[1]);
    bed = face === 12 || face === 0 ? 0 : face >= 8 ? face : face + 12;
    if (face === 12) bed = 0;
  } else if (/(?:هنام|أنام|انام|أظبط نوم|اظبط نوم|النوم)/.test(raw)) {
    bed = 0;
    assumptions.push("افترضت النوم من 12 بالليل");
  }

  const nowHour = now.getHours();
  const sleepDay: WeekDay = bed === 0 && nowHour >= wake ? nextDay(today) : today;
  const studyDay = sleepDay;
  const open = subjects[0];

  if (open && nowHour >= wake && nowHour < 23) {
    const duration = Math.min(2, open.duration, 24 - nowHour);
    const spot = freeHour(today, duration, nowHour, busy);
    if (spot != null) {
      assumptions.push("بلوك دلوقتي ساعتين للمادة المفتوحة");
      pushAdd(adds, busy, {
        day: today,
        hour: spot,
        duration,
        title: open.title,
        detail: "دلوقتي",
        color: "honey",
        icon: iconOf(open.title),
        done: false,
      });
    }
  }

  if (/نوم|هنام|أنام|انام/.test(raw)) {
    const duration = bed === 0 ? wake : Math.min(10, (wake + 24 - bed) % 24 || wake);
    const hour = bed === 0 ? 0 : bed;
    const day = bed === 0 ? sleepDay : today;
    const span = bed === 0 ? wake : Math.min(duration, 24 - hour);
    if (!hits(day, hour, span, busy)) {
      pushAdd(adds, busy, {
        day,
        hour,
        duration: span,
        title: "نوم",
        detail: `لحد ${wake} الصبح`,
        color: "dusk",
        icon: "coffee",
        done: false,
      });
    }
    if (bed !== 0 && hour + span < 24 && wake > 0) {
      const morning = wake;
      if (!hits(sleepDay, 0, morning, busy)) {
        pushAdd(adds, busy, {
          day: nextDay(today),
          hour: 0,
          duration: morning,
          title: "نوم",
          detail: "تكملة النوم",
          color: "dusk",
          icon: "coffee",
          done: false,
        });
      }
    }
  }

  let cursor = wake;
  let day = studyDay;
  for (const subject of subjects) {
    let left = subject.duration;
    let hops = 0;
    while (left > 0 && hops < 8) {
      if (cursor >= 22) {
        day = nextDay(day);
        cursor = wake;
        hops += 1;
        assumptions.push(`${subject.title}: كملت في اليوم اللي بعده`);
      }
      const duration = Math.min(left, 22 - cursor);
      if (duration <= 0) {
        day = nextDay(day);
        cursor = wake;
        hops += 1;
        continue;
      }
      const spot = freeHour(day, duration, cursor, busy);
      if (spot == null) {
        day = nextDay(day);
        cursor = wake;
        hops += 1;
        assumptions.push(`${subject.title}: اليوم مليان، نقلتها لليوم اللي بعده`);
        continue;
      }
      if (spot !== cursor) assumptions.push(`${subject.title}: اتزحزحت عشان مفيش تعارض`);
      pushAdd(adds, busy, {
        day,
        hour: spot,
        duration,
        title: subject.title,
        detail: "بعد الصحيان",
        color: COLORS[color++ % COLORS.length],
        icon: iconOf(subject.title),
        done: false,
      });
      left -= duration;
      cursor = spot + duration;
    }
  }

  const names = subjects.map((subject) => subject.title).join(" و");
  const sentence = open
    ? `دلوقتي ${open.title}، بعدين نام، وبعد الصحيان ${names}.`
    : "حطيت بلوك النوم.";
  return { adds, moves, assumptions, sentence };
}

function todayIndexFrom(now: Date): WeekDay {
  return ((now.getDay() + 1) % 7) as WeekDay;
}

const ICONS = new Set(["book", "lab", "calc", "lang", "pen", "laptop", "sport", "bus", "coffee", "people", "atom", "law"]);

export function applySpokenPlan(plan: SpokenPlan, tasks: StudyTask[]): TalkResult {
  const assumptions = [...plan.assumptions];
  const adds: TalkAdd[] = [];
  const moves: TalkMove[] = [];
  const removes: string[] = [];
  const busy = slotsFrom(tasks, moves);
  let color = 0;

  for (const name of plan.removes) {
    const stem = name.replace(/^ال/, "");
    for (const task of tasks) {
      if (task.title.includes(stem) || stem.includes(task.title)) removes.push(task.id);
    }
  }

  for (const move of plan.moves) {
    const stem = move.match.replace(/^ال/, "");
    const found = tasks.filter((task) => !removes.includes(task.id) && (task.title.includes(stem) || stem.includes(task.title)));
    for (const task of found) {
      const duration = taskSpan(task);
      const day = move.day as WeekDay;
      const spot = hits(day, move.hour, duration, busy, task.id) ? freeHour(day, duration, move.hour, busy, task.id) : move.hour;
      if (spot == null) {
        assumptions.push(`${task.title}: اليوم ده مليان`);
        continue;
      }
      if (spot !== move.hour) assumptions.push(`${task.title}: اتزحزحت عشان مفيش تعارض`);
      moves.push({ id: task.id, day, hour: spot });
      const slot = busy.find((item) => item.id === task.id);
      if (slot) {
        slot.day = day;
        slot.hour = spot;
      }
    }
  }

  for (const add of plan.adds) {
    const title = add.title.trim();
    if (!title) continue;
    if (tasks.some((task) => task.title === title && task.day === add.day && task.hour === add.hour)) continue;
    const duration = Math.min(8, Math.max(1, add.duration));
    const day = add.day as WeekDay;
    const spot = hits(day, add.hour, duration, busy) ? freeHour(day, duration, add.hour, busy) : add.hour;
    if (spot == null) {
      assumptions.push(`${title}: مفيش مكان من غير تعارض`);
      continue;
    }
    if (spot !== add.hour) assumptions.push(`${title}: اتزحزحت عشان مفيش تعارض`);
    const icon = (ICONS.has(add.icon) ? add.icon : iconOf(title)) as TaskIcon;
    pushAdd(adds, busy, {
      day,
      hour: spot,
      duration,
      title,
      detail: add.detail,
      color: /نوم/.test(title) ? "dusk" : add.detail === "دلوقتي" ? "honey" : COLORS[color++ % COLORS.length],
      icon,
      done: false,
    });
  }

  return {
    adds,
    moves,
    removes,
    assumptions,
    sentence: plan.sentence,
  };
}
