import { useEffect, useMemo, useRef, useState } from "react";
import { FolderOpen, Pencil, Plus, Trash2, X } from "lucide-react";
import { COURSE_INKS, COURSE_MARKS, CourseGlyph, foldName } from "@/components/study/course-mark";
import { KashkoolMenu } from "@/components/study/kashkool-menu";
import { getBlob } from "@/lib/study/idb";
import { compressImage } from "@/lib/study/images";
import { readPdfForAsk } from "@/lib/study/pdf-text";
import { PdfDesk } from "@/components/study/pdf-desk";
import { useStudy } from "@/lib/study/store";
import type { CardEase, CourseInk, CourseMark, SavedFile, StudyImage } from "@/lib/study/types";

function formatSize(size: number): string {
  if (size < 1024) return `${size} بايت`;
  if (size < 1024 * 1024) return `${Math.round(size / 1024)} ك.ب`;
  return `${(size / (1024 * 1024)).toFixed(1)} م.ب`;
}

function sortFiles(list: SavedFile[]) {
  return [...list].sort((a, b) => {
    const ao = typeof a.order === "number" ? a.order : null;
    const bo = typeof b.order === "number" ? b.order : null;
    if (ao !== null && bo !== null && ao !== bo) return ao - bo;
    if (ao !== null && bo === null) return -1;
    if (ao === null && bo !== null) return 1;
    return a.addedAt - b.addedAt;
  });
}

type Point = { x: number; y: number };
type LookDraft = { id: string | null; name: string; mark: CourseMark; color: CourseInk; anchor: HTMLElement | Point };

export function FilesPane({
  onAskPdf,
  onAskImage,
  focusId,
  jump,
  homeToken,
}: {
  onAskPdf: (name: string, text: string, images?: StudyImage[]) => void;
  onAskImage: (name: string, images: StudyImage[]) => void;
  focusId?: string | null;
  jump?: { token: number; fileId?: string; page?: number; courseId?: string } | null;
  homeToken?: number;
}) {
  const files = useStudy((s) => s.files);
  const cards = useStudy((s) => s.cards);
  const drawings = useStudy((s) => s.drawings);
  const courses = useStudy((s) => s.courses);
  const addFile = useStudy((s) => s.addFile);
  const deleteFile = useStudy((s) => s.deleteFile);
  const updateFile = useStudy((s) => s.updateFile);
  const reorderFiles = useStudy((s) => s.reorderFiles);
  const addCourse = useStudy((s) => s.addCourse);
  const updateCourse = useStudy((s) => s.updateCourse);
  const deleteCourse = useStudy((s) => s.deleteCourse);
  const setCardEase = useStudy((s) => s.setCardEase);
  const setError = useStudy((s) => s.setError);
  const error = useStudy((s) => s.error);
  const settings = useStudy((s) => s.settings);
  const setSettings = useStudy((s) => s.setSettings);
  const inputRef = useRef<HTMLInputElement>(null);
  const plusRef = useRef<HTMLButtonElement>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [pdfData, setPdfData] = useState<ArrayBuffer | null>(null);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [courseId, setCourseId] = useState<string | "all" | "loose">("all");
  const [startPage, setStartPage] = useState(1);
  const [prompt, setPrompt] = useState<{ front: string; back: string } | null>(null);
  const [shown, setShown] = useState(false);
  const [query, setQuery] = useState("");
  const [cardMenu, setCardMenu] = useState<{ id: string; x: number; y: number } | null>(null);
  const [confirm, setConfirm] = useState<{ kind: "course" | "file"; id: string; x: number; y: number } | null>(null);
  const [fileMenu, setFileMenu] = useState<{ id: string; x: number; y: number } | null>(null);
  const [draft, setDraft] = useState<LookDraft | null>(null);
  const [slot, setSlot] = useState<{ id: string; kind: "draw" | "cards" } | null>(null);
  const [openDraw, setOpenDraw] = useState<string | null>(null);
  const [flipId, setFlipId] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [live, setLive] = useState<string[] | null>(null);
  const liveRef = useRef<string[]>([]);
  const press = useRef<{ id: string; x: number; y: number; held: boolean; mouse: boolean; ids: string[] } | null>(null);
  const pointerKind = useRef("mouse");
  const dragged = useRef(false);
  const justHeld = useRef(false);
  const timer = useRef<number>(0);

  const open = files.find((file) => file.id === openId) ?? null;
  const course = courses.find((item) => item.id === courseId) ?? null;
  const loose = files.some((file) => !file.courseId);

  const sorted = useMemo(() => {
    const mine = files.filter((file) => {
      if (courseId === "all") return false;
      if (courseId === "loose") return !file.courseId;
      return file.courseId === courseId;
    });
    return sortFiles(mine);
  }, [files, courseId]);

  const rows = useMemo(() => {
    if (!live) return sorted;
    const byId = new Map(sorted.map((file) => [file.id, file]));
    return live.map((id) => byId.get(id)).filter((file): file is SavedFile => !!file);
  }, [live, sorted]);

  const folded = foldName(query);
  const shownCourses = courses.filter((item) => !folded || foldName(item.name).includes(folded));

  useEffect(() => {
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [url]);

  async function saveList(list: FileList | null) {
    if (!list?.length) return;
    const target = courseId === "all" || courseId === "loose" ? undefined : courseId;
    for (const file of [...list]) {
      await addFile(file, target);
    }
    if (inputRef.current) inputRef.current.value = "";
  }

  async function view(file: SavedFile, page = 1) {
    const blob = await getBlob(file.id);
    if (!blob) {
      setError("الملف مش موجود على الجهاز.");
      return;
    }
    if (url) URL.revokeObjectURL(url);
    const next = URL.createObjectURL(blob);
    setUrl(next);
    setOpenId(file.id);
    setStartPage(page);
    const isPdf = file.mime === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    setPdfData(isPdf ? await blob.arrayBuffer() : null);
  }

  useEffect(() => {
    if (!focusId) return;
    if (courses.some((item) => item.id === focusId)) {
      setCourseId(focusId);
      return;
    }
    const file = files.find((item) => item.id === focusId);
    if (!file) return;
    if (file.courseId) setCourseId(file.courseId);
    else setCourseId("loose");
    void view(file);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusId]);

  useEffect(() => {
    if (!jump) return;
    if (jump.courseId) setCourseId(jump.courseId);
    if (!jump.fileId) return;
    const file = files.find((item) => item.id === jump.fileId);
    if (!file) return;
    if (file.courseId) setCourseId(file.courseId);
    void view(file, jump.page || 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jump]);

  useEffect(() => {
    if (!homeToken) return;
    setOpenId(null);
    setUrl((current) => {
      if (current) URL.revokeObjectURL(current);
      return null;
    });
    setPdfData(null);
    setCourseId("all");
  }, [homeToken]);

  useEffect(() => {
    if (courseId === "all" || courseId === "loose") {
      setPrompt(null);
      return;
    }
    const current = useStudy.getState().settings;
    setSettings({ courseOpened: { ...(current.courseOpened ?? {}), [courseId]: Date.now() } });
    if (!current.hardPrompt) {
      setPrompt(null);
      return;
    }
    const mine = useStudy.getState().cards.filter((card) => card.courseId === courseId && card.ease !== "easy");
    const hard = mine.find((card) => card.ease === "hard") ?? mine[0];
    setShown(false);
    setPrompt(hard ? { front: hard.front, back: hard.back } : null);
  }, [courseId, setSettings]);

  useEffect(() => {
    function onMove(event: PointerEvent) {
      const current = press.current;
      if (!current) return;
      const dx = event.clientX - current.x;
      const dy = event.clientY - current.y;
      if (!current.held) {
        const dist = dx * dx + dy * dy;
        if (current.mouse && dist > 64) {
          current.held = true;
          window.clearTimeout(timer.current);
          liveRef.current = current.ids;
          setLive(current.ids);
          setDragId(current.id);
        } else if (!current.mouse && dist > 81) {
          window.clearTimeout(timer.current);
          press.current = null;
        }
        return;
      }
      event.preventDefault();
      const nodes = document.querySelectorAll<HTMLElement>("[data-file-id]");
      let overId: string | null = null;
      for (const node of nodes) {
        const rect = node.getBoundingClientRect();
        if (event.clientY >= rect.top && event.clientY <= rect.bottom) {
          overId = node.dataset.fileId ?? null;
          break;
        }
      }
      if (!overId || overId === current.id) return;
      const next = liveRef.current.slice();
      const from = next.indexOf(current.id);
      const to = next.indexOf(overId);
      if (from < 0 || to < 0 || from === to) return;
      next.splice(from, 1);
      next.splice(to, 0, current.id);
      dragged.current = true;
      liveRef.current = next;
      setLive(next);
    }
    function onUp() {
      const current = press.current;
      window.clearTimeout(timer.current);
      if (current?.held) {
        justHeld.current = true;
        window.setTimeout(() => {
          justHeld.current = false;
        }, 350);
        if (dragged.current && courseId !== "all") {
          const key = courseId === "loose" ? null : courseId;
          reorderFiles(key, liveRef.current);
        } else {
          setFileMenu({ id: current.id, x: current.x, y: current.y });
        }
      }
      press.current = null;
      setDragId(null);
    }
    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [courseId, reorderFiles]);

  function beginPress(event: React.PointerEvent, id: string) {
    if (event.button !== 0) return;
    window.clearTimeout(timer.current);
    dragged.current = false;
    press.current = { id, x: event.clientX, y: event.clientY, held: false, mouse: event.pointerType === "mouse", ids: sorted.map((file) => file.id) };
    timer.current = window.setTimeout(() => {
      const current = press.current;
      if (!current || current.id !== id) return;
      current.held = true;
      const ids = sorted.map((file) => file.id);
      liveRef.current = ids;
      setLive(ids);
      setDragId(id);
    }, 460);
  }

  async function ask(file: SavedFile) {
    const blob = await getBlob(file.id);
    if (!blob) {
      setError("الملف مش موجود على الجهاز.");
      return;
    }
    setBusy(true);
    try {
      if (file.mime.startsWith("image/")) {
        const dataUrl = await compressImage(new File([blob], file.name, { type: file.mime }));
        onAskImage(file.name, [{ id: crypto.randomUUID(), dataUrl }]);
        return;
      }
      if (file.mime === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
        const reading = await readPdfForAsk(await blob.arrayBuffer());
        const shots = reading.images.map((dataUrl) => ({ id: crypto.randomUUID(), dataUrl }));
        if (!reading.text && shots.length === 0) {
          setError("الملف ده صور من غير نص واضح. صوّر الصفحة وابعتها في الشات.");
          return;
        }
        if (!reading.text) {
          onAskImage(file.name, shots);
          return;
        }
        onAskPdf(file.name, reading.text, shots.length ? shots : undefined);
        return;
      }
      if (file.mime.startsWith("text/") || file.name.endsWith(".txt") || file.name.endsWith(".md")) {
        const text = (await blob.text()).slice(0, 7000).trim();
        if (!text) {
          setError("الملف فاضي.");
          return;
        }
        onAskPdf(file.name, text);
        return;
      }
      setError("تقدر تحفظ الملف وتفتحه. الشرح متاح للصور والـ PDF والملفات النصية.");
    } catch {
      setError("متعذر قراءة الملف. جرّب تفتحه أو ترفع صورة من الصفحة.");
    } finally {
      setBusy(false);
    }
  }

  function closeFile() {
    setOpenId(null);
    if (url) URL.revokeObjectURL(url);
    setUrl(null);
    setPdfData(null);
  }

  function saveDraft(event: React.FormEvent) {
    event.preventDefault();
    if (!draft) return;
    const name = draft.name.trim();
    if (!name) return;
    if (draft.id) updateCourse(draft.id, { name, mark: draft.mark, color: draft.color });
    else addCourse(name, { mark: draft.mark, color: draft.color });
    setDraft(null);
  }

  if (open && url && pdfData) {
    return (
      <div className="flex min-h-0 min-w-0 w-full flex-1 flex-col bg-bg">
        <header className="bar-row safe-top border-b border-border px-3 py-2">
          <button type="button" className="h-11 rounded-xl px-3 text-sm" onClick={closeFile}>
            رجوع
          </button>
          <p className="min-w-0 flex-1 truncate text-sm font-medium">
            {courses.find((item) => item.id === open.courseId)?.name
              ? `${courses.find((item) => item.id === open.courseId)?.name} · ${open.name}`
              : open.name}
          </p>
          <a className="inline-flex h-11 items-center rounded-xl px-3 text-sm text-sage" href={url} download={open.name}>
            تنزيل
          </a>
        </header>
        <PdfDesk file={open} data={pdfData} initialPage={startPage} />
      </div>
    );
  }

  if (open && url) {
    const isImage = open.mime.startsWith("image/");
    return (
      <div className="flex min-h-0 min-w-0 w-full flex-1 flex-col bg-bg">
        <header className="bar-row safe-top border-b border-border px-3 py-2">
          <button type="button" className="h-11 rounded-xl px-3 text-sm" onClick={closeFile}>
            رجوع
          </button>
          <p className="min-w-0 flex-1 truncate text-sm font-medium">{open.name}</p>
          <a className="inline-flex h-11 items-center rounded-xl px-3 text-sm text-sage" href={url} download={open.name}>
            تنزيل
          </a>
          <button type="button" className="h-11 rounded-xl bg-paper px-3 text-sm font-medium text-ink disabled:opacity-40" disabled={busy} onClick={() => void ask(open)}>
            {busy ? "بيقرأ…" : "اسأل كشكول"}
          </button>
        </header>
        <div className="min-h-0 flex-1 bg-bg-elevated">
          {isImage ? <img src={url} alt={open.name} className="mx-auto max-h-full max-w-full object-contain" /> : <p className="p-6 text-sm text-muted">الملف محفوظ. تقدر تنزّله.</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="reading flex min-h-0 min-w-0 w-full flex-1 flex-col bg-bg">
      {courseId === "all" ? (
        <>
          <div className="safe-top shrink-0 overflow-visible px-6 pt-4">
            <div className="bar-row">
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="دور في الكورسات"
                aria-label="دور في الكورسات"
                className="h-11 min-w-0 flex-1 basis-48 rounded-md border border-border bg-transparent px-3 text-sm outline-none"
                style={{ maxWidth: "28rem" }}
              />
              <button
                ref={plusRef}
                type="button"
                aria-label="كورس جديد"
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-md"
                onClick={() => {
                  if (draft && !draft.id) {
                    setDraft(null);
                    return;
                  }
                  const anchor = plusRef.current;
                  if (!anchor) return;
                  setCardMenu(null);
                  setDraft({ id: null, name: "", mark: "auto", color: "navy", anchor });
                }}
              >
                <Plus className="size-6" aria-hidden="true" />
              </button>
            </div>
            <div className="kashkool-brand">
              <h1 className="kashkool-word ink-title">
                كشكول
                <svg viewBox="0 0 140 10" className="kashkool-rule" aria-hidden="true">
                  <path d="M2 6 C 28 2, 70 9, 138 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </h1>
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
            {courses.length === 0 ? (
              <p className="text-sm text-muted">لسه مفيش كورسات. علامة الزائد تضيف كورس.</p>
            ) : shownCourses.length === 0 ? (
              <p className="text-sm text-muted">مفيش كورس بالاسم ده.</p>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {shownCourses.map((item) => {
                  const count = files.filter((file) => file.courseId === item.id).length;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className="flex min-h-28 items-center gap-4 border border-[var(--color-line)] bg-[var(--color-sheet)] p-4 text-start"
                      onClick={() => setCourseId(item.id)}
                      onContextMenu={(event) => {
                        event.preventDefault();
                        setDraft(null);
                        setCardMenu({ id: item.id, x: event.clientX, y: event.clientY });
                      }}
                    >
                      <CourseGlyph name={item.name} mark={item.mark} color={item.color} className="size-16 shrink-0 text-[1.8rem]" />
                      <span className="min-w-0">
                        <span className="ink-sub block text-lg font-medium">{item.name}</span>
                        <span className="mt-1 block text-sm">{count === 0 ? "مفيش ملفات لسه" : `${count} ملف`}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
            {loose ? (
              <button type="button" className="mt-4 h-11 px-1 text-sm text-muted" onClick={() => setCourseId("loose")}>
                ملفات من غير كورس
              </button>
            ) : null}
          </div>
        </>
      ) : (
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <header className="bar-row safe-top border-b border-border px-3 py-2">
            <button type="button" className="h-11 rounded-xl px-3 text-sm" onClick={() => setCourseId("all")}>
              رجوع
            </button>
            <h1 className="ink-title min-w-0 flex-1 truncate text-lg font-medium">{course ? course.name : "ملفات من غير كورس"}</h1>
          </header>
          {prompt && course ? (
            <button type="button" className="border-b border-[var(--color-line)] bg-[var(--color-sheet)] px-4 py-3 text-start" onClick={() => setShown(true)}>
              <p className="text-xs text-muted">سؤال سريع</p>
              <p className="mt-1">{prompt.front}</p>
              {shown ? <p className="mt-1 text-sm text-[var(--color-text)]">{prompt.back}</p> : <p className="mt-1 text-sm text-muted">دوس عشان تشوف الإجابة</p>}
            </button>
          ) : null}
          <div className="course-split">
            <div
              className={"lecture-sheet min-h-0 overflow-y-auto px-3 py-3 " + (over ? "bg-[color-mix(in_srgb,var(--color-line)_18%,var(--color-sheet))]" : "")}
              dir="rtl"
              onDragOver={(event) => {
                event.preventDefault();
                setOver(true);
              }}
              onDragLeave={() => setOver(false)}
              onDrop={(event) => {
                event.preventDefault();
                setOver(false);
                void saveList(event.dataTransfer.files);
              }}
            >
              {rows.length === 0 ? <p className="px-1 py-6 text-sm text-muted">لسه مفيش محاضرات.</p> : null}
              <ul>
                {rows.map((file) => {
                  const drawCount = drawings.filter((item) => item.fileId === file.id).length;
                  const cardCount = cards.filter((item) => item.fileId === file.id).length;
                  const fileDrawings = drawings.filter((item) => item.fileId === file.id);
                  const fileCards = cards.filter((item) => item.fileId === file.id);
                  const openSlot = slot?.id === file.id ? slot.kind : null;
                  return (
                    <li key={file.id} data-file-id={file.id} className={"border-b border-[var(--color-line)] py-1 " + (dragId === file.id ? "bg-[var(--color-sheet)]" : "")}>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          className="flex min-h-12 min-w-0 flex-1 items-center text-start"
                          onPointerDown={(event) => {
                            pointerKind.current = event.pointerType;
                            beginPress(event, file.id);
                          }}
                          onContextMenu={(event) => {
                            event.preventDefault();
                            window.clearTimeout(timer.current);
                            if (pointerKind.current === "touch" || press.current?.held) return;
                            press.current = null;
                            setFileMenu({ id: file.id, x: event.clientX, y: event.clientY });
                          }}
                          onClick={() => {
                            if (justHeld.current) {
                              justHeld.current = false;
                              return;
                            }
                            void view(file);
                          }}
                        >
                          <span className={"min-w-0 flex-1 truncate text-sm " + (file.done ? "line-through" : "")}>{file.name}</span>
                        </button>
                        <button
                          type="button"
                          aria-label={file.done ? "اتخلّصت" : "علّم إنها خلّصت"}
                          aria-pressed={!!file.done}
                          className="inline-flex size-11 shrink-0 items-center justify-center"
                          onPointerDown={(event) => event.stopPropagation()}
                          onClick={() => updateFile(file.id, { done: !file.done })}
                        >
                          <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
                            <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="1.2" />
                            {file.done ? <path d="M8 12.5 l2.5 2.5 l5-5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /> : null}
                          </svg>
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2 pb-1">
                        <button
                          type="button"
                          className={"h-10 px-1 text-sm " + (openSlot === "draw" ? "font-medium" : "text-muted")}
                          onClick={() => setSlot(openSlot === "draw" ? null : { id: file.id, kind: "draw" })}
                        >
                          رسوماتها{drawCount ? ` · ${drawCount}` : ""}
                        </button>
                        <button
                          type="button"
                          className={"h-10 px-1 text-sm " + (openSlot === "cards" ? "font-medium" : "text-muted")}
                          onClick={() => setSlot(openSlot === "cards" ? null : { id: file.id, kind: "cards" })}
                        >
                          بطاقاتها{cardCount ? ` · ${cardCount}` : ""}
                        </button>
                      </div>
                      {openSlot === "draw" ? (
                        <div className="mb-2 border border-[var(--color-line)] bg-[var(--color-sheet)] p-3">
                          {fileDrawings.length === 0 ? <p className="text-sm text-muted">لسه مفيش رسومات للمحاضرة دي.</p> : null}
                          {fileDrawings.map((item) => (
                            <div key={item.id} className="border-b border-[var(--color-line)] py-2 last:border-0">
                              <button type="button" className="h-10 w-full truncate text-start text-sm" onClick={() => setOpenDraw(openDraw === item.id ? null : item.id)}>
                                {item.title}
                              </button>
                              {openDraw === item.id ? <div className="drawing-slot" dangerouslySetInnerHTML={{ __html: item.svg }} /> : null}
                            </div>
                          ))}
                        </div>
                      ) : null}
                      {openSlot === "cards" ? (
                        <div className="mb-2 border border-[var(--color-line)] bg-[var(--color-sheet)] p-3">
                          {fileCards.length === 0 ? <p className="text-sm text-muted">لسه مفيش بطاقات للمحاضرة دي.</p> : null}
                          {fileCards.map((card) => (
                            <div key={card.id} className="border-b border-[var(--color-line)] py-2 last:border-0">
                              <button type="button" className="w-full text-start" onClick={() => setFlipId(flipId === card.id ? null : card.id)}>
                                <span className="text-xs text-muted">{flipId === card.id ? "الإجابة" : "السؤال"}</span>
                                <span className="mt-1 block whitespace-pre-wrap text-sm">{flipId === card.id ? card.back : card.front}</span>
                              </button>
                              {flipId === card.id ? (
                                <div className="mt-2 flex flex-wrap gap-2">
                                  <button type="button" className="h-10 px-2 text-sm" onClick={() => setCardEase(card.id, "hard" as CardEase)}>
                                    صعبة
                                  </button>
                                  <button type="button" className="h-10 px-2 text-sm" onClick={() => setCardEase(card.id, "easy" as CardEase)}>
                                    سهلة
                                  </button>
                                </div>
                              ) : null}
                            </div>
                          ))}
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
              {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}
              <button type="button" className="mt-4 inline-flex h-11 items-center gap-2 border border-[var(--color-line)] bg-[var(--color-sheet)] px-4 text-sm" onClick={() => inputRef.current?.click()}>
                <Plus className="size-4" aria-hidden="true" />
                أضف ملف
              </button>
              <input ref={inputRef} type="file" multiple className="sr-only" onChange={(event) => void saveList(event.target.files)} />
            </div>
            <nav aria-label="الفهرس" dir="rtl" className="course-index">
              <p className="px-3 pb-1 pt-3 text-xs">الفهرس</p>
              {courses.length === 0 ? <p className="px-3 py-2 text-xs">فاضي</p> : null}
              {courses.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={"block w-full truncate px-3 py-2 text-start text-sm " + (courseId === item.id ? "ink-title font-semibold" : "ink-sub")}
                  onClick={() => {
                    setLive(null);
                    setCourseId(item.id);
                  }}
                >
                  {item.name}
                </button>
              ))}
              {loose ? (
                <button
                  type="button"
                  className={"block w-full truncate px-3 py-2 text-start text-sm " + (courseId === "loose" ? "ink-title font-semibold" : "")}
                  onClick={() => setCourseId("loose")}
                >
                  من غير كورس
                </button>
              ) : null}
            </nav>
          </div>
        </div>
      )}

      {cardMenu ? (
        <KashkoolMenu
          anchor={{ x: cardMenu.x, y: cardMenu.y }}
          label="الكورس"
          onClose={() => setCardMenu(null)}
          groups={[
            {
              items: [
                { id: "open", label: "فتح", Icon: FolderOpen, onSelect: () => setCourseId(cardMenu.id) },
                {
                  id: "edit",
                  label: "تعديل",
                  Icon: Pencil,
                  onSelect: () => {
                    const item = courses.find((courseItem) => courseItem.id === cardMenu.id);
                    if (!item) return;
                    setDraft({
                      id: item.id,
                      name: item.name,
                      mark: item.mark && item.mark !== "letter" ? item.mark : "auto",
                      color: item.color ?? "navy",
                      anchor: { x: cardMenu.x, y: cardMenu.y },
                    });
                  },
                },
                {
                  id: "delete",
                  label: "حذف",
                  Icon: Trash2,
                  onSelect: () => setConfirm({ kind: "course", id: cardMenu.id, x: cardMenu.x, y: cardMenu.y }),
                },
              ],
            },
          ]}
        />
      ) : null}

      {fileMenu ? (
        <KashkoolMenu
          anchor={{ x: fileMenu.x, y: fileMenu.y }}
          label="الملف"
          onClose={() => setFileMenu(null)}
          groups={[
            {
              items: [
                {
                  id: "open",
                  label: "فتح",
                  Icon: FolderOpen,
                  onSelect: () => {
                    const file = files.find((item) => item.id === fileMenu.id);
                    if (file) void view(file);
                  },
                },
                {
                  id: "delete",
                  label: "حذف",
                  Icon: Trash2,
                  onSelect: () => setConfirm({ kind: "file", id: fileMenu.id, x: fileMenu.x, y: fileMenu.y }),
                },
              ],
            },
          ]}
        />
      ) : null}

      {confirm ? (
        <KashkoolMenu
          anchor={{ x: confirm.x, y: confirm.y }}
          label="تأكيد المسح"
          onClose={() => setConfirm(null)}
          groups={[
            {
              items: [
                {
                  id: "yes",
                  label: "أيوه، امسح",
                  Icon: Trash2,
                  onSelect: () => {
                    if (confirm.kind === "course") {
                      deleteCourse(confirm.id);
                      if (courseId === confirm.id) setCourseId("all");
                    } else {
                      void deleteFile(confirm.id);
                    }
                  },
                },
                { id: "no", label: "لأ", Icon: X, onSelect: () => undefined },
              ],
            },
          ]}
        />
      ) : null}

      {draft ? (
        <KashkoolMenu anchor={draft.anchor} groups={[]} onClose={() => setDraft(null)} label={draft.id ? "تعديل الكورس" : "كورس جديد"} className="w-72">
          <form className="flex flex-col gap-3 px-3 py-2" onSubmit={saveDraft}>
            <p className="text-sm font-medium">{draft.id ? "تعديل الكورس" : "كورس جديد"}</p>
            <div className="flex justify-center py-1">
              <CourseGlyph name={draft.name || "ك"} mark={draft.mark} color={draft.color} className="size-16 text-[2rem]" />
            </div>
            <input
              value={draft.name}
              onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              placeholder="اسم الكورس"
              aria-label="اسم الكورس"
              className="h-11 w-full rounded-md border border-border bg-transparent px-3 text-sm outline-none"
              autoFocus
            />
            <div>
              <p className="pb-1 text-xs text-muted">الشكل</p>
              <div className="flex flex-wrap gap-1">
                {COURSE_MARKS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={"h-10 px-2 text-sm " + (draft.mark === item.id ? "font-medium underline decoration-1 underline-offset-4" : "text-muted")}
                    onClick={() => setDraft({ ...draft, mark: item.id })}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="pb-1 text-xs text-muted">اللون</p>
              <div className="flex flex-col">
                {COURSE_INKS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={"flex h-10 items-center gap-2 text-start text-sm " + (draft.color === item.id ? "font-medium" : "text-muted")}
                    onClick={() => setDraft({ ...draft, color: item.id })}
                  >
                    <svg viewBox="0 0 28 10" className={`h-3 w-7 glyph-${item.id}`} aria-hidden="true">
                      <path d="M1 6 C 8 2, 16 9, 27 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                    </svg>
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
            <button type="submit" className="h-11 rounded-md bg-paper px-3 text-sm text-ink disabled:opacity-40" disabled={!draft.name.trim()}>
              حفظ
            </button>
          </form>
        </KashkoolMenu>
      ) : null}
    </div>
  );
}
