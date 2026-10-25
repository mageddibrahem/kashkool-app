import { useEffect, useState } from "react";
import { CalendarDays, Folder, Layers, NotebookPen } from "lucide-react";
import { useStudy } from "@/lib/study/store";
import type { StudyTask } from "@/lib/study/types";
import { hourLabel, taskSpan, todayIndex, WEEK_DAYS } from "@/lib/study/week";

export function Mark({ className = "size-16" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect x="14" y="8" width="36" height="48" rx="2" fill="#fffdf8" stroke="currentColor" strokeWidth="1.4" />
      <path d="M22 20h22M22 28h22M22 36h22M22 44h14" stroke="#c5d4ea" strokeWidth="1" />
      <path d="M22 24h16" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function activeTask(tasks: StudyTask[]): StudyTask | null {
  const today = todayIndex();
  const now = new Date();
  const current = now.getHours() + now.getMinutes() / 60;
  return tasks.find((task) => task.day === today && !task.done && task.hour <= current && current < task.hour + taskSpan(task)) ?? null;
}

export function SessionClock({ task }: { task: StudyTask | null }) {
  const enabled = useStudy((s) => s.settings.sessionTimer);
  const updateTask = useStudy((s) => s.updateTask);
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    if (!enabled || !task || task.done) {
      setLeft(null);
      return;
    }
    function tick() {
      if (!task || task.day !== todayIndex()) {
        setLeft(null);
        return;
      }
      const now = new Date();
      const current = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
      const start = task.hour * 3600;
      const end = start + taskSpan(task) * 3600;
      if (current < start || current >= end) {
        setLeft(null);
        return;
      }
      const remain = Math.max(0, Math.ceil(end - current));
      setLeft(remain);
      if (remain <= 1) updateTask(task.id, { done: true });
    }
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [enabled, task, updateTask]);

  if (left == null) return null;
  const minutes = Math.floor(left / 60);
  const seconds = left % 60;
  return (
    <p className="text-sm text-fg">
      باقي {minutes}:{String(seconds).padStart(2, "0")}، وبعدين الحصة تتعلم خلّصت
    </p>
  );
}

function nextTwo(tasks: StudyTask[]): StudyTask[] {
  if (!tasks.length) return [];
  const today = todayIndex();
  const now = new Date();
  const current = now.getHours() + now.getMinutes() / 60;
  const rank = (list: StudyTask[]) =>
    list
      .map((task) => {
        const day = Number(task.day);
        const hour = Number(task.hour);
        let distance = day - today;
        if (distance < 0 || (distance === 0 && hour + taskSpan(task) <= current)) distance += 7;
        return { task, distance, hour };
      })
      .sort((a, b) => a.distance - b.distance || a.hour - b.hour);
  const open = tasks.filter((task) => !task.done);
  return rank(open.length ? open : tasks)
    .slice(0, 2)
    .map((item) => item.task);
}

export function TodayPane({
  onGo,
  onCourse,
  onResume,
}: {
  onGo: (section: "week" | "files" | "cards" | "notes") => void;
  onCourse: (courseId: string) => void;
  onResume: () => void;
}) {
  const tasks = useStudy((s) => s.tasks);
  const notes = useStudy((s) => s.notes);
  const cards = useStudy((s) => s.cards);
  const courses = useStudy((s) => s.courses);
  const settings = useStudy((s) => s.settings);
  const today = todayIndex();
  const upcoming = nextTwo(tasks);
  const classNames = [...new Set(tasks.map((task) => task.title.trim()).filter(Boolean))];
  const focusTitle = upcoming[0]?.title.trim() || classNames[0] || "";
  const matched = courses.find((course) => focusTitle && (course.name.includes(focusTitle) || focusTitle.includes(course.name)));
  const courseLabel = matched?.name || focusTitle;
  const openLeft = tasks.filter((task) => !task.done && !upcoming.some((item) => item.id === task.id)).slice(0, 3);
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const studied = notes.filter((note) => note.updatedAt >= weekAgo).map((note) => note.title || "نوت");
  const done = tasks.filter((task) => task.done).length;
  const hard = cards.filter((card) => card.ease === "hard").length;
  const hardCards = cards.filter((card) => card.ease === "hard").slice(0, 4);
  const live = activeTask(tasks);

  return (
    <div className="reading w-full px-4 pb-8 md:px-6">
      <div className="grid w-full gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-sm">
            {WEEK_DAYS[today].name}
            {live ? ` · دلوقتي ${live.title}` : ""}
          </p>
          <SessionClock task={live} />
          {settings.resumePdf && settings.lastPdf ? (
            <button type="button" className="h-11 rounded-md border border-border bg-[var(--color-sheet)] px-4 text-sm font-medium" onClick={onResume}>
              كمّل {settings.lastPdf.name} · صفحة {settings.lastPdf.page}
            </button>
          ) : null}
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <button type="button" className="relative flex min-h-72 flex-col rounded-md border border-border bg-[var(--color-sheet)] p-6 text-start" onClick={() => onGo("week")}>
            <CalendarDays className="size-6" aria-hidden="true" />
            <h2 className="ink-title mt-4 text-2xl font-medium">أقرب حصتين</h2>
            {upcoming.length === 0 ? <p className="mt-4 text-sm">مفيش حصص جاية.</p> : null}
            <ul className="mt-4 flex flex-col gap-3">
              {upcoming.map((task) => (
                <li key={task.id} className="text-base">
                  <span className="ink-sub font-medium">{task.title}</span>
                  <span>
                    {" "}
                    · {WEEK_DAYS[task.day].name} · {hourLabel(task.hour)}
                  </span>
                </li>
              ))}
            </ul>
            {openLeft.length ? <p className="mt-auto pt-4 text-sm">لسه مخلصتهاش: {openLeft.map((task) => task.title).join("، ")}</p> : null}
          </button>
          <button
            type="button"
            className="relative flex min-h-72 flex-col rounded-md border border-border bg-[var(--color-sheet)] p-6 text-start"
            onClick={() => (matched ? onCourse(matched.id) : tasks.length ? onGo("week") : onGo("files"))}
          >
            <svg viewBox="0 0 24 24" className="absolute top-3 start-3 size-5" aria-hidden="true">
              <path d="M8 11V7.5a4 4 0 0 1 8 0V16a3 3 0 0 1-6 0V9" fill="none" stroke="currentColor" strokeWidth="1.2" />
            </svg>
            <Folder className="size-6" aria-hidden="true" />
            <h2 className="ink-title mt-4 text-2xl font-medium">الكورس</h2>
            {courseLabel ? (
              <p className="mt-4 text-base">
                <span className="ink-sub font-medium">{courseLabel}</span>
                <span className="mt-2 block text-sm">
                  {classNames.length ? classNames.slice(0, 4).join("، ") : "من حصص الجدول."}
                </span>
              </p>
            ) : (
              <p className="mt-4 text-sm">لسه مفيش حصص.</p>
            )}
          </button>
          <button type="button" className="relative flex min-h-72 flex-col rounded-md border border-border bg-[var(--color-sheet)] p-6 text-start" onClick={() => onGo("cards")}>
            <Layers className="size-6" aria-hidden="true" />
            <h2 className="ink-title mt-4 text-2xl font-medium">البطاقات</h2>
            <p className="mt-4 text-sm">{hard ? `${hard} بطاقة لسه صعبة.` : "مفيش بطاقة صعبة."}</p>
            <ul className="mt-3 flex flex-col gap-2">
              {hardCards.map((card) => (
                <li key={card.id} className="text-sm">{card.front}</li>
              ))}
            </ul>
          </button>
          <button type="button" className="relative flex min-h-72 flex-col rounded-md border border-border bg-[var(--color-sheet)] p-6 text-start" onClick={() => onGo("notes")}>
            <span className="absolute inset-y-4 start-3 w-px bg-[var(--color-margin)]" />
            <NotebookPen className="size-6" aria-hidden="true" />
            <h2 className="ink-title mt-4 text-2xl font-medium">الملخص</h2>
            <p className="mt-4 text-sm">
              {studied.length ? `اتذاكر: ${studied.slice(0, 4).join("، ")}.` : "مفيش نوت جديد الأسبوع ده."} خلّصت {done} حصة.
            </p>
          </button>
        </div>
      </div>
    </div>
  );
}