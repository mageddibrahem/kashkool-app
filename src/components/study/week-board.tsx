import { useEffect, useRef, useState } from "react";
import { CalendarDays, Check, Download, FileText, ImagePlus, ListChecks, Mic, NotebookPen, Plus, Printer, Trash2 } from "lucide-react";
import { KashkoolMenu } from "@/components/study/kashkool-menu";
import { SheetGate } from "@/components/study/paper-samples";
import { activeTask, SessionClock } from "@/components/study/home-pane";
import { downloadText, tasksToIcs } from "@/lib/study/ics";
import { downloadBytes, noteToPdf } from "@/lib/study/pdf-note";
import { talkSchedule, applySpokenPlan } from "@/lib/study/schedule-talk";
import { askStudy } from "@/lib/study/ask";
import { compressImage } from "@/lib/study/images";
import { transcribeStudy } from "@/lib/study/transcribe";
import { useStudy } from "@/lib/study/store";
import type { StudyTask, TaskColor, TaskIcon, WeekDay } from "@/lib/study/types";
import {
  WEEK_DAYS,
  hourLabel,
  rangesOverlap,
  taskSpan,
  todayIndex,
} from "@/lib/study/week";

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);

function hourTick(hour: number): string {
  if (hour === 0) return "12ص";
  if (hour < 12) return String(hour);
  if (hour === 12) return "12م";
  if (hour === 23) return "11م";
  return String(hour - 12);
}

function columnOf(hour: number): number {
  return 24 - hour;
}

function lanesFor(dayTasks: StudyTask[]) {
  const sorted = [...dayTasks].sort((a, b) => a.hour - b.hour || a.title.localeCompare(b.title, "ar"));
  const ends: number[] = [];
  const placed = sorted.map((task) => {
    const start = task.hour;
    const end = start + taskSpan(task);
    let lane = ends.findIndex((until) => until <= start + 0.001);
    if (lane < 0) {
      lane = ends.length;
      ends.push(end);
    } else ends[lane] = end;
    return { task, lane };
  });
  return { placed, count: Math.max(1, ends.length) };
}

function overlapNote(list: StudyTask[]): string {
  for (const day of WEEK_DAYS) {
    const tasks = list.filter((task) => task.day === day.id);
    for (let index = 0; index < tasks.length; index += 1) {
      for (let other = index + 1; other < tasks.length; other += 1) {
        if (rangesOverlap(tasks[index].hour, taskSpan(tasks[index]), tasks[other].hour, taskSpan(tasks[other]))) {
          return `في تعارض: «${tasks[index].title}» و«${tasks[other].title}» · ${day.name}`;
        }
      }
    }
  }
  return "";
}

type Editor = {
  id: string;
  title: string;
  detail: string;
  color: TaskColor;
  icon: TaskIcon;
  done: boolean;
};

type Drag = { day: WeekDay; anchor: number; current: number };
type Nudge = {
  id: string;
  mode: "move" | "resize";
  startX: number;
  hour: number;
  duration: number;
  previewHour: number;
  previewDuration: number;
  moved: boolean;
};

type Speech = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
};

export function WeekBoard({ focusTaskId, onOpenSummary }: { focusTaskId?: string | null; onOpenSummary?: () => void }) {
  const tasks = useStudy((s) => s.tasks);
  const addTask = useStudy((s) => s.addTask);
  const updateTask = useStudy((s) => s.updateTask);
  const deleteTask = useStudy((s) => s.deleteTask);
  const savedNote = useStudy((s) => s.settings.weekNote ?? "");
  const setSettings = useStudy((s) => s.setSettings);
  const [day, setDay] = useState<WeekDay>(0);
  const [today, setToday] = useState<WeekDay | null>(null);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [menuAt, setMenuAt] = useState<{ x: number; y: number } | null>(null);
  const [planOpen, setPlanOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [afterSheet, setAfterSheet] = useState<null | "print" | "pdf">(null);
  const sheetRef = useRef<HTMLInputElement>(null);
  const plusRef = useRef<HTMLButtonElement>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [nudge, setNudge] = useState<Nudge | null>(null);
  const [copyDay, setCopyDay] = useState<WeekDay>(1);
  const [note, setNote] = useState(savedNote);
  const [lines, setLines] = useState<{ role: "user" | "assistant"; text: string }[]>([]);
  const [draft, setDraft] = useState("");
  const [listening, setListening] = useState(false);
  const [arranging, setArranging] = useState(false);
  const [hearing, setHearing] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const heard = useRef("");
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const arrangingRef = useRef(false);
  const hearer = useRef<Speech | null>(null);

  useEffect(() => {
    setNote(savedNote);
  }, [savedNote]);

  useEffect(() => {
    const now = todayIndex();
    setToday(now);
    setDay(now);
  }, []);

  useEffect(() => {
    if (!focusTaskId) return;
    const task = tasks.find((item) => item.id === focusTaskId);
    if (!task) return;
    setDay(task.day);
    scroller.current?.querySelector(`[data-day-row="${task.day}"]`)?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [focusTaskId, tasks]);

  const editing = tasks.find((task) => task.id === editor?.id) ?? null;

  function slotWidth() {
    const slot = scroller.current?.querySelector("[data-hour='0']");
    return slot?.getBoundingClientRect().width || 40;
  }

  function finishDrag(next: Drag) {
    const hour = Math.min(next.anchor, next.current);
    const duration = Math.abs(next.current - next.anchor) + 1;
    const id = crypto.randomUUID();
    const color = (["ink", "clay", "slate"] as TaskColor[])[tasks.length % 3];
    addTask({ id, day: next.day, hour, duration, title: "حصة جديدة", detail: "", color, icon: "book", done: false });
    setPicked(id);
  }

  function saveEditor() {
    if (!editor) return;
    const title = editor.title.trim();
    if (!title) return;
    updateTask(editor.id, { title, detail: editor.detail.trim(), color: editor.color, icon: editor.icon, done: editor.done });
  }

  function copyTask() {
    if (!editing) return;
    const span = taskSpan(editing);
    addTask({
      id: crypto.randomUUID(),
      day: copyDay,
      hour: editing.hour,
      duration: span,
      title: editing.title,
      detail: editing.detail,
      color: editing.color,
      icon: editing.icon,
      done: false,
    });
    setDay(copyDay);
  }

  async function arrange(text: string) {
    const clean = text.trim();
    if (!clean || arrangingRef.current) return;
    arrangingRef.current = true;
    setArranging(true);
    setDraft("");
    const history = [...lines.slice(-5), { role: "user" as const, text: clean }];
    setLines(history);
    const now = new Date();
    const tasksNow = useStudy.getState().tasks;
    const todayNow = todayIndex();
    const context = `النهاردة ${WEEK_DAYS[todayNow].name} ورقمه ${todayNow}. الساعة الآن ${now.getHours()}.
المهام الحالية:
${tasksNow.map((task) => `- ${task.title} | يوم ${task.day} | ساعة ${task.hour} | مدة ${taskSpan(task)}`).join("\n") || "مفيش"}
كلام الطالب: ${clean}`;
    let result = talkSchedule(clean, tasksNow, now);
    try {
      const answer = await askStudy({
        data: {
          mode: "plan",
          messages: [...history.slice(0, -1), { role: "user", text: context }],
          images: [],
        },
      });
      if (answer.ok && answer.plan) {
        result = applySpokenPlan(answer.plan, tasksNow);
      } else if (answer.ok && answer.text && !result.adds.length && !result.moves.length && !result.removes?.length) {
        result = { ...result, sentence: answer.text, assumptions: [] };
      }
    } catch {
      // الترتيب المحلي يفضل شغال لو الذكاء الاصطناعي اتقطع
    }
    result.removes?.forEach((id) => deleteTask(id));
    result.moves.forEach((item) => updateTask(item.id, { day: item.day, hour: item.hour }));
    result.adds.forEach((item) => addTask({ ...item, id: crypto.randomUUID() }));
    const reply = [result.sentence, result.assumptions.length ? result.assumptions.join(" ") : ""].filter(Boolean).join(" ");
    setLines((current) => [...current, { role: "assistant", text: reply }]);
    arrangingRef.current = false;
    setArranging(false);
    if (result.moves[0]) setDay(result.moves[0].day);
    else if (result.adds.length) setDay(todayNow);
  }

  function blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || "").split(",")[1] || "");
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  }

  function speechHost() {
    const host = window as unknown as {
      SpeechRecognition?: new () => Speech;
      webkitSpeechRecognition?: new () => Speech;
    };
    return host.SpeechRecognition ?? host.webkitSpeechRecognition ?? null;
  }

  async function finishRecording(blob: Blob) {
    setHearing("بسمع التسجيل…");
    let said = "";
    try {
      if (blob.size > 0) {
        const audio = await blobToBase64(blob);
        if (audio) {
          const transcript = await transcribeStudy({ data: { audio, mime: blob.type || "audio/webm" } });
          if (transcript.ok && transcript.text.trim()) said = transcript.text.trim();
          else if (!transcript.ok) said = heard.current.trim();
        }
      }
    } catch {
      said = heard.current.trim();
    }
    if (!said) said = heard.current.trim();
    setHearing("");
    heard.current = "";
    if (!said) {
      setLines((current) => [...current, { role: "assistant", text: "التسجيل مش واضح. سجّل تاني أو اكتب الخطة." }]);
      return;
    }
    await arrange(said);
  }

  function stopHearer() {
    try {
      hearer.current?.stop();
    } catch {
      // already stopped
    }
    hearer.current = null;
  }

  function listenWithSpeech() {
    const Host = speechHost();
    if (!Host) {
      setLines((current) => [...current, { role: "assistant", text: "الميكروفون مش متاح. اسمح بالصوت من المتصفح أو اكتب الخطة." }]);
      return;
    }
    const hear = new Host();
    heard.current = "";
    hear.lang = "ar";
    hear.continuous = true;
    hear.interimResults = true;
    hear.onresult = (event) => {
      heard.current = Array.from(event.results)
        .map((item) => item[0]?.transcript ?? "")
        .join(" ")
        .trim();
      setHearing(heard.current ? `بتقول: ${heard.current}` : "بيسجّل…");
    };
    hear.onend = () => {
      setListening(false);
      const said = heard.current.trim();
      hearer.current = null;
      setHearing("");
      if (said) void arrange(said);
    };
    try {
      hear.start();
      hearer.current = hear;
      setListening(true);
      setHearing("بيسجّل… اضغط ابعت لما تخلّص");
    } catch {
      setLines((current) => [...current, { role: "assistant", text: "الميكروفون مش متاح. اسمح بالصوت من المتصفح أو اكتب الخطة." }]);
    }
  }

  async function listen() {
    if (recorder.current && recorder.current.state === "recording") {
      stopHearer();
      try {
        recorder.current.stop();
      } catch {
        setListening(false);
      }
      return;
    }
    if (hearer.current && !(recorder.current && recorder.current.state === "recording")) {
      try {
        hearer.current.stop();
      } catch {
        setListening(false);
        setHearing("");
      }
      return;
    }
    if (typeof MediaRecorder === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      listenWithSpeech();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = MediaRecorder.isTypeSupported("audio/mp4")
        ? "audio/mp4"
        : MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : MediaRecorder.isTypeSupported("audio/ogg")
            ? "audio/ogg"
            : "";
      let rec: MediaRecorder;
      try {
        rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      } catch {
        rec = new MediaRecorder(stream);
      }
      chunks.current = [];
      heard.current = "";
      rec.ondataavailable = (event) => {
        if (event.data.size) chunks.current.push(event.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        recorder.current = null;
        setListening(false);
        const blob = new Blob(chunks.current, { type: rec.mimeType || mime || "audio/webm" });
        void finishRecording(blob);
      };
      const Host = speechHost();
      if (Host) {
        const hear = new Host();
        hear.lang = "ar";
        hear.continuous = true;
        hear.interimResults = true;
        hear.onresult = (event) => {
          heard.current = Array.from(event.results)
            .map((item) => item[0]?.transcript ?? "")
            .join(" ")
            .trim();
          if (heard.current) setHearing(`بتقول: ${heard.current}`);
        };
        hear.onend = () => undefined;
        try {
          hear.start();
          hearer.current = hear;
        } catch {
          hearer.current = null;
        }
      }
      rec.start(250);
      recorder.current = rec;
      setListening(true);
      setHearing("بيسجّل… اضغط ابعت لما تخلّص");
    } catch {
      recorder.current = null;
      setListening(false);
      listenWithSpeech();
    }
  }

  async function readSheet(file: File) {
    if (arrangingRef.current) return;
    arrangingRef.current = true;
    setArranging(true);
    setLines((current) => [...current, { role: "user", text: "صورة الجدول" }]);
    try {
      const image = await compressImage(file);
      const answer = await askStudy({
        data: {
          mode: "timetable",
          messages: [{ role: "user", text: "اقرأ جدول الجامعة من الصورة. كل حصة: اسم المادة، اليوم، وقت البداية ووقت النهاية." }],
          images: [image],
        },
      });
      if (!answer.ok) {
        setLines((current) => [...current, { role: "assistant", text: answer.error }]);
        return;
      }
      const table = answer.timetable;
      if (!table || table.unclear || !table.blocks.length) {
        const said = table?.sentence && !table.sentence.startsWith("{") ? table.sentence : "الصورة مش واضحة. ابعت صورة أقرب للجدول.";
        setLines((current) => [...current, { role: "assistant", text: answer.text && !answer.text.includes("{") && !table ? answer.text : said }]);
        return;
      }
      const seen = new Set(useStudy.getState().tasks.map((task) => `${task.day}|${task.hour}|${task.title}`));
      const colors: TaskColor[] = ["ink", "clay", "slate"];
      let added = 0;
      table.blocks.forEach((block) => {
        const key = `${block.day}|${block.start}|${block.title}`;
        if (seen.has(key)) return;
        seen.add(key);
        const duration = Math.min(8, block.end - block.start);
        addTask({
          id: crypto.randomUUID(),
          day: block.day as WeekDay,
          hour: block.start,
          duration,
          title: block.title,
          detail: `${hourLabel(block.start)} – ${hourLabel(block.end === 24 ? 0 : block.end)}`,
          color: colors[added % colors.length],
          icon: /كيم/.test(block.title) ? "lab" : /فيز|أحيا|احيا/.test(block.title) ? "atom" : /ريض/.test(block.title) ? "calc" : "book",
          done: false,
        });
        added += 1;
      });
      setLines((current) => [...current, { role: "assistant", text: added ? table.sentence : "الحصص دي موجودة في الجدول." }]);
    } catch (error) {
      const message = error instanceof Error && error.message ? error.message : "متعذر قراءة الصورة.";
      setLines((current) => [...current, { role: "assistant", text: message }]);
    } finally {
      arrangingRef.current = false;
      setArranging(false);
    }
  }

  function openEditor(task: StudyTask) {
    setEditor({
      id: task.id,
      title: task.title,
      detail: task.detail,
      color: task.color,
      icon: task.icon,
      done: !!task.done,
    });
    setCopyDay(((task.day + 1) % 7) as WeekDay);
  }

  function beginNudge(event: React.PointerEvent<HTMLElement>, task: StudyTask, mode: "move" | "resize") {
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    const span = taskSpan(task);
    setNudge({
      id: task.id,
      mode,
      startX: event.clientX,
      hour: task.hour,
      duration: span,
      previewHour: task.hour,
      previewDuration: span,
      moved: false,
    });
  }

  function moveNudge(event: React.PointerEvent<HTMLElement>) {
    if (!nudge) return;
    const steps = Math.round((nudge.startX - event.clientX) / slotWidth());
    const previewHour = nudge.mode === "move" ? Math.max(0, Math.min(23, nudge.hour + steps)) : nudge.hour;
    const previewDuration =
      nudge.mode === "resize" ? Math.max(1, Math.min(24 - nudge.hour, nudge.duration + steps)) : nudge.duration;
    setNudge({ ...nudge, previewHour, previewDuration, moved: nudge.moved || steps !== 0 });
  }

  function endNudge(task: StudyTask) {
    if (!nudge || nudge.id !== task.id) return;
    const next = nudge;
    setNudge(null);
    if (!next.moved) {
      setPicked(task.id);
      return;
    }
    updateTask(task.id, { hour: next.previewHour, duration: next.previewDuration });
  }

  async function downloadWeekPdf() {
    const settings = useStudy.getState().settings;
    const body = WEEK_DAYS.map((day) => {
      const rows = tasks.filter((task) => task.day === day.id).map((task) => `${hourLabel(task.hour)} ${task.title}`);
      return `${day.name}\n${rows.join("\n") || "—"}`;
    }).join("\n\n");
    const extra = note.trim() ? `\n\nملاحظة\n${note.trim()}` : "";
    const bytes = await noteToPdf(
      { id: "week", title: "جدول الأسبوع", body: body + extra, createdAt: Date.now(), updatedAt: Date.now() },
      { paper: settings.paperStyle, ink: settings.ink, direction: settings.sheetDirection, font: settings.font },
    );
    downloadBytes("جدول-كشكول.pdf", bytes, "application/pdf");
  }

  const clash = overlapNote(tasks);

  return (
    <div className="reading flex min-h-0 min-w-0 w-full flex-1 flex-col">
      <header className="bar-row safe-top px-4 py-3">
        <h1 className="ink-title flex items-center gap-2 text-xl font-semibold">
          <CalendarDays className="size-5 shrink-0" aria-hidden="true" />
          جدولي
        </h1>
        <SessionClock task={activeTask(tasks)} />
      </header>

      <div ref={scroller} className="min-h-0 w-full flex-1 overflow-auto">
        <div className="w-full">
          <div className="sticky top-0 z-20 flex bg-[var(--color-sheet)]">
            <div className="sticky start-0 z-30 w-24 shrink-0 bg-[var(--color-sheet)]" />
            <div dir="ltr" className="week-hours grid flex-1" style={{ gridTemplateColumns: "repeat(24, minmax(0, 1fr))" }}>
              {HOURS.map((hour) => (
                <p key={hour} className="truncate py-1 text-center text-[10px] leading-none text-muted" style={{ gridColumn: `${columnOf(hour)} / span 1`, gridRow: 1 }} title={hourLabel(hour)}>
                  {hourTick(hour)}
                </p>
              ))}
            </div>
          </div>
          {WEEK_DAYS.map((item) => {
            const columnDay = item.id;
            const isToday = today === columnDay;
            const { placed, count } = lanesFor(tasks.filter((task) => task.day === columnDay));
            return (
              <div key={columnDay} className="flex border-b border-[var(--color-line)]" data-day-row={columnDay}>
                <div className="sticky start-0 z-10 flex w-24 shrink-0 items-center justify-center overflow-hidden bg-[var(--color-sheet)] px-1">
                  <span className="relative inline-block px-1 py-1 text-center text-sm font-medium leading-tight">
                    {isToday ? (
                      <svg viewBox="0 0 72 32" className="pointer-events-none absolute inset-[-4px] h-[calc(100%+8px)] w-[calc(100%+8px)]" aria-hidden="true">
                        <path d="M6 17 C8 5, 64 4, 67 16 C70 28, 10 30, 6 17" fill="none" stroke="currentColor" strokeWidth="1.15" />
                      </svg>
                    ) : null}
                    <span className="relative">{item.name}</span>
                  </span>
                </div>
                <div className="relative min-w-0 flex-1" style={{ minHeight: Math.max(56, count * 48) }}>
                <div
                  dir="ltr"
                  data-column={columnDay}
                  className="week-hours grid h-full"
                  style={{ gridTemplateColumns: "repeat(24, minmax(0, 1fr))", minHeight: Math.max(56, count * 48) }}
                  onPointerMove={(event) => {
                    if (!drag || drag.day !== columnDay) return;
                    const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest("[data-slot]");
                    if (!slot) return;
                    const hour = Number(slot.getAttribute("data-hour"));
                    if (Number(slot.getAttribute("data-day")) !== columnDay || Number.isNaN(hour)) return;
                    setDrag({ day: columnDay, anchor: drag.anchor, current: hour });
                  }}
                  onPointerUp={() => {
                    if (!drag || drag.day !== columnDay) return;
                    const next = drag;
                    setDrag(null);
                    finishDrag(next);
                  }}
                >
                  {HOURS.map((hour) => (
                    <button
                      key={hour}
                      type="button"
                      data-slot="1"
                      data-hour={hour}
                      data-day={columnDay}
                      aria-label={`${item.name} ${hourLabel(hour)}`}
                      className="h-full bg-transparent"
                      style={{ gridColumn: `${columnOf(hour)} / span 1`, gridRow: 1 }}
                      onPointerDown={(event) => {
                        const column = event.currentTarget.closest("[data-column]");
                        if (column instanceof HTMLElement) column.setPointerCapture(event.pointerId);
                        setDrag({ day: columnDay, anchor: hour, current: hour });
                      }}
                    />
                  ))}
                </div>
                <div className="pointer-events-none absolute inset-0">
                  {placed.map(({ task, lane }) => {
                    const live = nudge?.id === task.id;
                    const hour = live ? nudge.previewHour : task.hour;
                    const span = live ? nudge.previewDuration : taskSpan(task);
                    return (
                      <div
                        key={task.id}
                        dir="rtl"
                        className={"pointer-events-auto absolute z-10 overflow-hidden bg-transparent text-start " + (task.done ? "opacity-60" : "")}
                        style={{
                          top: 4 + lane * 46,
                          height: 42,
                          right: `calc(${hour} / 24 * 100%)`,
                          width: `calc(${span} / 24 * 100% - 3px)`,
                        }}
                        onContextMenu={(event) => {
                          event.preventDefault();
                          setPicked(task.id);
                          openEditor(task);
                          setMenuAt({ x: event.clientX, y: event.clientY });
                        }}
                      >
                        <button
                          type="button"
                          className="flex h-full w-full min-w-0 items-start gap-1 px-1 py-0.5 text-start"
                          onPointerDown={(event) => beginNudge(event, task, "move")}
                          onPointerMove={moveNudge}
                          onPointerUp={() => endNudge(task)}
                        >
                          {picked === task.id ? <span className="mt-1 size-2.5 shrink-0 rounded-full border border-fg" /> : null}
                          <span
                            className={"ink-sub line-clamp-2 min-w-0 flex-1 whitespace-normal break-words text-[11px] font-medium leading-snug " + (task.done ? "line-through" : "")}
                          >
                            {task.title}
                          </span>
                        </button>
                        <button
                          type="button"
                          aria-label="طوّل البلوك"
                          className="absolute inset-y-0 left-0 w-2 cursor-ew-resize"
                          onPointerDown={(event) => beginNudge(event, task, "resize")}
                          onPointerMove={moveNudge}
                          onPointerUp={() => endNudge(task)}
                        />
                      </div>
                    );
                  })}
                </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {clash ? <p className="px-4 py-2 text-sm text-danger">{clash}</p> : null}

      <div className="w-full shrink-0 px-4 pt-3">
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          onBlur={() => {
            if (note !== savedNote) setSettings({ weekNote: note.slice(0, 2000) });
          }}
          placeholder="ملاحظة"
          aria-label="ملاحظة"
          rows={3}
          className="read-plain block w-full min-h-24 resize-y rounded-sm border border-border px-3 py-2 text-sm outline-none"
        />
      </div>

      <div className="px-4 py-3">
        <button
          ref={plusRef}
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-border"
          aria-label={listening ? "وقف التسجيل" : "أدوات الجدول"}
          aria-expanded={toolsOpen}
          onClick={() => (listening ? void listen() : setToolsOpen((open) => !open))}
        >
          {listening ? <Mic className="size-5" /> : <Plus className="size-5" />}
        </button>
        <input
          ref={sheetRef}
          type="file"
          accept="image/*"
          className="sr-only"
          aria-label="أرفع صورة الجدول"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void readSheet(file);
          }}
        />
      </div>

      {planOpen ? (
        <form
          className="px-4 pb-4"
          onSubmit={(event) => {
            event.preventDefault();
            void arrange(draft);
          }}
        >
          <div className="read-plain mb-2 max-h-24 space-y-2 overflow-y-auto rounded-sm border border-border p-2">
            {lines.length === 0 ? <p className="text-sm text-muted">قول الخطة بأي كلام: صحيت متأخر وعايزة أظبط نومي وعندي فيزياء وكيميا وأحياء.</p> : null}
            {lines.map((line, index) => (
              <p key={`${line.role}-${index}`} className="text-sm">{line.text}</p>
            ))}
          </div>
          {hearing ? <p className="mb-2 text-sm">{hearing}</p> : null}
          {arranging ? <p className="mb-2 text-sm">بيرتّب البلوكات…</p> : null}
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="اكتب الخطة أو كمّل: أجّل الكيميا لبكرة"
            aria-label="خطة اليوم"
            rows={2}
            className="read-plain min-h-16 w-full resize-none rounded-sm border border-border px-3 py-2 outline-none"
          />
        </form>
      ) : null}

      {toolsOpen && plusRef.current && !listening ? (
        <KashkoolMenu
          anchor={plusRef.current}
          label="أدوات الجدول"
          onClose={() => setToolsOpen(false)}
          groups={[
            {
              title: "الجدول",
              items: [
                { id: "plan", label: "الخطة", Icon: NotebookPen, onSelect: () => setPlanOpen(true) },
                { id: "voice", label: "صوت", Icon: Mic, onSelect: () => void listen() },
                { id: "image", label: "أرفع صورة", Icon: ImagePlus, onSelect: () => sheetRef.current?.click() },
                { id: "arrange", label: "رتّب", Icon: ListChecks, onSelect: () => { setPlanOpen(true); if (draft.trim()) void arrange(draft); } },
                { id: "ics", label: "تصدير ICS", Icon: Download, onSelect: () => downloadText("جدول-كشكول.ics", tasksToIcs(tasks), "text/calendar") },
                { id: "summary", label: "ملخص الأسبوع", Icon: FileText, onSelect: () => onOpenSummary?.() },
                { id: "print", label: "طباعة", Icon: Printer, onSelect: () => setAfterSheet("print") },
                { id: "pdf", label: "تنزيل PDF", Icon: FileText, onSelect: () => setAfterSheet("pdf") },
              ],
            },
          ]}
        />
      ) : null}

      {menuAt && editor && editing ? (
        <KashkoolMenu
          anchor={menuAt}
          label="الحصة"
          onClose={() => setMenuAt(null)}
          groups={[{ title: "الحصة", items: [{ id: "delete", label: "مسح", Icon: Trash2, onSelect: () => { deleteTask(editing.id); setEditor(null); setPicked(null); } }] }]}
        >
          <div className="px-3 py-2">
            <p className="pb-1 text-[11px] text-muted">تعديل</p>
            <input
              value={editor.title}
              aria-label="اسم الحصة"
              className="h-11 w-full rounded-sm border border-border bg-transparent px-2 outline-none"
              onChange={(event) => setEditor({ ...editor, title: event.target.value })}
              onBlur={() => saveEditor()}
            />
            <input
              value={editor.detail}
              aria-label="تفصيلة"
              placeholder="تفصيلة"
              className="mt-2 h-11 w-full rounded-sm border border-border bg-transparent px-2 outline-none"
              onChange={(event) => setEditor({ ...editor, detail: event.target.value })}
              onBlur={() => saveEditor()}
            />
          </div>
          <p className="px-3 pb-1 pt-2 text-[11px] text-muted">لون الخط</p>
          {(
            [
              ["ink", "كحلي", "#1b2744"],
              ["clay", "بني فاتح", "#6a4a32"],
              ["slate", "أزرق", "#245a86"],
            ] as const
          ).map(([id, label, color]) => (
            <button
              key={id}
              type="button"
              className="flex h-11 w-full items-center gap-3 px-3 text-start text-sm"
              onClick={() => {
                setEditor({ ...editor, color: id });
                updateTask(editing.id, { color: id });
              }}
            >
              <span className="size-5 rounded-full border border-border" style={{ background: color }} />
              {label}
            </button>
          ))}
          <button
            type="button"
            className="flex h-11 w-full items-center gap-3 px-3 text-start text-sm"
            onClick={() => {
              const done = !editing.done;
              setEditor({ ...editor, done });
              updateTask(editing.id, { done });
            }}
          >
            <Check className="size-5 shrink-0" aria-hidden="true" />
            {editing.done ? "متعلمة خلّصت" : "علّمها خلّصت"}
          </button>
          <div className="flex items-center gap-2 px-3 py-2">
            <select
              value={copyDay}
              aria-label="انسخ ليوم"
              className="h-11 min-w-0 flex-1 rounded-sm border border-border bg-transparent px-2"
              onChange={(event) => setCopyDay(Number(event.target.value) as WeekDay)}
            >
              {WEEK_DAYS.map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </select>
            <button type="button" className="h-11 shrink-0 px-2 text-sm" onClick={copyTask}>انسخ</button>
          </div>
        </KashkoolMenu>
      ) : null}

      <SheetGate
        open={afterSheet !== null}
        confirmLabel={afterSheet === "print" ? "اطبع" : "نزّل"}
        onClose={() => setAfterSheet(null)}
        onConfirm={() => {
          const kind = afterSheet;
          setAfterSheet(null);
          if (kind === "print") {
            window.print();
            return;
          }
          if (kind === "pdf") void downloadWeekPdf();
        }}
      />
    </div>
  );
}
