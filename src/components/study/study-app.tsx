import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  BookmarkPlus,
  CalendarDays,
  Check,
  FolderOpen,
  ImagePlus,
  Languages,
  Library,
  MessageSquare,
  SquarePen,
  X,
} from "lucide-react";
import { askStudy, type QuizDraft } from "@/lib/study/ask";
import { compressImage } from "@/lib/study/images";
import { useStudy } from "@/lib/study/store";
import type { Mode, QuizQuestion, StudyImage, StudyMessage } from "@/lib/study/types";
import { FilesPane } from "@/components/study/files-pane";
import { LibraryPane } from "@/components/study/library-pane";
import { RichText } from "@/components/study/rich-text";
import { TranslatePane } from "@/components/study/translate-pane";
import { WeekBoard } from "@/components/study/week-board";

const MODES: { id: Mode; label: string; hint: string; empty: string }[] = [
  {
    id: "explain",
    label: "شرح",
    hint: "هيشرح المحتوى ببساطة",
    empty: "اشرح الصورة دي بوضوح.",
  },
  {
    id: "quiz",
    label: "أسئلة",
    hint: "هيعملك أسئلة اختيار من متعدد",
    empty: "اعمل أسئلة على الصورة دي.",
  },
  {
    id: "summary",
    label: "تلخيص",
    hint: "هيعمل نقاط تراجعها بسرعة",
    empty: "لخص الصورة دي في نقاط.",
  },
];

const LETTERS = ["أ", "ب", "ج", "د"];

type Section = "chat" | "week" | "files" | "translate";

const SECTIONS: { id: Section; label: string; Icon: typeof MessageSquare }[] = [
  { id: "chat", label: "شات", Icon: MessageSquare },
  { id: "week", label: "جدول", Icon: CalendarDays },
  { id: "files", label: "ملفات", Icon: FolderOpen },
  { id: "translate", label: "ترجمة", Icon: Languages },
];

const SUGGESTIONS = [
  "اشرحلي الفرق بين السرعة والتسارع بمثال من الشارع",
  "اعمل أسئلة على دورة الماء في الطبيعة",
  "لخص خطوات حل معادلة تربيعية",
];

function withIds(quiz: QuizDraft[] | null): QuizQuestion[] | null {
  if (!quiz) return null;
  return quiz.map((question) => ({ ...question, id: crypto.randomUUID() }));
}

function lastContextImage(messages: StudyMessage[]): string | null {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const images = messages[i].images;
    if (images?.length) {
      if (messages.length - i <= 6) return images[0].dataUrl;
      return null;
    }
  }
  return null;
}

export function StudyApp() {
  const ready = useStudy((s) => s.ready);
  const conversations = useStudy((s) => s.conversations);
  const activeId = useStudy((s) => s.activeId);
  const pending = useStudy((s) => s.pending);
  const error = useStudy((s) => s.error);
  const hydrate = useStudy((s) => s.hydrate);
  const newChat = useStudy((s) => s.newChat);
  const addUserMessage = useStudy((s) => s.addUserMessage);
  const addAssistantMessage = useStudy((s) => s.addAssistantMessage);
  const setPending = useStudy((s) => s.setPending);
  const setError = useStudy((s) => s.setError);
  const pickAnswer = useStudy((s) => s.pickAnswer);
  const saveChatAsNote = useStudy((s) => s.saveChatAsNote);
  const saveMessageAsNote = useStudy((s) => s.saveMessageAsNote);

  const [mode, setMode] = useState<Mode>("explain");
  const [draft, setDraft] = useState("");
  const [images, setImages] = useState<StudyImage[]>([]);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [section, setSection] = useState<Section>("chat");
  const [translateSeed, setTranslateSeed] = useState("");
  const [savedFlash, setSavedFlash] = useState(false);
  const [zoom, setZoom] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const conv = conversations.find((item) => item.id === activeId) ?? null;
  const modeMeta = MODES.find((item) => item.id === mode) ?? MODES[0];
  const busy = pending !== null;
  const showPending = pending?.chatId === conv?.id;

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [conv?.messages.length, showPending, conv?.id]);

  useEffect(() => {
    if (!libraryOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLibraryOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [libraryOpen]);

  async function onFiles(list: FileList | null) {
    if (!list?.length) return;
    const next = [...images];
    const files = [...list].slice(0, 2 - next.length);
    try {
      for (const file of files) {
        const dataUrl = await compressImage(file);
        next.push({ id: crypto.randomUUID(), dataUrl });
      }
      setImages(next.slice(0, 2));
      if (list.length + images.length > 2) setError("اتاخدت صورتين بس عشان الشرح يفضل واضح.");
      else setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر قراءة الصورة.");
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function runTurn(chatId: string, nextMode: Mode, history: { role: "user" | "assistant"; text: string }[], imageUrls: string[]) {
    setPending({ chatId, mode: nextMode });
    setError(null);
    try {
      const result = await askStudy({
        data: { mode: nextMode, messages: history.slice(-8), images: imageUrls },
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      addAssistantMessage(chatId, result.text, withIds(result.quiz));
    } catch (err) {
      setError(err instanceof Error ? err.message : "حصل خطأ. جرّب تاني.");
    } finally {
      setPending(null);
    }
  }

  async function sendText(
    text: string,
    nextMode: Mode = mode,
    options?: { images?: StudyImage[]; display?: string; reuseImage?: boolean },
  ) {
    if (!ready || busy) return;
    const chatId = activeId;
    if (!chatId) return;
    const trimmed = text.trim();
    const staged = options && "images" in options ? (options.images ?? []) : images;
    const prior = conv?.messages ?? [];
    const reused =
      staged.length === 0 && options?.reuseImage !== false ? lastContextImage(prior) : null;
    if (!trimmed && staged.length === 0 && !reused) return;
    const meta = MODES.find((item) => item.id === nextMode) ?? MODES[0];
    const display = options?.display ?? (trimmed || meta.empty.replace("الصورة دي", "الصورة"));
    const imageUrls = staged.length ? staged.map((image) => image.dataUrl) : reused ? [reused] : [];
    addUserMessage(chatId, display, staged);
    setDraft("");
    setImages([]);
    const history = [
      ...prior.map((message) => ({ role: message.role, text: message.text })),
      { role: "user" as const, text: trimmed || display },
    ];
    await runTurn(chatId, nextMode, history, imageUrls);
  }

  function retry() {
    if (!conv || busy) return;
    const last = conv.messages[conv.messages.length - 1];
    if (!last || last.role !== "user") return;
    const history = conv.messages.map((message) => ({ role: message.role, text: message.text }));
    const own = last.images?.map((image) => image.dataUrl) ?? [];
    const previous = lastContextImage(conv.messages.slice(0, -1));
    const imageUrls = own.length > 0 ? own : previous ? [previous] : [];
    void runTurn(conv.id, mode, history, imageUrls);
  }

  function saveChat() {
    if (!conv) return;
    const id = saveChatAsNote(conv.id);
    if (!id) {
      setError("مفيش حاجة تتحفظ لسه.");
      return;
    }
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 1600);
  }

  const canReuse = images.length === 0 && !!conv && !!lastContextImage(conv.messages);
  const canSend = ready && !busy && (draft.trim().length > 0 || images.length > 0 || canReuse);

  return (
    <div className="flex h-dvh flex-col bg-bg text-fg">
      <div className="mx-auto flex min-h-0 w-full max-w-7xl flex-1">
        <SectionNav section={section} onChange={setSection} variant="rail" />
        {section === "week" ? (
          <WeekBoard />
        ) : section === "files" ? (
          <FilesPane
            onAskPdf={(name, text) => {
              setSection("chat");
              setMode("summary");
              void sendText(`لخص الملف ده للمذاكرة في نقاط:\n${text}`, "summary", {
                images: [],
                display: `لخص «${name}»`,
                reuseImage: false,
              });
            }}
            onAskImage={(name, nextImages) => {
              setSection("chat");
              setMode("explain");
              void sendText("اشرح الملف ده.", "explain", {
                images: nextImages,
                display: `اشرح «${name}»`,
                reuseImage: false,
              });
            }}
          />
        ) : section === "translate" ? (
          <TranslatePane seed={translateSeed} />
        ) : (
          <>
        <aside className="hidden h-full w-80 shrink-0 border-e border-border md:block">
          <LibraryPane />
        </aside>

        <section className="flex min-w-0 flex-1 flex-col">
          <header className="safe-top flex items-center gap-1 border-b border-border px-2 py-2">
            <button
              type="button"
              className="motion-colors inline-flex h-11 items-center gap-2 rounded-xl px-3 text-sm font-medium hover:bg-bg-subtle md:hidden"
              onClick={() => setLibraryOpen(true)}
            >
              <Library className="size-4" aria-hidden="true" />
              المكتبة
            </button>
            <div className="min-w-0 flex-1 px-2 text-center md:text-start">
              <p className="text-base font-semibold">كشكول</p>
              <p className="truncate text-xs text-muted">{conv?.title ?? "محادثة جديدة"}</p>
            </div>
            <button
              type="button"
              className="motion-colors inline-flex h-11 items-center gap-1 rounded-xl px-2 text-sm hover:bg-bg-subtle disabled:opacity-40"
              onClick={saveChat}
              disabled={!conv || conv.messages.length === 0}
            >
              {savedFlash ? <Check className="size-4 text-sage" /> : <BookmarkPlus className="size-4" />}
              <span className="hidden sm:inline">{savedFlash ? "اتحفظ" : "نوت"}</span>
              <span className="sm:hidden">{savedFlash ? "تم" : "نوت"}</span>
            </button>
            <button
              type="button"
              className="motion-colors inline-flex h-11 w-11 items-center justify-center rounded-xl hover:bg-bg-subtle"
              aria-label="محادثة جديدة"
              onClick={newChat}
            >
              <SquarePen className="size-4" />
            </button>
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-6">
              {!conv || conv.messages.length === 0 ? (
                <div className="msg-in pt-6">
                  <p className="text-sm text-muted">مذاكرة</p>
                  <h1 className="mt-2 text-4xl font-semibold leading-tight text-balance">كشكول</h1>
                  <p className="mt-3 max-w-sm text-pretty text-muted">
                    صوّر صفحة، ارفع PDF الجامعة، رتّب جدول الأسبوع، وترجم اللي محتاجه.
                  </p>
                  <ol className="mt-8">
                    {[
                      ["١", "ارفق الصورة", "من الكاميرا أو الألبوم، لحد صورتين."],
                      ["٢", "اختار المطلوب", "شرح، أو أسئلة، أو تلخيص."],
                      ["٣", "احفظ كنوت", "المحادثة تفضل عندك على الجهاز."],
                    ].map(([n, title, body]) => (
                      <li key={n} className="flex gap-4 border-t border-border py-4">
                        <span className="w-6 font-medium text-sage tabular-nums">{n}</span>
                        <span>
                          <span className="block font-medium">{title}</span>
                          <span className="mt-1 block text-sm text-muted">{body}</span>
                        </span>
                      </li>
                    ))}
                  </ol>
                  <div className="mt-6 flex flex-col gap-2">
                    {SUGGESTIONS.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        className="motion-colors rounded-2xl border border-border px-4 py-3 text-start text-sm hover:bg-bg-subtle disabled:opacity-40"
                        disabled={!ready || busy}
                        onClick={() => {
                          const nextMode: Mode = suggestion.startsWith("اعمل")
                            ? "quiz"
                            : suggestion.startsWith("لخص")
                              ? "summary"
                              : "explain";
                          setMode(nextMode);
                          void sendText(suggestion, nextMode);
                        }}
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                conv.messages.map((message) => (
                  <article key={message.id} className="msg-in">
                    {message.role === "user" ? (
                      <div className="me-auto w-10/12 rounded-3xl rounded-es-lg bg-bg-subtle px-4 py-3">
                        {message.images?.length ? (
                          <div className="mb-2 flex flex-wrap gap-2">
                            {message.images.map((image) => (
                              <button
                                key={image.id}
                                type="button"
                                className="overflow-hidden rounded-xl"
                                onClick={() => setZoom(image.dataUrl)}
                              >
                                <img
                                  src={image.dataUrl}
                                  alt="صورة المذاكرة"
                                  className="max-h-48 max-w-full object-cover"
                                />
                              </button>
                            ))}
                          </div>
                        ) : null}
                        {message.text ? <p className="whitespace-pre-wrap text-pretty">{message.text}</p> : null}
                      </div>
                    ) : (
                      <div className="border-s-2 border-sage ps-4">
                        <p className="mb-2 text-xs font-medium text-sage">كشكول</p>
                        <RichText text={message.text} />
                        {message.quiz?.length ? (
                          <QuizList
                            message={message}
                            onPick={(questionId, choice) => {
                              if (conv) pickAnswer(conv.id, message.id, questionId, choice);
                            }}
                          />
                        ) : null}
                        <button
                          type="button"
                          className="motion-colors mt-3 inline-flex h-10 items-center gap-1 text-sm text-muted hover:text-fg"
                          onClick={() => {
                            if (!conv) return;
                            const id = saveMessageAsNote(conv.id, message.id);
                            if (id) {
                              setSavedFlash(true);
                              window.setTimeout(() => setSavedFlash(false), 1600);
                            }
                          }}
                        >
                          <BookmarkPlus className="size-4" aria-hidden="true" />
                          احفظ الرد كنوت
                        </button>
                        <button
                          type="button"
                          className="motion-colors mt-1 inline-flex h-10 items-center gap-1 text-sm text-muted hover:text-fg"
                          onClick={() => {
                            setTranslateSeed(message.text);
                            setSection("translate");
                          }}
                        >
                          <Languages className="size-4" aria-hidden="true" />
                          ترجم الرد
                        </button>
                      </div>
                    )}
                  </article>
                ))
              )}

              {showPending ? (
                <p className="shimmer text-sm font-medium">
                  {pending?.mode === "quiz"
                    ? "بيجهّز الأسئلة…"
                    : pending?.mode === "summary"
                      ? "بيلخص…"
                      : "بيقرأ ويشرح…"}
                </p>
              ) : null}
              <div ref={bottomRef} />
            </div>
          </div>

          <div className="safe-bottom px-3">
            {error ? (
              <div className="mx-auto mb-2 flex w-full max-w-2xl items-center gap-3 rounded-2xl border border-border bg-bg-subtle px-3 py-2 text-sm">
                <p className="flex-1 text-pretty">{error}</p>
                <button type="button" className="h-10 px-2 font-medium" onClick={retry}>
                  تاني
                </button>
                <button type="button" className="h-10 px-2 text-muted" aria-label="اقفل" onClick={() => setError(null)}>
                  <X className="size-4" />
                </button>
              </div>
            ) : null}

            <div className="mx-auto mb-3 w-full max-w-2xl rounded-3xl border border-border bg-bg-elevated p-2">
              <div className="flex rounded-2xl bg-bg p-1">
                {MODES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={
                      "motion-colors h-10 flex-1 rounded-xl text-sm font-medium " +
                      (mode === item.id ? "bg-paper text-ink" : "text-muted")
                    }
                    onClick={() => setMode(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <p className="px-2 pt-2 text-xs text-muted">{modeMeta.hint}</p>
              {canReuse ? <p className="px-2 pt-1 text-xs text-sage">هستخدم آخر صورة مع السؤال ده.</p> : null}

              {images.length > 0 ? (
                <div className="flex gap-2 px-1 pt-2">
                  {images.map((image) => (
                    <div key={image.id} className="relative">
                      <img src={image.dataUrl} alt="" className="h-16 w-16 rounded-xl object-cover" />
                      <button
                        type="button"
                        className="absolute -top-1 -start-1 inline-flex h-7 w-7 items-center justify-center rounded-full bg-paper text-ink"
                        aria-label="شيل الصورة"
                        onClick={() => setImages((current) => current.filter((item) => item.id !== image.id))}
                      >
                        <X className="size-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}

              <div className="flex items-end gap-2 pt-2">
                <button
                  type="button"
                  className="motion-colors inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-fg hover:bg-bg-subtle disabled:opacity-40"
                  aria-label="ارفق صورة"
                  disabled={images.length >= 2 || busy}
                  onClick={() => fileRef.current?.click()}
                >
                  <ImagePlus className="size-5" />
                </button>
                <textarea
                  value={draft}
                  rows={1}
                  placeholder="اكتب سؤالك…"
                  aria-label="رسالتك"
                  disabled={!ready || busy}
                  onChange={(event) => setDraft(event.target.value)}
                  className="max-h-36 min-h-11 flex-1 resize-none bg-transparent px-1 py-2 text-base text-fg outline-none placeholder:text-subtle disabled:opacity-50"
                />
                <button
                  type="button"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-paper text-ink disabled:opacity-40"
                  aria-label="ابعت"
                  disabled={!canSend}
                  onClick={() => void sendText(draft)}
                >
                  <ArrowUp className="size-5" />
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  onChange={(event) => void onFiles(event.target.files)}
                />
              </div>
            </div>
          </div>
        </section>
          </>
        )}
      </div>
      <SectionNav section={section} onChange={setSection} variant="bar" />

      {libraryOpen ? (
        <div className="sheet-in fixed inset-0 z-30 md:hidden" role="dialog" aria-label="المكتبة">
          <LibraryPane showClose onClose={() => setLibraryOpen(false)} />
        </div>
      ) : null}

      {zoom ? (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-ink/90 p-4"
          role="dialog"
          aria-label="عرض الصورة"
          onClick={() => setZoom(null)}
        >
          <img src={zoom} alt="صورة المذاكرة مكبرة" className="max-h-full max-w-full object-contain" />
        </div>
      ) : null}
    </div>
  );
}

function SectionNav({
  section,
  onChange,
  variant,
}: {
  section: Section;
  onChange: (section: Section) => void;
  variant: "rail" | "bar";
}) {
  if (variant === "rail") {
    return (
      <nav className="hidden h-full w-28 shrink-0 flex-col gap-1 border-e border-border p-2 md:flex">
        <p className="px-2 py-3 text-sm font-semibold">كشكول</p>
        {SECTIONS.map((item) => {
          const Icon = item.Icon;
          const on = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={
                "motion-colors flex h-16 flex-col items-center justify-center gap-1 rounded-2xl text-xs " +
                (on ? "bg-bg-subtle text-fg" : "text-muted hover:text-fg")
              }
              onClick={() => onChange(item.id)}
            >
              <Icon className="size-5" aria-hidden="true" />
              {item.label}
            </button>
          );
        })}
      </nav>
    );
  }
  return (
    <nav className="safe-bottom grid grid-cols-4 border-t border-border bg-bg md:hidden">
      {SECTIONS.map((item) => {
        const Icon = item.Icon;
        const on = section === item.id;
        return (
          <button
            key={item.id}
            type="button"
            className={"flex h-14 flex-col items-center justify-center gap-1 text-xs " + (on ? "text-fg" : "text-muted")}
            onClick={() => onChange(item.id)}
          >
            <Icon className="size-5" aria-hidden="true" />
            {item.label}
          </button>
        );
      })}
    </nav>
  );
}

function QuizList({
  message,
  onPick,
}: {
  message: StudyMessage;
  onPick: (questionId: string, choice: number) => void;
}) {
  const questions = message.quiz ?? [];
  const picks = message.picks ?? {};
  const answered = questions.filter((q) => picks[q.id] !== undefined).length;
  const correct = questions.filter((q) => picks[q.id] === q.answer).length;

  return (
    <div className="mt-4 flex flex-col gap-4">
      <p className="text-sm text-muted tabular-nums">
        {answered === 0 ? `${questions.length} أسئلة` : `${correct} من ${questions.length}`}
      </p>
      {questions.map((question, index) => {
        const pick = picks[question.id];
        const revealed = pick !== undefined;
        return (
          <div key={question.id} className="rounded-2xl border border-border p-3">
            <p className="font-medium">
              <span className="text-muted tabular-nums">{index + 1}. </span>
              {question.prompt}
            </p>
            <div className="mt-3 flex flex-col gap-2">
              {question.choices.map((choice, choiceIndex) => {
                const isPick = pick === choiceIndex;
                const isAnswer = question.answer === choiceIndex;
                let tone = "border-border bg-bg text-fg";
                if (revealed && isAnswer) tone = "border-sage bg-sage-soft text-fg";
                else if (revealed && isPick) tone = "border-danger text-danger";
                return (
                  <button
                    key={`${question.id}-${choiceIndex}`}
                    type="button"
                    className={"motion-colors min-h-11 rounded-xl border px-3 py-2 text-start text-sm " + tone}
                    onClick={() => onPick(question.id, choiceIndex)}
                  >
                    <span className="text-muted">{LETTERS[choiceIndex] ?? choiceIndex + 1}. </span>
                    {choice}
                  </button>
                );
              })}
            </div>
            {revealed && question.why ? <p className="mt-3 text-sm text-muted">{question.why}</p> : null}
          </div>
        );
      })}
    </div>
  );
}
