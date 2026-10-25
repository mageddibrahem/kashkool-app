import { useEffect, useMemo, useState } from "react";
import { ConfirmDelete } from "@/components/study/confirm-delete";
import { askStudy } from "@/lib/study/ask";
import { useStudy } from "@/lib/study/store";
import type { CardEase } from "@/lib/study/types";

export function CardsPane({ focusId }: { focusId?: string | null }) {
  const cards = useStudy((s) => s.cards);
  const notes = useStudy((s) => s.notes);
  const courses = useStudy((s) => s.courses);
  const openPage = useStudy((s) => s.openPage);
  const addCards = useStudy((s) => s.addCards);
  const setCardEase = useStudy((s) => s.setCardEase);
  const deleteCard = useStudy((s) => s.deleteCard);
  const [filter, setFilter] = useState<CardEase | "all">("all");
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [picking, setPicking] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [targetCourse, setTargetCourse] = useState("");

  const deck = useMemo(() => {
    const list = cards.filter((card) => !card.courseId && (filter === "all" || card.ease === filter));
    return [...list].sort((a, b) => {
      const rank = { hard: 0, new: 1, easy: 2 };
      return rank[a.ease] - rank[b.ease];
    });
  }, [cards, filter]);

  const safeIndex = deck.length === 0 ? 0 : index % deck.length;
  const card = deck[safeIndex];

  useEffect(() => {
    if (!focusId) return;
    const ordered = [...cards].sort((a, b) => {
      const rank = { hard: 0, new: 1, easy: 2 };
      return rank[a.ease] - rank[b.ease];
    });
    const found = ordered.findIndex((item) => item.id === focusId);
    if (found >= 0) {
      setFilter("all");
      setIndex(found);
      setFlipped(false);
    }
  }, [focusId, cards]);

  useEffect(() => {
    if (openPage?.courseId) setTargetCourse(openPage.courseId);
  }, [openPage?.courseId]);

  function mark(ease: CardEase) {
    if (!card) return;
    setCardEase(card.id, ease);
    setFlipped(false);
    setIndex((value) => value + 1);
  }

  async function makeFrom(text: string, shots: string[] = []) {
    if (busy) return;
    setBusy(true);
    setError("");
    setStatus("");
    try {
      const result = await askStudy({ data: { mode: "cards", messages: [{ role: "user", text }], images: shots } });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      if (!result.cards?.length) {
        setError("مطلعش بطاقات من المحتوى ده.");
        return;
      }
      addCards(result.cards, targetCourse || undefined);
      const place = courses.find((course) => course.id === targetCourse)?.name;
      setStatus(place ? `اتعملت ${result.cards.length} بطاقة في ${place}.` : `اتعملت ${result.cards.length} بطاقة عامة.`);
      setPicking(false);
      setFilter("all");
      setIndex(0);
      setFlipped(false);
    } catch {
      setError("البطاقات وقفت. جرّب تاني.");
    } finally {
      setBusy(false);
    }
  }

  function fromNotes() {
    const chosen = notes.filter((note) => picked.includes(note.id));
    if (!chosen.length) {
      setError("اختار نوت واحدة على الأقل.");
      return;
    }
    const text = chosen.map((note) => `${note.title}\n${note.body}`).join("\n\n").slice(0, 7000);
    void makeFrom(`اعمل بطاقات سؤال وجواب من النوتس دي:\n${text}`);
  }

  return (
    <div className="reading flex min-h-0 min-w-0 flex-1 flex-col">
      <header className="safe-top border-b border-border px-4 py-4">
        <p className="text-sm">بطاقات</p>
        <h1 className="ink-title text-2xl font-semibold">مراجعة بالتقليب</h1>
        <div className="mt-3 flex flex-wrap gap-2">
          {(
            [
              ["all", "الكل"],
              ["new", "جديدة"],
              ["hard", "صعبة"],
              ["easy", "سهلة"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={"h-10 rounded-xl px-3 text-sm " + (filter === id ? "ink-title font-semibold underline decoration-1 underline-offset-4" : "")}
              onClick={() => {
                setFilter(id);
                setIndex(0);
                setFlipped(false);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </header>
      <div className="grid min-h-0 flex-1 gap-6 overflow-y-auto px-4 py-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          {card ? (
            <>
              <button
                type="button"
                className="flex min-h-72 w-full flex-col items-center justify-center rounded-3xl border border-border bg-bg-elevated p-8 text-center"
                onClick={() => setFlipped((value) => !value)}
              >
                <p className="text-xs">{flipped ? "الإجابة" : "السؤال"}</p>
                <p className={"mt-4 whitespace-pre-wrap text-2xl font-medium text-balance " + (flipped ? "ink-copy" : "ink-sub")}>{flipped ? card.back : card.front}</p>
                <p className="mt-6 text-sm">اضغط عشان تقلب</p>
              </button>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button type="button" className="h-11 rounded-xl border border-border px-4 text-sm" onClick={() => mark("hard")}>
                  صعبة
                </button>
                <button type="button" className="h-11 rounded-xl border border-border px-4 text-sm" onClick={() => mark("easy")}>
                  سهلة
                </button>
                <span className="text-sm text-muted tabular-nums">
                  {deck.length === 0 ? 0 : (safeIndex % deck.length) + 1} / {deck.length}
                </span>
                <span className="ms-auto">
                  <ConfirmDelete label="امسح البطاقة" onDelete={() => deleteCard(card.id)} />
                </span>
              </div>
            </>
          ) : (
            <p className="py-16 text-center text-muted">مفيش بطاقات هنا. حوّل أسئلة الشات، أو أضف بطاقة من الجنب.</p>
          )}
        </div>
        <form
          className="h-fit rounded-3xl border border-border bg-bg-elevated p-4"
          onSubmit={(event) => {
            event.preventDefault();
            addCards([{ front, back }]);
            setFront("");
            setBack("");
          }}
        >
          <p className="text-sm font-medium">بطاقة جديدة</p>
          <label className="mt-3 block text-sm text-muted">
            تحط البطاقات في
            <select
              value={targetCourse}
              aria-label="الكورس"
              className="mt-1 h-11 w-full rounded-xl border border-border bg-bg px-2 text-fg"
              onChange={(event) => setTargetCourse(event.target.value)}
            >
              <option value="">البطاقات العامة</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.name}
                </option>
              ))}
            </select>
          </label>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className="h-11 rounded-xl border border-border px-3 text-sm disabled:opacity-40"
              disabled={notes.length === 0 || busy}
              onClick={() => {
                setPicking((value) => !value);
                setError("");
              }}
            >
              من نوتاتي
            </button>
            {openPage ? (
              <button
                type="button"
                className="h-11 rounded-xl border border-border px-3 text-sm disabled:opacity-40"
                disabled={busy}
                onClick={() =>
                  void makeFrom(
                    openPage.image && !openPage.text
                      ? `اعمل بطاقات من صورة صفحة ${openPage.page} في «${openPage.name}». الحروف المتباعدة كلمة واحدة، والسؤال على الكلمة الصحيحة.`
                      : `اعمل بطاقات سؤال وجواب من صفحة ${openPage.page} في «${openPage.name}».\n${openPage.text || "مفيش نص واضح في الصفحة."}`,
                    openPage.image && !openPage.text ? [openPage.image] : [],
                  )
                }
              >
                من الصفحة المفتوحة
              </button>
            ) : null}
          </div>
          {picking ? (
            <div className="mt-3 flex flex-col gap-1">
              {notes.map((note) => (
                <label key={note.id} className="flex min-h-11 items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={picked.includes(note.id)}
                    onChange={() =>
                      setPicked((current) => (current.includes(note.id) ? current.filter((id) => id !== note.id) : [...current, note.id]))
                    }
                  />
                  <span className="truncate">{note.title || "نوت"}</span>
                </label>
              ))}
              <button type="button" className="mt-1 h-11 rounded-xl bg-paper px-4 text-sm font-medium text-ink disabled:opacity-40" disabled={busy || picked.length === 0} onClick={fromNotes}>
                {busy ? "بيعمل البطاقات…" : "اعمل البطاقات"}
              </button>
            </div>
          ) : null}
          {status ? <p className="ink-copy mt-2 text-sm">{status}</p> : null}
          {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
          <textarea
            value={front}
            onChange={(event) => setFront(event.target.value)}
            placeholder="وجه السؤال"
            aria-label="وجه السؤال"
            className="mt-3 min-h-20 w-full rounded-2xl border border-border bg-bg p-3 text-sm outline-none"
          />
          <textarea
            value={back}
            onChange={(event) => setBack(event.target.value)}
            placeholder="ظهر الإجابة"
            aria-label="ظهر الإجابة"
            className="mt-2 min-h-20 w-full rounded-2xl border border-border bg-bg p-3 text-sm outline-none"
          />
          <button type="submit" className="mt-3 h-11 rounded-xl bg-paper px-4 text-sm font-medium text-ink disabled:opacity-40" disabled={!front.trim() || !back.trim()}>
            أضف
          </button>
        </form>
      </div>
    </div>
  );
}