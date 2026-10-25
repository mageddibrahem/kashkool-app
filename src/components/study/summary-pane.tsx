import { FileText } from "lucide-react";
import { useStudy } from "@/lib/study/store";
import { WEEK_DAYS, hourLabel } from "@/lib/study/week";

export function SummaryPane() {
  const notes = useStudy((s) => s.notes);
  const tasks = useStudy((s) => s.tasks);
  const cards = useStudy((s) => s.cards);
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const studied = [
    ...notes.filter((note) => note.updatedAt >= weekAgo).map((note) => note.title || "نوت"),
    ...tasks.filter((task) => task.done).map((task) => task.title),
  ];
  const postponed = tasks.filter((task) => !task.done);
  const hard = cards.filter((card) => card.ease === "hard");

  return (
    <div className="reading h-full min-h-0 w-full flex-1 overflow-y-auto bg-bg px-4 py-5 md:px-6">
      <header>
        <p className="flex items-center gap-2 text-sm">
          <FileText className="size-4" aria-hidden="true" />
          ورقة الأسبوع
        </p>
        <h1 className="ink-title mt-1 text-3xl font-semibold">ملخص الأسبوع</h1>
        <p className="mt-1 text-sm">اللي اتذاكر، واللي اتأجل، والبطاقات الصعبة. الجدول نفسه للبلوكات بس.</p>
      </header>
      <div className="mt-5 grid w-full gap-4 md:grid-cols-3">
        <section className="flex min-h-72 flex-col rounded-md border border-border bg-[var(--color-sheet)] p-6">
          <h2 className="ink-title text-2xl font-medium">اتذاكر</h2>
          {studied.length === 0 ? <p className="mt-4 text-sm">لسه مفيش حاجة متسجلة الأسبوع ده.</p> : null}
          <ul className="mt-4 flex flex-col gap-2">
            {studied.slice(0, 12).map((title, index) => (
              <li key={`${title}-${index}`} className="text-sm">{title}</li>
            ))}
          </ul>
        </section>
        <section className="flex min-h-72 flex-col rounded-md border border-border bg-[var(--color-sheet)] p-6">
          <h2 className="ink-title text-2xl font-medium">اتأجل</h2>
          {postponed.length === 0 ? <p className="mt-4 text-sm">مفيش حاجة متأجلة في الجدول.</p> : null}
          <ul className="mt-4 flex flex-col gap-2">
            {postponed.slice(0, 12).map((task) => (
              <li key={task.id} className="text-sm">
                <span className="ink-sub">{task.title}</span>
                <span> · {WEEK_DAYS[task.day].name} · {hourLabel(task.hour)}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="relative flex min-h-72 flex-col rounded-md border border-border bg-[var(--color-sheet)] p-6">
          <span className="absolute inset-y-4 start-3 w-px bg-[var(--color-margin)]" />
          <h2 className="ink-title text-2xl font-medium">بطاقات صعبة</h2>
          {hard.length === 0 ? <p className="mt-4 text-sm">مفيش بطاقة متعلمة صعبة.</p> : null}
          <ul className="mt-4 flex flex-col gap-3">
            {hard.slice(0, 8).map((card) => (
              <li key={card.id} className="text-sm">
                <span className="ink-sub font-medium">{card.front}</span>
                <span className="mt-1 block">{card.back}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
