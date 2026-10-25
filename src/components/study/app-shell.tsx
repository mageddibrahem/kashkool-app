import { useEffect, useMemo, useRef, useState } from "react";
import {
  CalendarDays,
  FilePen,
  FileText,
  Folder,
  House,
  Layers,
  MessageSquare,
  NotebookPen,
  Shapes,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { CardsPane } from "@/components/study/cards-pane";
import { ChatPane, type ChatSeed } from "@/components/study/chat-pane";
import { DrawingsPane } from "@/components/study/drawings-pane";
import { ExamPane } from "@/components/study/exam-pane";
import { FilesPane } from "@/components/study/files-pane";
import { Mark, TodayPane } from "@/components/study/home-pane";
import { NotesPane } from "@/components/study/notes-pane";
import { SummaryPane } from "@/components/study/summary-pane";
import { SettingsDialog } from "@/components/study/settings-dialog";
import { WeekBoard } from "@/components/study/week-board";
import { KashkoolMenu } from "@/components/study/kashkool-menu";
import { useStudy } from "@/lib/study/store";
import { COLOR_VAR, normalizePaper, normalizeScript } from "@/lib/study/theme";
import type { AppSection, ColorKey, StudyImage } from "@/lib/study/types";

const SECTIONS: { id: Exclude<AppSection, "home">; label: string; Icon: typeof MessageSquare }[] = [
  { id: "chat", label: "شات", Icon: MessageSquare },
  { id: "notes", label: "نوتس", Icon: NotebookPen },
  { id: "cards", label: "بطاقات", Icon: Layers },
  { id: "files", label: "ملفاتي", Icon: Folder },
  { id: "drawings", label: "رسومات", Icon: Shapes },
  { id: "week", label: "جدولي", Icon: CalendarDays },
  { id: "summary", label: "الملخص", Icon: FileText },
  { id: "exam", label: "امتحان", Icon: FilePen },
];

function fold(value: string) {
  return value
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/\s+/g, " ")
    .trim();
}

export function AppShell() {
  const hydrate = useStudy((s) => s.hydrate);
  const ready = useStudy((s) => s.ready);
  const settings = useStudy((s) => s.settings);
  const savedAt = useStudy((s) => s.savedAt);
  const undoAction = useStudy((s) => s.undoAction);
  const undo = useStudy((s) => s.undo);
  const dismissUndo = useStudy((s) => s.dismissUndo);
  const conversations = useStudy((s) => s.conversations);
  const notes = useStudy((s) => s.notes);
  const cards = useStudy((s) => s.cards);
  const files = useStudy((s) => s.files);
  const tasks = useStudy((s) => s.tasks);
  const courses = useStudy((s) => s.courses);
  const [section, setSection] = useState<AppSection>("home");
  const [seed, setSeed] = useState<ChatSeed | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [pickToken, setPickToken] = useState(0);
  const [query, setQuery] = useState("");
  const [focus, setFocus] = useState<{ section: AppSection; id: string } | null>(null);
  const [showSaved, setShowSaved] = useState(false);
  const [keepFiles, setKeepFiles] = useState(false);
  const [filesHome, setFilesHome] = useState(0);
  const [jump, setJump] = useState<{ token: number; fileId?: string; page?: number; courseId?: string } | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [splash, setSplash] = useState(true);
  const logoRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (section === "files") setKeepFiles(true);
  }, [section]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setSplash(false), reduce ? 400 : 1200);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const paper = normalizePaper(settings.paperStyle);
    const script = normalizeScript(settings.script);
    root.dataset.theme = "light";
    root.dataset.paper = paper;
    root.dataset.ink = settings.ink ?? "navy";
    root.dataset.font = settings.font;
    root.dataset.script = script;
    root.dataset.body = settings.bodyFont ?? "plex";
    root.dataset.heading = settings.headingFont ?? "cairo";
    delete root.dataset.accent;
    delete root.dataset.palette;
    delete root.dataset.backdrop;
    root.style.removeProperty("--backdrop-image");
    const darkPaper = paper === "night" || paper === "walnut";
    root.style.colorScheme = darkPaper ? "dark" : "light";
    for (const key of Object.keys(COLOR_VAR) as ColorKey[]) {
      const value = settings.customColors?.[key];
      if (value && /^#[0-9a-fA-F]{6}$/.test(value)) root.style.setProperty(COLOR_VAR[key], value);
      else root.style.removeProperty(COLOR_VAR[key]);
    }
    const text = settings.customColors?.text;
    if (text && /^#[0-9a-fA-F]{6}$/.test(text)) root.style.setProperty("--explain-body", text);
    else root.style.removeProperty("--explain-body");
    const page = settings.customColors?.page;
    if (page && /^#[0-9a-fA-F]{6}$/.test(page)) {
      root.style.setProperty("--color-bg-elevated", page);
      root.style.setProperty("--color-bg-subtle", page);
    } else {
      root.style.removeProperty("--color-bg-elevated");
      root.style.removeProperty("--color-bg-subtle");
    }
  }, [settings.paperStyle, settings.ink, settings.font, settings.script, settings.bodyFont, settings.headingFont, settings.customColors]);

  useEffect(() => {
    if (!ready || !savedAt) return;
    setShowSaved(true);
    const timer = window.setTimeout(() => setShowSaved(false), 1600);
    return () => window.clearTimeout(timer);
  }, [savedAt, ready]);

  useEffect(() => {
    if (!undoAction) return;
    const current = undoAction;
    const timer = window.setTimeout(() => {
      if (useStudy.getState().undoAction === current) dismissUndo();
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [undoAction, dismissUndo]);

  const hits = useMemo(() => {
    const needle = fold(query);
    if (!needle) return [];
    const found: { section: AppSection; id: string; label: string; kind: string }[] = [];
    const has = (text: string) => fold(text).includes(needle);
    for (const note of notes) {
      if (has(note.title) || has(note.body)) found.push({ section: "notes", id: note.id, label: note.title || "نوت", kind: "نوت" });
    }
    for (const card of cards) {
      if (has(card.front) || has(card.back)) found.push({ section: "cards", id: card.id, label: card.front, kind: "بطاقة" });
    }
    for (const task of tasks) {
      if (has(task.title)) found.push({ section: "week", id: task.id, label: task.title, kind: "حصة" });
    }
    for (const chat of conversations) {
      if (has(chat.title) || chat.messages.some((message) => has(message.text))) {
        found.push({ section: "chat", id: chat.id, label: chat.title, kind: "شات" });
      }
    }
    for (const file of files) {
      if (has(file.name)) found.push({ section: "files", id: file.id, label: file.name, kind: "ملف" });
    }
    for (const course of courses) {
      if (has(course.name)) found.push({ section: "files", id: course.id, label: course.name, kind: "كورس" });
    }
    return found.slice(0, 8);
  }, [query, conversations, notes, cards, files, courses, tasks]);

  function askFile(display: string, text: string, images: StudyImage[]) {
    setSection("chat");
    setSeed({ id: crypto.randomUUID(), display, text, images });
  }

  function openHit(hit: { section: AppSection; id: string }) {
    setSection(hit.section);
    setFocus(hit);
    setQuery("");
    setMenuOpen(false);
  }

  function go(next: AppSection) {
    setMenuOpen(false);
    setSection(next);
  }

  function openCourses() {
    setMenuOpen(false);
    setFocus(null);
    setJump(null);
    setFilesHome((value) => value + 1);
    setSection("files");
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target;
      if (target instanceof HTMLElement && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      if (event.key === "Escape") {
        if (menuOpen) setMenuOpen(false);
        else if (settingsOpen) setSettingsOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen, settingsOpen]);

  useEffect(() => {
    function sweep() {
      for (const node of document.querySelectorAll("button, a")) {
        const label = (node.textContent || "").replace(/\s+/g, " ").trim();
        if (/^uninstall$/i.test(label) || node.getAttribute("aria-label") === "Uninstall") node.remove();
      }
    }
    sweep();
    const observer = new MutationObserver(sweep);
    observer.observe(document.documentElement, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  const menuAnchor = menuOpen ? logoRef.current : null;

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden text-fg">
      {splash ? (
        <div className="splash-sheet fixed inset-0 z-[80] flex flex-col items-center justify-center gap-4" role="presentation">
          <Mark className="size-24 text-fg" />
          <p className="text-2xl font-medium">كشكول</p>
        </div>
      ) : null}
      {section === "home" ? (
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          <div className="bar-row no-print sticky top-0 z-20 px-4 py-3">
            <button
              ref={logoRef}
              type="button"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-fg"
              aria-label="القائمة"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <Mark className="size-10" />
            </button>
            <Finder query={query} onQuery={setQuery} hits={hits} onOpen={openHit} />
            <button
              type="button"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-border"
              aria-label="تخصيص"
              onClick={() => setSettingsOpen(true)}
            >
              <SlidersHorizontal className="size-5" aria-hidden="true" />
            </button>
          </div>
          <div className="flex flex-wrap gap-2 px-4 py-3">
            {SECTIONS.map((item) => {
              const Icon = item.Icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-label={item.label}
                  className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-md text-fg"
                  onClick={() => (item.id === "files" ? openCourses() : go(item.id))}
                >
                  <Icon className="size-7" aria-hidden="true" />
                </button>
              );
            })}
          </div>
          <TodayPane
            onGo={(next) => go(next)}
            onCourse={(courseId) => {
              setJump({ token: Date.now(), courseId });
              go("files");
            }}
            onResume={() => {
              const last = useStudy.getState().settings.lastPdf;
              if (!last) return;
              setJump({ token: Date.now(), fileId: last.fileId, page: last.page });
              go("files");
            }}
          />
        </div>
      ) : (
        <>
          <div className="bar-row no-print z-20 shrink-0 border-b border-border px-3 py-2">
            <button
              ref={logoRef}
              type="button"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-fg"
              aria-label="القائمة"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <Mark className="size-9" />
            </button>
            <Finder query={query} onQuery={setQuery} hits={hits} onOpen={openHit} />
          </div>
          <main className="flex min-h-0 min-w-0 w-full flex-1 flex-col">
            {section !== "files" ? (
              <div key={section} className="msg-in flex min-h-0 min-w-0 w-full flex-1 flex-col bg-bg">
                {section === "chat" ? (
                  <ChatPane seed={seed} onSeedDone={() => setSeed(null)} pickToken={pickToken} focusId={focus?.section === "chat" ? focus.id : null} />
                ) : section === "notes" ? (
                  <NotesPane focusId={focus?.section === "notes" ? focus.id : null} />
                ) : section === "cards" ? (
                  <CardsPane focusId={focus?.section === "cards" ? focus.id : null} />
                ) : section === "drawings" ? (
                  <DrawingsPane />
                ) : section === "week" ? (
                  <WeekBoard focusTaskId={focus?.section === "week" ? focus.id : null} onOpenSummary={() => go("summary")} />
                ) : section === "summary" ? (
                  <SummaryPane />
                ) : (
                  <ExamPane />
                )}
              </div>
            ) : null}
            {keepFiles ? (
              <div className={section === "files" ? "flex min-h-0 min-w-0 w-full flex-1 flex-col bg-bg" : "hidden"}>
                <FilesPane
                  focusId={focus?.section === "files" ? focus.id : null}
                  jump={jump}
                  homeToken={filesHome}
                  onAskPdf={(name, text, shots) =>
                    askFile(
                      `ملف «${name}»`,
                      shots?.length
                        ? `اقرأ الصفحات من الصور. الحروف المتباعدة كلمة واحدة. اشرح واعمل أسئلة على الكلمة الصحيحة.\n${text}`
                        : `اشرح الملف واستخرج النص واعمل أسئلة:\n${text}`,
                      shots ?? [],
                    )
                  }
                  onAskImage={(name, images) => askFile(`صورة «${name}»`, "اشرح الصورة دي واستخرج النص واعمل أسئلة.", images)}
                />
              </div>
            ) : null}
          </main>
        </>
      )}

      {menuAnchor ? (
        <KashkoolMenu
          anchor={menuAnchor}
          label="تنقّل"
          onClose={() => setMenuOpen(false)}
          groups={[
            {
              title: "تنقّل",
              items: [
                {
                  id: "home",
                  label: "صفحة اليوم",
                  Icon: House,
                  onSelect: () => go("home"),
                },
                ...SECTIONS.map((item) => ({
                  id: item.id,
                  label: item.label,
                  Icon: item.Icon,
                  onSelect: () => (item.id === "files" ? openCourses() : go(item.id)),
                })),
                {
                  id: "settings",
                  label: "تخصيص",
                  Icon: SlidersHorizontal,
                  onSelect: () => setSettingsOpen(true),
                },
              ],
            },
          ]}
        />
      ) : null}

      {showSaved || undoAction ? (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
          <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-border bg-bg-elevated px-4 py-2 text-sm">
            {undoAction ? (
              <button type="button" className="h-10 font-medium" onClick={undo}>
                تراجع
              </button>
            ) : null}
            {undoAction ? <span className="text-muted">{undoAction.label}</span> : null}
            {showSaved && !undoAction ? <span className="text-sage">اتحفظ</span> : null}
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center text-muted"
              aria-label="اقفل"
              onClick={() => {
                setShowSaved(false);
                if (undoAction) dismissUndo();
              }}
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}

      {settingsOpen ? <SettingsDialog onClose={() => setSettingsOpen(false)} /> : null}
    </div>
  );
}

function Finder({
  query,
  onQuery,
  hits,
  onOpen,
}: {
  query: string;
  onQuery: (value: string) => void;
  hits: { section: AppSection; id: string; label: string; kind: string }[];
  onOpen: (hit: { section: AppSection; id: string }) => void;
}) {
  return (
    <div className="relative min-w-0 flex-1 basis-48">
      <input
        value={query}
        onChange={(event) => onQuery(event.target.value)}
        placeholder="بحث"
        aria-label="بحث"
        className="h-11 w-full rounded-xl border border-border bg-bg-elevated px-3 text-sm outline-none"
      />
      {query.trim() ? (
        <div className="absolute inset-x-0 top-12 z-30 max-h-64 overflow-y-auto rounded-2xl border border-border bg-bg-elevated p-1">
          {hits.length === 0 ? <p className="px-3 py-2 text-sm text-muted">مفيش نتيجة</p> : null}
          {hits.map((hit) => (
            <button
              key={`${hit.kind}-${hit.id}`}
              type="button"
              className="flex h-11 w-full items-center gap-2 rounded-xl px-3 text-start text-sm hover:bg-bg-subtle"
              onClick={() => onOpen(hit)}
            >
              <span className="text-xs text-muted">{hit.kind}</span>
              <span className="truncate">{hit.label}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
