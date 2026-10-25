import { useState } from "react";
import { askStudy, type QuizDraft } from "@/lib/study/ask";
import { useStudy } from "@/lib/study/store";

const LETTERS = ["أ", "ب", "ج", "د"];

type Question = QuizDraft & { id: string };

function shuffle<T>(items: T[]): T[] {
  const next = [...items];
  for (let index = next.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    const current = next[index];
    next[index] = next[swap];
    next[swap] = current;
  }
  return next;
}

export function ExamPane() {
  const notes = useStudy((s) => s.notes);
  const cards = useStudy((s) => s.cards);
  const courses = useStudy((s) => s.courses);
  const [source, setSource] = useState("");
  const [courseId, setCourseId] = useState("");
  const [phase, setPhase] = useState<"setup" | "run" | "done">("setup");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [picks, setPicks] = useState<Record<string, number>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const courseCards = cards.filter((card) => card.courseId === courseId);

  function begin(next: Question[]) {
    setQuestions(next);
    setPicks({});
    setPhase("run");
  }

  function startFromCards() {
    if (courseCards.length < 2) {
      setError("الكورس محتاج بطاقتين على الأقل.");
      return;
    }
    setError("");
    const made = courseCards.slice(0, 12).map((card) => {
      const correct = card.back.trim() || "—";
      const distractors = shuffle(courseCards.filter((item) => item.id !== card.id).map((item) => item.back.trim()).filter(Boolean)).slice(0, 3);
      while (distractors.length < 3) distractors.push("مش من المنهج");
      const choices = shuffle([correct, ...distractors]).slice(0, 4);
      return {
        id: crypto.randomUUID(),
        prompt: card.front,
        choices,
        answer: Math.max(0, choices.indexOf(correct)),
        why: "",
      };
    });
    begin(made);
  }

  async function start() {
    const text = source.trim();
    if (text.length < 8) {
      setError("اكتب موضوع الامتحان أو الصق من نوت.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const result = await askStudy({
        data: {
          mode: "exam",
          messages: [{ role: "user", text: `اعمل امتحان من المحتوى ده:\n${text.slice(0, 7000)}` }],
          images: [],
        },
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      if (!result.quiz?.length) {
        setError("متعذر تكوين أسئلة من النص ده. زوّد التفاصيل.");
        return;
      }
      setQuestions(result.quiz.map((question) => ({ ...question, id: crypto.randomUUID() })));
      setPicks({});
      setPhase("run");
    } catch (err) {
      setError(err instanceof Error ? err.message : "الامتحان وقف.");
    } finally {
      setBusy(false);
    }
  }

  const answered = questions.filter((question) => picks[question.id] !== undefined).length;
  const correct = questions.filter((question) => picks[question.id] === question.answer).length;

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <header className="safe-top border-b border-border px-4 py-4">
        <p className="text-sm text-muted">امتحان</p>
        <h1 className="text-2xl font-semibold">{phase === "done" ? "النتيجة" : "أسئلة بس"}</h1>
        <p className="mt-1 text-sm text-muted">
          {phase === "run" ? "من غير شرح لحد ما تسلّم." : phase === "done" ? `${correct} من ${questions.length}` : "من نص، أو من بطاقات كورس."}
        </p>
      </header>
      <div className="read-plain min-h-0 flex-1 overflow-y-auto px-4 py-5">
        <div className="grid w-full gap-4 xl:grid-cols-2">
          {phase === "setup" ? (
            <>
              <textarea
                value={source}
                onChange={(event) => setSource(event.target.value)}
                placeholder="موضوع الامتحان، أو الصق فقرة من المحاضرة"
                aria-label="مصدر الامتحان"
                className="min-h-48 w-full rounded-3xl border border-border bg-bg-elevated p-4 outline-none"
              />
              <div className="flex flex-wrap gap-2">
                <button type="button" className="h-11 rounded-xl bg-paper px-4 text-sm font-medium text-ink disabled:opacity-40" disabled={busy} onClick={() => void start()}>
                  {busy ? "بيجهّز الامتحان…" : "ابدأ الامتحان"}
                </button>
                <button
                  type="button"
                  className="h-11 rounded-xl border border-border px-4 text-sm disabled:opacity-40"
                  disabled={notes.length === 0}
                  onClick={() => setSource(notes.map((note) => `${note.title}\n${note.body}`).join("\n\n").slice(0, 7000))}
                >
                  من نوتاتي
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={courseId}
                  aria-label="كورس الامتحان"
                  className="h-11 rounded-xl border border-border bg-bg px-3"
                  onChange={(event) => setCourseId(event.target.value)}
                >
                  <option value="">بطاقات كورس</option>
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.name}
                    </option>
                  ))}
                </select>
                <button type="button" className="h-11 rounded-xl border border-border px-4 text-sm disabled:opacity-40" disabled={!courseId} onClick={startFromCards}>
                  ابدأ من بطاقات الكورس
                </button>
              </div>
            </>
          ) : null}
          {phase === "run"
            ? questions.map((question, index) => (
                <div key={question.id} className="rounded-3xl border border-border p-4">
                  <p className="font-medium">
                    <span className="text-muted tabular-nums">{index + 1}. </span>
                    {question.prompt}
                  </p>
                  <div className="mt-3 flex flex-col gap-2">
                    {question.choices.map((choice, choiceIndex) => (
                      <button
                        key={`${question.id}-${choiceIndex}`}
                        type="button"
                        className={
                          "min-h-11 rounded-xl border px-3 py-2 text-start text-sm " +
                          (picks[question.id] === choiceIndex ? "border-sage bg-sage-soft" : "border-border")
                        }
                        onClick={() => setPicks((current) => ({ ...current, [question.id]: choiceIndex }))}
                      >
                        <span className="text-muted">{LETTERS[choiceIndex]}. </span>
                        {choice}
                      </button>
                    ))}
                  </div>
                </div>
              ))
            : null}
          {phase === "run" ? (
            <button type="button" className="h-11 rounded-xl bg-paper text-sm font-medium text-ink" onClick={() => setPhase("done")}>
              سلّم الامتحان ({answered}/{questions.length})
            </button>
          ) : null}
          {phase === "done" ? (
            <>
              <p className="text-4xl font-semibold tabular-nums">
                {correct}
                <span className="text-xl text-muted"> / {questions.length}</span>
              </p>
              {questions.map((question, index) => {
                const pick = picks[question.id];
                const right = pick === question.answer;
                return (
                  <div key={question.id} className="rounded-3xl border border-border p-4">
                    <p className="font-medium">
                      {index + 1}. {question.prompt}
                    </p>
                    <p className={"mt-2 text-sm " + (right ? "text-sage" : "text-danger")}>
                      {pick === undefined ? "بدون إجابة" : right ? "صح" : `إجابتك: ${question.choices[pick] ?? ""}`}
                    </p>
                    <p className="mt-1 text-sm">الإجابة الصح: {question.choices[question.answer]}</p>
                    {question.why ? <p className="mt-2 text-sm text-muted">{question.why}</p> : null}
                  </div>
                );
              })}
              <button
                type="button"
                className="h-11 rounded-xl border border-border text-sm"
                onClick={() => {
                  setPhase("setup");
                  setQuestions([]);
                  setPicks({});
                }}
              >
                امتحان جديد
              </button>
            </>
          ) : null}
          {error ? <p className="text-sm text-danger">{error}</p> : null}
        </div>
      </div>
    </div>
  );
}