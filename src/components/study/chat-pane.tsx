import { useEffect, useRef, useState } from "react";
import { ArrowUp, BookOpen, BookmarkPlus, CircleHelp, FileText, ImagePlus, Languages, Layers, List, Mic, NotebookPen, PanelRightClose, PanelRightOpen, Plus, Shapes, SquarePen, X } from "lucide-react";
import { KashkoolMenu } from "@/components/study/kashkool-menu";
import { SheetGate } from "@/components/study/paper-samples";
import { askStudy, translateText, type QuizDraft } from "@/lib/study/ask";
import { renderVisual } from "@/lib/study/drawing";
import { getBlob, putBlob } from "@/lib/study/idb";
import { compressImage } from "@/lib/study/images";
import { isFragmented, readPdfForAsk } from "@/lib/study/pdf-text";
import { useStudy } from "@/lib/study/store";
import type { Mode, QuizQuestion, StudyImage, StudyMessage } from "@/lib/study/types";
import { ConfirmDelete } from "@/components/study/confirm-delete";
import { RichText } from "@/components/study/rich-text";

function VoiceNote({ id }: { id: string }) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    let url = "";
    let alive = true;
    void getBlob(id).then((blob) => {
      if (!blob || !alive) return;
      url = URL.createObjectURL(blob);
      setSrc(url);
    });
    return () => {
      alive = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [id]);
  if (!src) return null;
  return <audio controls src={src} className="mt-2 w-full" />;
}

const LETTERS = ["أ", "ب", "ج", "د"];

export type ChatSeed = {
  id: string;
  text: string;
  display: string;
  images: StudyImage[];
};

function withIds(quiz: QuizDraft[] | null): QuizQuestion[] | null {
  if (!quiz) return null;
  return quiz.map((question) => ({ ...question, id: crypto.randomUUID() }));
}

function visibleUserText(message: StudyMessage): string {
  if (message.fileName) {
    const head = message.text.split("\n\nنص الملف")[0] ?? "";
    if (head.length > 180) return "";
    return head.trim();
  }
  return message.text;
}

const ACTIONS: { id: Mode; label: string; empty: string }[] = [
  { id: "explain", label: "اشرح", empty: "اشرح المحتوى ده." },
  { id: "summary", label: "لخّص", empty: "لخص المحتوى ده في نقاط." },
  { id: "quiz", label: "اعمل أسئلة", empty: "اعمل أسئلة اختيار من متعدد." },
  { id: "cards", label: "اعمل بطاقات", empty: "اعمل بطاقات سؤال وجواب من المحتوى ده." },
  { id: "translate", label: "ترجم", empty: "ترجم النص الظاهر." },
];

export function ChatPane({
  seed,
  onSeedDone,
  pickToken = 0,
  focusId,
  listHidden = false,
}: {
  seed: ChatSeed | null;
  onSeedDone: () => void;
  pickToken?: number;
  focusId?: string | null;
  listHidden?: boolean;
}) {
  const ready = useStudy((s) => s.ready);
  const conversations = useStudy((s) => s.conversations);
  const activeId = useStudy((s) => s.activeId);
  const pending = useStudy((s) => s.pending);
  const error = useStudy((s) => s.error);
  const newChat = useStudy((s) => s.newChat);
  const selectChat = useStudy((s) => s.selectChat);
  const deleteChat = useStudy((s) => s.deleteChat);
  const addUserMessage = useStudy((s) => s.addUserMessage);
  const addAssistantMessage = useStudy((s) => s.addAssistantMessage);
  const setPending = useStudy((s) => s.setPending);
  const setError = useStudy((s) => s.setError);
  const pickAnswer = useStudy((s) => s.pickAnswer);
  const saveMessageAsNote = useStudy((s) => s.saveMessageAsNote);
  const saveChatAsNote = useStudy((s) => s.saveChatAsNote);
  const addCards = useStudy((s) => s.addCards);
  const addDrawing = useStudy((s) => s.addDrawing);
  const patchMessage = useStudy((s) => s.patchMessage);
  const openPage = useStudy((s) => s.openPage);
  const courses = useStudy((s) => s.courses);

  const [action, setAction] = useState<Mode>("explain");
  const [draft, setDraft] = useState("");
  const [images, setImages] = useState<StudyImage[]>([]);
  const [pdf, setPdf] = useState<{ name: string; text: string } | null>(null);
  const [zoom, setZoom] = useState<string | null>(null);
  const [threadsOpen, setThreadsOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [listCollapsed, setListCollapsed] = useState(false);
  const [afterSheet, setAfterSheet] = useState<(() => void) | null>(null);
  const plusRef = useRef<HTMLButtonElement>(null);
  const [armed, setArmed] = useState<string | null>(null);
  const [flash, setFlash] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const seenSeed = useRef<string | null>(null);

  const seenPick = useRef(0);
  const [recording, setRecording] = useState(false);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const heard = useRef("");
  const speech = useRef<{ stop: () => void } | null>(null);

  const conv = conversations.find((item) => item.id === activeId) ?? null;
  const busy = pending !== null;
  const showPending = pending?.chatId === conv?.id;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [conv?.messages.length, showPending, conv?.id]);

  async function onFiles(list: FileList | null) {
    if (!list?.length) return;
    const next = [...images];
    let nextPdf = pdf;
    try {
      for (const file of [...list]) {
        const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
        if (isPdf) {
          const reading = await readPdfForAsk(await file.arrayBuffer());
          if (!reading.text && reading.images.length === 0) {
            setError("الـ PDF ده صور من غير نص واضح. ارفع صورة الصفحة.");
            continue;
          }
          for (const dataUrl of reading.images) {
            if (next.length >= 4) break;
            next.push({ id: crypto.randomUUID(), dataUrl });
          }
          if (reading.text) nextPdf = { name: file.name, text: reading.text };
          continue;
        }
        if (!file.type.startsWith("image/")) {
          setError("في الشات ارفع صورة أو PDF. الملفات التانية في ملفاتي.");
          continue;
        }
        if (next.length >= 4) {
          setError("أربع صور كحد أقصى في الرسالة.");
          break;
        }
        next.push({ id: crypto.randomUUID(), dataUrl: await compressImage(file) });
      }
      setImages(next.slice(0, 4));
      setPdf(nextPdf);
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر قراءة الملف.");
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function runTurn(chatId: string, history: { role: "user" | "assistant"; text: string }[], imageUrls: string[], mode: Mode) {
    setPending({ chatId, mode });
    setError(null);
    try {
      const result = await askStudy({ data: { mode, messages: history.slice(-8), images: imageUrls } });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      const quiz = mode === "quiz" || mode === "study" ? withIds(result.quiz) : null;
      const made = mode === "cards" ? result.cards ?? null : null;
      if (made?.length) addCards(made);
      const text = made?.length
        ? `${result.text}\n\nاتعملت ${made.length} بطاقة:\n${made.map((card, index) => `${index + 1}. ${card.front}\n${card.back}`).join("\n\n")}`
        : result.text;
      addAssistantMessage(chatId, text, quiz, {
        extracted: result.extracted,
        unclear: result.unclear,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "حصل خطأ. جرّب تاني.");
    } finally {
      setPending(null);
    }
  }

  async function sendText(text: string, options?: { display?: string; images?: StudyImage[]; fileName?: string; mode?: Mode }) {
    if (!ready || busy) return;
    const chatId = activeId;
    if (!chatId) return;
    const staged = options?.images ?? images;
    const fileName = options && "fileName" in options ? options.fileName : pdf?.name;
    const modelText = text.trim();
    const shown = options?.display?.trim() || modelText;
    if (!shown && staged.length === 0) return;
    const mode = options?.mode ?? action;
    addUserMessage(chatId, shown || ACTIONS.find((item) => item.id === mode)?.empty || "شوف المحتوى ده.", staged, fileName);
    setDraft("");
    setImages([]);
    setPdf(null);
    const prior = conv?.messages ?? [];
    await runTurn(
      chatId,
      [...prior.map((message) => ({ role: message.role, text: message.text })), { role: "user" as const, text: modelText || shown }],
      staged.map((image) => image.dataUrl),
      mode,
    );
  }

  useEffect(() => {
    if (!seed || !ready || busy) return;
    if (seenSeed.current === seed.id) return;
    seenSeed.current = seed.id;
    onSeedDone();
    void sendText(seed.text, { display: seed.display, images: seed.images, fileName: seed.display, mode: "study" });
    // seed is consumed once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed, ready, busy]);

  useEffect(() => {
    if (!pickToken || seenPick.current === pickToken) return;
    seenPick.current = pickToken;
    fileRef.current?.click();
  }, [pickToken]);

  useEffect(() => {
    if (focusId) selectChat(focusId);
  }, [focusId, selectChat]);

  async function onTranslate(message: StudyMessage) {
    if (!conv || message.translation) return;
    const arabic = (message.text.match(/[\u0600-\u06FF]/g) ?? []).length;
    const from = arabic > 8 ? "ar" : "en";
    const to = from === "ar" ? "en" : "ar";
    setPending({ chatId: conv.id, mode: "study" });
    try {
      const result = await translateText({ data: { text: message.text, from, to } });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      patchMessage(conv.id, message.id, { translation: result.text });
    } catch (err) {
      setError(err instanceof Error ? err.message : "الترجمة وقفت.");
    } finally {
      setPending(null);
    }
  }

  function gate(action: () => void) {
    setAfterSheet(() => action);
  }

  function onSave(messageId: string) {
    if (!conv) return;
    const chatId = conv.id;
    gate(() => {
      const id = saveMessageAsNote(chatId, messageId);
      setFlash(id ? "اتحفظ في النوتس" : "مفيش حاجة تتحفظ");
    });
  }

  function onCards(message: StudyMessage) {
    if (!message.quiz?.length) return;
    addCards(
      message.quiz.map((question) => ({
        front: question.prompt,
        back: `${question.choices[question.answer] ?? ""}${question.why ? `\n${question.why}` : ""}`,
      })),
    );
    setFlash("الأسئلة بقت بطاقات");
  }

  async function finishVoice(blob: Blob, transcript: string) {
    const chatId = activeId;
    if (!chatId || !ready) return;
    const audioId = crypto.randomUUID();
    await putBlob(audioId, blob);
    const shown = transcript || "تسجيل صوتي";
    const model = transcript
      ? `اشرح التسجيل ده:\n${transcript}`
      : "الطالب بعت تسجيل صوتي والنص مش ظاهر. قوله يسجّل تاني بهدوء أو يكتب السؤال.";
    addUserMessage(chatId, shown, [], undefined, audioId);
    const prior = conv?.messages ?? [];
    await runTurn(chatId, [...prior.map((message) => ({ role: message.role, text: message.text })), { role: "user", text: model }], [], "explain");
  }

  async function toggleMic() {
    if (recording) {
      recorder.current?.stop();
      speech.current?.stop();
      setRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "";
      const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      chunks.current = [];
      heard.current = "";
      rec.ondataavailable = (event) => {
        if (event.data.size) chunks.current.push(event.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(chunks.current, { type: rec.mimeType || "audio/webm" });
        void finishVoice(blob, heard.current.trim());
      };
      const Recognition = (
        window as unknown as {
          SpeechRecognition?: new () => {
            lang: string;
            continuous: boolean;
            interimResults: boolean;
            start: () => void;
            stop: () => void;
            onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
          };
          webkitSpeechRecognition?: new () => {
            lang: string;
            continuous: boolean;
            interimResults: boolean;
            start: () => void;
            stop: () => void;
            onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
          };
        }
      ).SpeechRecognition ??
        (window as unknown as { webkitSpeechRecognition?: new () => {
          lang: string;
          continuous: boolean;
          interimResults: boolean;
          start: () => void;
          stop: () => void;
          onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        } }).webkitSpeechRecognition;
      if (Recognition) {
        const hear = new Recognition();
        hear.lang = "ar-EG";
        hear.continuous = true;
        hear.interimResults = true;
        hear.onresult = (event) => {
          heard.current = Array.from(event.results)
            .map((result) => result[0]?.transcript ?? "")
            .join(" ");
        };
        hear.start();
        speech.current = hear;
      }
      rec.start();
      recorder.current = rec;
      setRecording(true);
    } catch {
      setError("الميكروفون مش متاح. اسمح بالصوت وجرّب تاني.");
    }
  }

  async function makeVisual() {
    if (!ready || busy || !activeId) return;
    const source = [draft.trim(), openPage ? `صفحة ${openPage.page} من ${openPage.name}\n${openPage.text || "اقرأ الصفحة من الصورة. الحروف المتباعدة كلمة واحدة."}` : "", conv?.messages.at(-1)?.text ?? ""]
      .filter(Boolean)
      .join("\n\n")
      .slice(0, 5000);
    if (source.length < 8) {
      setError("اكتب الدرس أو افتح صفحة الأول.");
      return;
    }
    const courseId = openPage?.courseId;
    const course = courses.find((item) => item.id === courseId)?.name;
    addUserMessage(activeId, "اعمل رسمة من الدرس", [], undefined);
    setDraft("");
    setPending({ chatId: activeId, mode: "explain" });
    try {
      const result = await askStudy({
        data: { mode: "visual", messages: [{ role: "user", text: source }], images: openPage?.image ? [openPage.image] : [] },
      });
      if (!result.ok || !result.visual) {
        setError(result.ok ? "متقدرش أعمل رسمة من الكلام ده." : result.error);
        return;
      }
      addDrawing({
        id: crypto.randomUUID(),
        title: result.visual.title,
        kind: result.visual.kind,
        svg: renderVisual(result.visual),
        courseId,
        fileId: openPage?.fileId,
        createdAt: Date.now(),
      });
      addAssistantMessage(activeId, `اتحفظت «${result.visual.title}» في رسومات${course ? ` جوه ${course}` : ""}.`, null);
    } catch {
      setError("الرسمة وقفت. جرّب تاني.");
    } finally {
      setPending(null);
    }
  }

  const canSend = ready && !busy && (draft.trim().length > 0 || images.length > 0 || !!pdf || !!openPage);

  function submit(mode: Mode = action) {
    const typed = draft.trim();
    const fallback = ACTIONS.find((item) => item.id === mode)?.empty ?? "شوف المحتوى ده.";
    const course = courses.find((item) => item.id === openPage?.courseId);
    const pageShot = openPage?.image && images.length === 0 && !pdf ? [{ id: "open-page", dataUrl: openPage.image }] : undefined;
    const pageBody = openPage?.image && !openPage.text
      ? "اقرأ الصفحة من الصورة. الحروف المتباعدة كلمة واحدة. اشرح واسأل على الكلمة الصحيحة، ومتستخدمش حروف متفرقة."
      : (openPage?.text || "مفيش نص واضح في الصفحة.");
    const pageBit =
      openPage && images.length === 0 && !pdf
        ? `\n\nالصفحة المفتوحة: صفحة ${openPage.page} من «${openPage.name}»${course ? ` في كورس ${course.name}` : ""}.\n${pageBody.slice(0, 6000)}`
        : "";
    const model = [typed || (images.length || pdf || pageBit ? fallback : ""), pdf ? `\n\nنص الملف «${pdf.name}»:\n${pdf.text}` : "", pageBit]
      .join("")
      .trim();
    const display = typed || (pdf ? `ملف: ${pdf.name}` : pageBit ? `صفحة ${openPage?.page} من ${openPage?.name}` : fallback);
    setArmed(null);
    setAction(mode);
    void sendText(model, { display, images: pageShot, fileName: pdf?.name || (pageBit ? openPage?.name : undefined), mode });
  }

  function runTool(id: Mode | "voice" | "visual" | "file") {
    setToolsOpen(false);
    if (id === "voice") {
      void toggleMic();
      return;
    }
    if (id === "visual") {
      void makeVisual();
      return;
    }
    if (id === "file") {
      fileRef.current?.click();
      return;
    }
    const item = ACTIONS.find((entry) => entry.id === id);
    setAction(id);
    const typed = draft.trim();
    const has = typed.length > 0 || images.length > 0 || !!pdf || !!openPage;
    if (!has || !ready || busy) {
      setArmed(item?.label ?? null);
      return;
    }
    submit(id);
  }

  const hideList = listHidden || listCollapsed;

  return (
    <div className="quiet-desk flex h-full min-h-0 w-full min-w-0 flex-1">
      <aside className={hideList ? "hidden" : "hidden w-72 shrink-0 flex-col border-e border-border lg:flex"}>
        <ThreadList
          ready={ready}
          conversations={conversations}
          activeId={activeId}
          onNew={newChat}
          onSelect={selectChat}
          onDelete={deleteChat}
        />
      </aside>
      <section className="flex min-h-0 w-full min-w-0 flex-1 flex-col">
        <header className="safe-top flex flex-col gap-2 border-b border-border px-4 py-3">
          <p className="text-base font-medium leading-snug">{conv?.title ?? "محادثة جديدة"}</p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-border"
              aria-label={listCollapsed ? "افتح المحادثات" : "ضم المحادثات"}
              aria-pressed={listCollapsed}
              onClick={() => {
                setListCollapsed((value) => !value);
                setThreadsOpen(false);
              }}
            >
              {listCollapsed ? <PanelRightOpen className="size-4" aria-hidden="true" /> : <PanelRightClose className="size-4" aria-hidden="true" />}
            </button>
            {hideList ? null : (
              <button type="button" className="h-11 shrink-0 rounded-md border border-border px-3 text-sm lg:hidden" onClick={() => setThreadsOpen(true)}>
                المحادثات
              </button>
            )}
            <button type="button" className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl border border-border px-3 text-sm" onClick={newChat}>
              <SquarePen className="size-4" aria-hidden="true" />
              محادثة جديدة
            </button>
          </div>
        </header>
        <div className="quiet-desk min-h-0 w-full flex-1 overflow-y-auto">
          <div className="flex w-full flex-col gap-6 px-4 py-6 md:px-8">
            {!conv || conv.messages.length === 0 ? (
              <div className="pt-8">
                <p className="text-sm text-muted">شات</p>
                <h1 className="mt-2 text-4xl font-semibold">ابعت الصفحة</h1>
                <p className="mt-3 max-w-lg text-pretty text-muted">
                  صورة كتاب أو سبورة أو خط إيد أو سكرين شوت، أو PDF. هشرح، أستخرج النص لو واضح، وأعمل أسئلة بإجاباتها.
                  {openPage ? ` الصفحة المفتوحة: ${openPage.name}، صفحة ${openPage.page}. اكتب «اشرح الصفحة» من غير ما ترفعها تاني.` : ""}
                </p>
              </div>
            ) : (
              conv.messages.map((message) => (
                <article key={message.id} className="msg-in">
                  {message.role === "user" ? (
                    <div className="read-plain w-full rounded-md px-4 py-3">
                      {message.images?.length ? (
                        <div className="mb-2 flex flex-wrap gap-2">
                          {message.images.map((image) => (
                            <button key={image.id} type="button" className="overflow-hidden rounded-xl" onClick={() => setZoom(image.dataUrl)}>
                              <img src={image.dataUrl} alt="مرفق" className="max-h-48 max-w-full object-cover" />
                            </button>
                          ))}
                        </div>
                      ) : null}
                      {message.fileName ? (
                        <p className="mb-2 inline-flex items-center gap-2 rounded-xl bg-bg px-3 py-1 text-sm">
                          <FileText className="size-4 text-sage" aria-hidden="true" />
                          {message.fileName}
                        </p>
                      ) : null}
                      {message.audioId ? <VoiceNote id={message.audioId} /> : null}
                      {visibleUserText(message) ? <p className="whitespace-pre-wrap">{visibleUserText(message)}</p> : null}
                    </div>
                  ) : (
                    <div>
                      <div className={"explain-sheet rounded-sm px-4 " + (message.unclear ? "border border-danger" : "")}>
                        <p className="explain-title">كشكول</p>
                        {message.unclear ? <p className="text-danger">محتاج صورة أوضح.</p> : null}
                        <RichText text={message.text} ruled />
                      </div>
                      {message.extracted && !isFragmented(message.extracted) ? (
                        <div className="mt-3 rounded-md border border-border p-3">
                          <p className="ink-sub mb-1 text-xs">النص المستخرج</p>
                          <p className="ink-copy whitespace-pre-wrap text-sm">{message.extracted}</p>
                        </div>
                      ) : null}
                      {message.translation ? <p className="mt-3 whitespace-pre-wrap text-sm text-muted">{message.translation}</p> : null}
                      {message.quiz?.length ? (
                        <QuizList
                          message={message}
                          onPick={(questionId, choice) => {
                            if (conv) pickAnswer(conv.id, message.id, questionId, choice);
                          }}
                        />
                      ) : null}
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button type="button" className="inline-flex h-10 items-center gap-1 text-sm text-muted" onClick={() => void onTranslate(message)} disabled={busy}>
                          <Languages className="size-4" aria-hidden="true" />
                          ترجمة عربي/إنجليزي
                        </button>
                        <button type="button" className="inline-flex h-10 items-center gap-1 text-sm text-muted" onClick={() => onSave(message.id)}>
                          <BookmarkPlus className="size-4" aria-hidden="true" />
                          احفظ كنوت
                        </button>
                        {message.quiz?.length ? (
                          <button type="button" className="inline-flex h-10 items-center gap-1 text-sm text-muted" onClick={() => onCards(message)}>
                            <Layers className="size-4" aria-hidden="true" />
                            حوّل الأسئلة لبطاقات
                          </button>
                        ) : null}
                      </div>
                    </div>
                  )}
                </article>
              ))
            )}
            {showPending ? <p className="shimmer text-sm font-medium">بيقرأ ويشرح…</p> : null}
            {flash ? <p className="text-sm">{flash}</p> : null}
            <div ref={bottomRef} />
          </div>
        </div>
        <div className="px-3 pb-3">
          {error ? <p className="mb-2 w-full px-1 text-sm text-danger">{error}</p> : null}
          <div className="read-plain w-full rounded-md border border-border p-2">
            {images.length > 0 || pdf ? (
              <div className="flex flex-wrap gap-2 px-1 pt-1">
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
                {pdf ? (
                  <div className="inline-flex h-16 items-center gap-2 rounded-xl border border-border px-3 text-sm">
                    <FileText className="size-4 text-sage" aria-hidden="true" />
                    <span className="max-w-40 truncate">{pdf.name}</span>
                    <button type="button" aria-label="شيل الملف" onClick={() => setPdf(null)}>
                      <X className="size-3.5" />
                    </button>
                  </div>
                ) : null}
              </div>
            ) : null}
            {armed ? <p className="px-2 pt-1 text-xs text-muted">الرسالة الجاية: {armed}</p> : null}
            <div className="flex items-end gap-2 pt-2">
              <button
                ref={plusRef}
                type="button"
                className={"inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md " + (recording ? "text-danger" : "")}
                aria-label={recording ? "وقف التسجيل" : "أدوات"}
                aria-expanded={toolsOpen}
                disabled={!ready || busy}
                onClick={() => (recording ? void toggleMic() : setToolsOpen((open) => !open))}
              >
                {recording ? <Mic className="size-5" /> : <Plus className="size-5" />}
              </button>
              <textarea
                value={draft}
                rows={1}
                placeholder="اكتب سؤالك، أو أرفق صورة…"
                aria-label="رسالتك"
                disabled={!ready || busy}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    if (canSend) submit();
                  }
                }}
                className="max-h-36 min-h-11 flex-1 resize-none bg-transparent px-1 py-2 text-base outline-none placeholder:text-subtle"
              />
              <button
                type="button"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-paper text-ink disabled:opacity-40"
                aria-label="ابعت"
                disabled={!canSend}
                onClick={() => submit()}
              >
                <ArrowUp className="size-5" />
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*,application/pdf"
                multiple
                className="sr-only"
                onChange={(event) => void onFiles(event.target.files)}
              />
            </div>
          </div>
        </div>
      </section>
      {threadsOpen && !hideList ? (
        <div className="fixed inset-0 z-30 bg-[var(--color-sheet)] lg:hidden">
          <ThreadList
            ready={ready}
            conversations={conversations}
            activeId={activeId}
            onNew={() => {
              newChat();
              setThreadsOpen(false);
            }}
            onSelect={(id) => {
              selectChat(id);
              setThreadsOpen(false);
            }}
            onDelete={deleteChat}
            onClose={() => setThreadsOpen(false)}
          />
        </div>
      ) : null}
      {zoom ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-fg/80 p-4" onClick={() => setZoom(null)}>
          <img src={zoom} alt="الصورة مكبرة" className="max-h-full max-w-full object-contain" />
        </div>
      ) : null}
      {toolsOpen && plusRef.current ? (
        <KashkoolMenu
          anchor={plusRef.current}
          label="أدوات الشات"
          onClose={() => setToolsOpen(false)}
          groups={[
            {
              title: "أدوات الشات",
              items: [
                { id: "explain", label: "اشرح", Icon: BookOpen, onSelect: () => runTool("explain") },
                { id: "summary", label: "لخّص", Icon: List, onSelect: () => runTool("summary") },
                { id: "quiz", label: "اعمل أسئلة", Icon: CircleHelp, onSelect: () => runTool("quiz") },
                { id: "cards", label: "اعمل بطاقات", Icon: Layers, onSelect: () => runTool("cards") },
                { id: "translate", label: "ترجم", Icon: Languages, onSelect: () => runTool("translate") },
                { id: "voice", label: "صوت", Icon: Mic, onSelect: () => runTool("voice") },
                { id: "visual", label: "رسمة", Icon: Shapes, onSelect: () => runTool("visual") },
                { id: "file", label: "أرفق صورة", Icon: ImagePlus, onSelect: () => runTool("file") },
              ],
            },
            {
              title: "الحفظ",
              items: [
                {
                  id: "save-last",
                  label: "احفظ آخر رسالة كنوت",
                  Icon: BookmarkPlus,
                  onSelect: () => {
                    const last = [...(conv?.messages ?? [])].reverse().find((message) => message.role === "assistant") ?? conv?.messages.at(-1);
                    if (!conv || !last) {
                      setFlash("مفيش رسالة تتحفظ");
                      return;
                    }
                    const chatId = conv.id;
                    const messageId = last.id;
                    gate(() => {
                      const id = saveMessageAsNote(chatId, messageId);
                      setFlash(id ? "آخر رسالة اتحفظت كنوت" : "متحفظتش");
                    });
                  },
                },
                {
                  id: "save-all",
                  label: "احفظ الشات كله كنوت",
                  Icon: NotebookPen,
                  onSelect: () => {
                    if (!conv || conv.messages.length === 0) {
                      setFlash("مفيش شات يتحفظ");
                      return;
                    }
                    const chatId = conv.id;
                    gate(() => {
                      const id = saveChatAsNote(chatId);
                      setFlash(id ? "الشات كله اتحفظ كنوت" : "متحفظش");
                    });
                  },
                },
              ],
            },
          ]}
        />
      ) : null}
      <SheetGate
        open={afterSheet !== null}
        confirmLabel="احفظ"
        onClose={() => setAfterSheet(null)}
        onConfirm={() => {
          const action = afterSheet;
          setAfterSheet(null);
          action?.();
        }}
      />
    </div>
  );
}

function ThreadList({
  ready,
  conversations,
  activeId,
  onNew,
  onSelect,
  onDelete,
  onClose,
}: {
  ready: boolean;
  conversations: { id: string; title: string; updatedAt: number }[];
  activeId: string | null;
  onNew: () => void;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onClose?: () => void;
}) {
  const sorted = [...conversations].sort((a, b) => b.updatedAt - a.updatedAt);
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="safe-top flex items-center gap-2 border-b border-border px-3 py-3">
        <h2 className="text-sm font-semibold">المحادثات</h2>
        <div className="flex-1" />
        {onClose ? (
          <button type="button" className="h-11 px-2 text-sm" onClick={onClose}>
            إغلاق
          </button>
        ) : null}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {sorted.map((chat) => (
          <div key={chat.id} className="mb-1 flex items-center">
            <button
              type="button"
              className={"flex min-h-11 min-w-0 flex-1 items-center rounded-xl px-3 text-start text-sm " + (chat.id === activeId ? "bg-sage-soft text-fg" : "text-muted hover:bg-bg-subtle")}
              onClick={() => onSelect(chat.id)}
            >
              <span className="truncate">{ready ? chat.title : "محادثة"}</span>
            </button>
            <ConfirmDelete label="امسح المحادثة" onDelete={() => onDelete(chat.id)} />
          </div>
        ))}
      </div>
      <div className="p-2">
        <button type="button" className="h-11 w-full rounded-xl bg-paper text-sm font-medium text-ink" onClick={onNew}>
          محادثة جديدة
        </button>
      </div>
    </div>
  );
}

function QuizList({ message, onPick }: { message: StudyMessage; onPick: (questionId: string, choice: number) => void }) {
  const questions = message.quiz ?? [];
  const picks = message.picks ?? {};
  return (
    <div className="mt-4 flex flex-col gap-4">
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
                    className={"min-h-11 rounded-xl border px-3 py-2 text-start text-sm " + tone}
                    onClick={() => onPick(question.id, choiceIndex)}
                  >
                    <span className="text-muted">{LETTERS[choiceIndex] ?? choiceIndex + 1}. </span>
                    {choice}
                  </button>
                );
              })}
            </div>
            {revealed ? <p className="mt-3 text-sm text-muted">الإجابة: {question.choices[question.answer]}{question.why ? ` — ${question.why}` : ""}</p> : null}
          </div>
        );
      })}
    </div>
  );
}