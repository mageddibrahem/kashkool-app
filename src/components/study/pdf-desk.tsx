import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { BookOpen, ChartColumn, Circle, Clock3, GitBranch, Highlighter, Languages, Layers, List, PenLine, Pin, Plus, Search, Trash2, Underline } from "lucide-react";
import { KashkoolMenu } from "@/components/study/kashkool-menu";
import { PdfSheet, type PageRect } from "@/components/study/pdf-sheet";
import { RichText } from "@/components/study/rich-text";
import { askStudy, translateText } from "@/lib/study/ask";
import { renderVisual, type VisualDraft } from "@/lib/study/drawing";
import { openPdf, plainPdfText } from "@/lib/study/pdf-text";
import { useStudy } from "@/lib/study/store";
import type { PageMarkKind, SavedFile } from "@/lib/study/types";

export function PdfDesk({ file, data, initialPage = 1 }: { file: SavedFile; data: ArrayBuffer; initialPage?: number }) {
  const pins = useStudy((s) => s.pins);
  const fileChats = useStudy((s) => s.fileChats);
  const pinPage = useStudy((s) => s.pinPage);
  const appendFileChat = useStudy((s) => s.appendFileChat);
  const addCards = useStudy((s) => s.addCards);
  const addDrawing = useStudy((s) => s.addDrawing);
  const addPageMark = useStudy((s) => s.addPageMark);
  const removePageMark = useStudy((s) => s.removePageMark);
  const pageMarks = useStudy((s) => s.pageMarks);
  const setOpenPage = useStudy((s) => s.setOpenPage);
  const setSettings = useStudy((s) => s.setSettings);
  const docRef = useRef<PDFDocumentProxy | null>(null);
  const [page, setPage] = useState(initialPage);
  const [count, setCount] = useState(1);
  const [ready, setReady] = useState(0);
  const [text, setText] = useState("");
  const [markMenu, setMarkMenu] = useState<{ id: string; x: number; y: number } | null>(null);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [cardNote, setCardNote] = useState("");
  const [toolsOpen, setToolsOpen] = useState(false);
  const [selection, setSelection] = useState<{ text: string; rects: PageRect[]; x: number; y: number } | null>(null);
  const plusRef = useRef<HTMLButtonElement>(null);
  const chatRef = useRef<HTMLDivElement>(null);

  const pin = pins.find((item) => item.fileId === file.id && item.page === page) ?? null;
  const messages = (fileChats.find((chat) => chat.fileId === file.id)?.messages ?? []).filter((message) => message.page === page);
  const marks = pageMarks.filter((mark) => mark.fileId === file.id && mark.page === page);
  const lastReply = [...messages].reverse().find((message) => message.role === "assistant");

  useEffect(() => {
    let cancelled = false;
    void openPdf(data).then((doc) => {
      if (cancelled) return;
      docRef.current = doc;
      setCount(doc.numPages);
      setPage(Math.min(Math.max(1, initialPage), doc.numPages));
      setReady((value) => value + 1);
    });
    return () => {
      cancelled = true;
    };
  }, [data, initialPage]);

  useEffect(() => {
    setOpenPage({ fileId: file.id, name: file.name, page, text, courseId: file.courseId });
  }, [file.id, file.name, file.courseId, page, text, setOpenPage]);

  useEffect(() => {
    const current = useStudy.getState().settings.lastPdf;
    if (current?.fileId === file.id && current.page === page) return;
    setSettings({ lastPdf: { fileId: file.id, page, name: file.name } });
  }, [file.id, file.name, page, setSettings]);

  useEffect(() => {
    return () => setOpenPage(null);
  }, [setOpenPage]);

  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight });
  }, [messages.length, busy]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target;
      if (target instanceof HTMLElement && target.closest("input, textarea, [contenteditable='true']")) return;
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setPage((value) => Math.max(1, value - 1));
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        setPage((value) => Math.min(count, value + 1));
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [count]);

  function turn(dir: -1 | 1) {
    setPage((value) => Math.min(count, Math.max(1, value + dir)));
  }

  async function send() {
    const question = draft.trim();
    if (!question || busy) return;
    setDraft("");
    setBusy(true);
    setError("");
    appendFileChat(file.id, { id: crypto.randomUUID(), role: "user", text: question, page });
    try {
      const source = await pageSource();
      const prompt = source
        ? `${source.prompt}\n\nسؤال الطالب: ${question}`
        : `دي صفحة ${page} من «${file.name}».\nسؤال الطالب: ${question}`;
      const result = await askStudy({ data: { mode: "explain", messages: [{ role: "user", text: prompt }], images: source?.images ?? [] } });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      appendFileChat(file.id, { id: crypto.randomUUID(), role: "assistant", text: result.text, page });
    } catch {
      setError("الشرح وقف. جرّب تاني.");
    } finally {
      setBusy(false);
    }
  }

  async function pageSource(): Promise<{ prompt: string; images: string[] } | null> {
    const body = text.trim();
    if (!body) return { prompt: `دي صفحة ${page} من «${file.name}». الطالب سأل من غير ما يحدد كلام في الملف.`, images: [] };
    return { prompt: `دي صفحة ${page} من «${file.name}».\nالنص المتحدد من العارض:\n${body}`, images: [] };
  }

  async function fileSource(): Promise<{ prompt: string; images: string[] } | null> {
    const doc = docRef.current;
    if (!doc) return null;
    const chunks: string[] = [];
    const last = Math.min(doc.numPages, 12);
    for (let index = 1; index <= last; index += 1) {
      const pdfPage = await doc.getPage(index);
      const body = plainPdfText((await pdfPage.getTextContent()).items);
      if (body) chunks.push(`صفحة ${index}:\n${body}`);
    }
    const joined = chunks.join("\n\n").slice(0, 12000);
    if (!joined) return null;
    return { prompt: `الملف «${file.name}».\n${joined}`, images: [] };
  }

  async function runScoped(scope: "page" | "file", action: "explain" | "summary" | "cards" | "visual", visualKind?: VisualDraft["kind"]) {
    if (busy) return;
    setBusy(true);
    setError("");
    setCardNote("");
    const where = scope === "file" ? "الملف" : "الصفحة";
    const kindName = visualKind === "chart" ? "رسم بياني" : visualKind === "timeline" ? "محاور زمنية" : visualKind === "tree" ? "تفرع شجري" : visualKind === "illustration" ? "رسم توضيحي" : "";
    const label = action === "explain" ? `اشرح ${where}` : action === "summary" ? `لخّص ${where}` : action === "cards" ? `اعمل بطاقات من ${where}` : `اعمل ${kindName} من ${where}`;
    appendFileChat(file.id, { id: crypto.randomUUID(), role: "user", text: label, page });
    try {
      const source = scope === "file" ? await fileSource() : await pageSource();
      if (!source) {
        const note = scope === "file" ? "الملف مش واضح. افتح صفحات فيها كتابة أو صورة أوضح." : "الصفحة مش واضحة. افتح صفحة فيها كتابة أو صورة أوضح.";
        appendFileChat(file.id, { id: crypto.randomUUID(), role: "assistant", text: note, page });
        setError(note);
        return;
      }
      if (action === "cards") {
        const result = await askStudy({
          data: { mode: "cards", messages: [{ role: "user", text: `${source.prompt}\n\nاعمل بطاقات سؤال وجواب.` }], images: source.images },
        });
        if (!result.ok) {
          setError(result.error);
          return;
        }
        if (!result.cards?.length) {
          setError("مطلعش بطاقات.");
          return;
        }
        addCards(result.cards, file.courseId, file.id);
        const note = `اتعملت ${result.cards.length} بطاقة للمحاضرة دي.`;
        setCardNote(note);
        appendFileChat(file.id, { id: crypto.randomUUID(), role: "assistant", text: note, page });
        return;
      }
      const ask =
        action === "explain"
          ? `${source.prompt}\n\nاشرح شرح مذاكرة واضح.`
          : action === "summary"
            ? `${source.prompt}\n\nلخّص في نقاط مذاكرة قصيرة.`
            : `${source.prompt}\n\nاعمل شكل واحد. kind المطلوب: ${visualKind}. عبّي حقول النوع ده.`;
      const result = await askStudy({
        data: { mode: action === "visual" ? "visual" : action, messages: [{ role: "user", text: ask }], images: source.images },
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      if (action === "visual") {
        if (!result.visual) {
          const note = "مطلعش رسمة.";
          appendFileChat(file.id, { id: crypto.randomUUID(), role: "assistant", text: note, page });
          setError(note);
          return;
        }
        const visual = { ...result.visual, kind: visualKind ?? result.visual.kind };
        const svg = renderVisual(visual);
        addDrawing({
          id: crypto.randomUUID(),
          title: visual.title,
          kind: visual.kind,
          svg,
          courseId: file.courseId,
          fileId: file.id,
          createdAt: Date.now(),
        });
        const saved = "اتحفظت في رسومات المحاضرة.";
        appendFileChat(file.id, { id: crypto.randomUUID(), role: "assistant", text: `${visual.title}\n${saved}`, page, svg });
        return;
      }
      appendFileChat(file.id, { id: crypto.randomUUID(), role: "assistant", text: result.text, page });
    } catch {
      setError("الطلب وقف. جرّب تاني.");
    } finally {
      setBusy(false);
    }
  }

  function fold(value: string) {
    return value.toLowerCase().replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");
  }

  async function searchFile(phrase: string) {
    const doc = docRef.current;
    const needle = fold(phrase).replace(/\s+/g, " ").trim();
    if (!doc || needle.length < 2) return "حدد كلمة أوضح.";
    const hits: string[] = [];
    const last = Math.min(doc.numPages, 40);
    for (let index = 1; index <= last && hits.length < 8; index += 1) {
      const pdfPage = await doc.getPage(index);
      const body = plainPdfText((await pdfPage.getTextContent()).items);
      const at = fold(body).indexOf(needle);
      if (at < 0) continue;
      const start = Math.max(0, at - 28);
      hits.push(`صفحة ${index}: ${body.slice(start, start + needle.length + 56).replace(/\s+/g, " ")}`);
    }
    return hits.length ? hits.join("\n\n") : "ملقتش الكلام ده في الملف.";
  }

  async function runSelection(kind: "translate" | "explain" | "quiz" | "draw" | "search" | PageMarkKind) {
    const picked = selection;
    setSelection(null);
    if (!picked || busy) return;
    if (kind === "marker" || kind === "underline" || kind === "circle") {
      addPageMark({
        id: crypto.randomUUID(),
        fileId: file.id,
        page,
        kind,
        text: picked.text,
        rects: picked.rects,
      });
      return;
    }
    const cleaned = picked.text.replace(/\s+/g, " ").trim();
    const label = kind === "translate" ? "ترجم" : kind === "explain" ? "اشرح" : kind === "quiz" ? "اعمل أسئلة" : kind === "draw" ? "اشرح بالرسم" : "ابحث";
    appendFileChat(file.id, { id: crypto.randomUUID(), role: "user", text: `${label}: ${cleaned}`, page });
    setBusy(true);
    setError("");
    try {
      if (kind === "search") {
        appendFileChat(file.id, { id: crypto.randomUUID(), role: "assistant", text: await searchFile(cleaned), page });
        return;
      }
      if (kind === "translate") {
        const arabic = (cleaned.match(/[\u0600-\u06FF]/g) ?? []).length;
        const latin = (cleaned.match(/[A-Za-z]/g) ?? []).length;
        const from = arabic >= latin ? "ar" : "en";
        const to = from === "ar" ? "en" : "ar";
        const result = await translateText({ data: { text: cleaned, from, to } });
        appendFileChat(file.id, { id: crypto.randomUUID(), role: "assistant", text: result.ok ? result.text : result.error, page });
        if (!result.ok) setError(result.error);
        return;
      }
      const ask =
        kind === "explain"
          ? `اشرح القطعة دي من صفحة ${page} شرح مذاكرة واضح. النص جاي من تحديد العارض زي ما هو:\n${cleaned}`
          : kind === "quiz"
            ? `اعمل أسئلة اختيار من متعدد على النص ده زي ما هو:\n${cleaned}`
            : `اشرح القطعة دي برسمة توضيحية واحدة. kind المطلوب: illustration.\n${cleaned}`;
      const result = await askStudy({
        data: { mode: kind === "draw" ? "visual" : kind === "quiz" ? "quiz" : "explain", messages: [{ role: "user", text: ask }], images: [] },
      });
      if (!result.ok) {
        setError(result.error);
        appendFileChat(file.id, { id: crypto.randomUUID(), role: "assistant", text: result.error, page });
        return;
      }
      if (kind === "draw" && result.visual) {
        const visual = { ...result.visual, kind: "illustration" as const };
        const svg = renderVisual(visual);
        addDrawing({ id: crypto.randomUUID(), title: visual.title, kind: visual.kind, svg, courseId: file.courseId, fileId: file.id, createdAt: Date.now() });
        appendFileChat(file.id, { id: crypto.randomUUID(), role: "assistant", text: visual.title, page, svg });
        return;
      }
      if (kind === "quiz" && result.quiz?.length) {
        const text = result.quiz
          .map((question, index) => `${index + 1}. ${question.prompt}\n${question.choices.map((choice, choiceIndex) => `${choiceIndex + 1}) ${choice}`).join("\n")}\nالإجابة: ${question.choices[question.answer] ?? ""}${question.why ? `\n${question.why}` : ""}`)
          .join("\n\n");
        appendFileChat(file.id, { id: crypto.randomUUID(), role: "assistant", text, page });
        return;
      }
      appendFileChat(file.id, { id: crypto.randomUUID(), role: "assistant", text: result.text || "مفيش نتيجة.", page });
    } catch {
      setError("الطلب وقف. جرّب تاني.");
    } finally {
      setBusy(false);
    }
  }

  const shownDoc = ready ? docRef.current : null;

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col md:flex-row" dir="ltr">
      <aside dir="rtl" className="quiet-desk order-2 flex min-h-52 w-full shrink-0 flex-col border-t border-border md:order-1 md:min-h-0 md:w-96 md:border-e md:border-t-0">
        <div className="border-b border-border px-3 py-3">
          <p className="explain-title text-base">شات الصفحة</p>
        </div>
        <div ref={chatRef} className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
          {messages.length === 0 ? <p className="text-sm text-muted">حدد كلام في الصفحة واضغط كليك يمين. أو اسأل من تحت.</p> : null}
          {messages.map((message) =>
              <div key={message.id} className="mb-3">
                {message.role === "assistant" ? (
                  <div className="explain-sheet rounded-sm px-3">
                    <p className="explain-title">شرح</p>
                    <RichText text={message.text} ruled />
                  </div>
                ) : (
                  <p className="ink-copy px-1 text-sm">{message.text}</p>
                )}
                {message.svg ? <div className="drawing-slot" dangerouslySetInnerHTML={{ __html: message.svg }} /> : null}
              </div>
          )}
          {busy ? <p className="shimmer text-sm">بيشتغل على الصفحة…</p> : null}
          {cardNote ? <p className="ink-copy text-sm">{cardNote}</p> : null}
          {error ? <p className="text-sm text-danger">{error}</p> : null}
        </div>
        <div className="border-t border-border p-2">
          <div className="mb-2">
            <button
              ref={plusRef}
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-border"
              aria-label="أدوات الصفحة"
              aria-expanded={toolsOpen}
              disabled={busy}
              onClick={() => setToolsOpen((open) => !open)}
            >
              <Plus className="size-5" aria-hidden="true" />
            </button>
          </div>
          <div className="flex gap-2">
            <textarea
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="اسأل على الصفحة"
              aria-label="سؤال الصفحة"
              rows={2}
              className="min-h-11 flex-1 resize-none rounded-2xl border border-border bg-bg px-3 py-2 text-sm outline-none"
            />
            <button type="button" className="h-11 rounded-xl bg-paper px-3 text-sm font-medium text-ink disabled:opacity-40" disabled={busy || !draft.trim()} onClick={() => void send()}>
              ابعت
            </button>
          </div>
        </div>
      </aside>
      <div dir="rtl" className="order-1 flex min-h-0 min-w-0 flex-1 flex-col md:order-2">
        <div className="bar-row border-b border-border px-3 py-2">
          <button type="button" className="h-11 rounded-xl px-3 text-sm disabled:opacity-40" disabled={page <= 1} onClick={() => turn(-1)}>
            السابق
          </button>
          <p className="flex-1 text-center text-sm tabular-nums">
            صفحة {page} / {count}
          </p>
          <button type="button" className="h-11 rounded-xl px-3 text-sm disabled:opacity-40" disabled={page >= count} onClick={() => turn(1)}>
            التالي
          </button>
        </div>
        {pin ? (
          <div className="read-plain border-b border-border px-4 py-3">
            <p className="text-xs font-medium">شرح مثبت على الصفحة دي</p>
            <p className="mt-1 whitespace-pre-wrap text-sm">{pin.text}</p>
          </div>
        ) : null}
        <div className="relative min-h-0 flex-1 bg-[var(--color-quiet)]">
          {shownDoc ? (
            <PdfSheet
              doc={shownDoc}
              page={page}
              marks={marks}
              onPage={setPage}
              onSwipe={turn}
              onLiveText={setText}
              onTextMenu={(payload) => setSelection(payload)}
              onMarkMenu={setMarkMenu}
            />
          ) : (
            <p className="py-10 text-center text-sm">بيفتح الملف…</p>
          )}
        </div>
      </div>
      {toolsOpen && plusRef.current ? (
        <KashkoolMenu
          anchor={plusRef.current}
          label="أدوات الصفحة"
          onClose={() => setToolsOpen(false)}
          groups={[
            {
              title: "الصفحة",
              items: [
                { id: "explain", label: "اشرح", Icon: BookOpen, onSelect: () => void runScoped("page", "explain") },
                { id: "summary", label: "لخّص", Icon: List, onSelect: () => void runScoped("page", "summary") },
                { id: "cards", label: "اعمل بطاقات", Icon: Layers, onSelect: () => void runScoped("page", "cards") },
                { id: "pin", label: "ثبّت الشرح", Icon: Pin, onSelect: () => { if (lastReply) pinPage(file.id, page, lastReply.text); } },
                { id: "chart", label: "رسم بياني", Icon: ChartColumn, onSelect: () => void runScoped("page", "visual", "chart") },
                { id: "timeline", label: "محاور زمنية", Icon: Clock3, onSelect: () => void runScoped("page", "visual", "timeline") },
                { id: "tree", label: "تفرع شجري", Icon: GitBranch, onSelect: () => void runScoped("page", "visual", "tree") },
                { id: "illustration", label: "رسم توضيحي", Icon: PenLine, onSelect: () => void runScoped("page", "visual", "illustration") },
              ],
            },
            {
              title: "الملف",
              items: [
                { id: "file-summary", label: "لخّص", Icon: List, onSelect: () => void runScoped("file", "summary") },
                { id: "file-cards", label: "اعمل بطاقات", Icon: Layers, onSelect: () => void runScoped("file", "cards") },
                { id: "file-chart", label: "رسم بياني", Icon: ChartColumn, onSelect: () => void runScoped("file", "visual", "chart") },
                { id: "file-timeline", label: "محاور زمنية", Icon: Clock3, onSelect: () => void runScoped("file", "visual", "timeline") },
                { id: "file-tree", label: "تفرع شجري", Icon: GitBranch, onSelect: () => void runScoped("file", "visual", "tree") },
                { id: "file-illustration", label: "رسم توضيحي", Icon: PenLine, onSelect: () => void runScoped("file", "visual", "illustration") },
              ],
            },
          ]}
        />
      ) : null}
      {markMenu ? (
        <KashkoolMenu
          anchor={{ x: markMenu.x, y: markMenu.y }}
          label="التحديد"
          onClose={() => setMarkMenu(null)}
          groups={[
            {
              items: [
                {
                  id: "remove",
                  label: "شيل",
                  Icon: Trash2,
                  onSelect: () => removePageMark(markMenu.id),
                },
              ],
            },
          ]}
        />
      ) : null}
      {selection ? (
        <KashkoolMenu
          anchor={{ x: selection.x, y: selection.y }}
          label="الكلام المحدد"
          onClose={() => setSelection(null)}
          groups={[
            {
              items: [
                { id: "translate", label: "ترجم", Icon: Languages, onSelect: () => void runSelection("translate") },
                { id: "explain", label: "اشرح", Icon: BookOpen, onSelect: () => void runSelection("explain") },
                { id: "quiz", label: "اعمل أسئلة", Icon: List, onSelect: () => void runSelection("quiz") },
                { id: "draw", label: "اشرح بالرسم", Icon: PenLine, onSelect: () => void runSelection("draw") },
                { id: "search", label: "ابحث", Icon: Search, onSelect: () => void runSelection("search") },
                { id: "marker", label: "ماركر", Icon: Highlighter, onSelect: () => void runSelection("marker") },
                { id: "underline", label: "خط تحت", Icon: Underline, onSelect: () => void runSelection("underline") },
                { id: "circle", label: "دايرة", Icon: Circle, onSelect: () => void runSelection("circle") },
              ],
            },
          ]}
        />
      ) : null}
    </div>
  );
}