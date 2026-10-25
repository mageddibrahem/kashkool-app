import { useRef, useState } from "react";
import { Bookmark, Download, Layers, Moon, Pin, Timer, Upload, X } from "lucide-react";
import { PaperSamples } from "@/components/study/paper-samples";
import { downloadText } from "@/lib/study/ics";
import { useStudy } from "@/lib/study/store";
import type { Conversation, Course, Drawing, DrawingKind, Flashcard, Note, StudyImage, StudyMessage, StudyTask, WeekDay } from "@/lib/study/types";

function asNote(value: unknown): Note | null {
  if (!value || typeof value !== "object") return null;
  const note = value as Note;
  if (typeof note.title !== "string" || typeof note.body !== "string") return null;
  return {
    id: typeof note.id === "string" ? note.id : crypto.randomUUID(),
    title: note.title.slice(0, 200),
    body: note.body.slice(0, 20000),
    images: Array.isArray(note.images) ? note.images.slice(0, 4) : [],
    createdAt: Number(note.createdAt) || Date.now(),
    updatedAt: Number(note.updatedAt) || Date.now(),
  };
}

function asTask(value: unknown): StudyTask | null {
  if (!value || typeof value !== "object") return null;
  const task = value as StudyTask;
  if (typeof task.title !== "string" || task.day < 0 || task.day > 6) return null;
  return {
    id: typeof task.id === "string" ? task.id : crypto.randomUUID(),
    day: task.day as WeekDay,
    hour: Math.max(0, Math.min(23, Number(task.hour) || 0)),
    duration: Math.max(0.5, Math.min(24, Number(task.duration) || 1)),
    title: task.title.slice(0, 80),
    detail: typeof task.detail === "string" ? task.detail.slice(0, 200) : "",
    color: task.color || "sage",
    icon: task.icon || "book",
    done: !!task.done,
  };
}

function asCard(value: unknown): Flashcard | null {
  if (!value || typeof value !== "object") return null;
  const card = value as Flashcard;
  if (typeof card.front !== "string" || typeof card.back !== "string") return null;
  return {
    id: typeof card.id === "string" ? card.id : crypto.randomUUID(),
    front: card.front.slice(0, 500),
    back: card.back.slice(0, 1000),
    ease: card.ease === "easy" || card.ease === "hard" ? card.ease : "new",
    createdAt: Number(card.createdAt) || Date.now(),
    courseId: typeof card.courseId === "string" ? card.courseId : undefined,
    fileId: typeof card.fileId === "string" ? card.fileId : undefined,
  };
}

const DRAWING_KINDS = new Set<DrawingKind>(["table", "chart", "diagram", "timeline", "tree", "illustration"]);

function asImage(value: unknown): StudyImage | null {
  if (!value || typeof value !== "object") return null;
  const image = value as StudyImage;
  if (typeof image.dataUrl !== "string" || image.dataUrl.length > 900_000) return null;
  return { id: typeof image.id === "string" ? image.id : crypto.randomUUID(), dataUrl: image.dataUrl };
}

function asMessage(value: unknown): StudyMessage | null {
  if (!value || typeof value !== "object") return null;
  const message = value as StudyMessage;
  if ((message.role !== "user" && message.role !== "assistant") || typeof message.text !== "string") return null;
  const images = Array.isArray(message.images) ? message.images.map(asImage).filter((item): item is StudyImage => item !== null).slice(0, 4) : undefined;
  return {
    id: typeof message.id === "string" ? message.id : crypto.randomUUID(),
    role: message.role,
    text: message.text.slice(0, 20000),
    createdAt: Number(message.createdAt) || Date.now(),
    images: images?.length ? images : undefined,
    fileName: typeof message.fileName === "string" ? message.fileName.slice(0, 180) : undefined,
    extracted: typeof message.extracted === "string" ? message.extracted.slice(0, 20000) : undefined,
    translation: typeof message.translation === "string" ? message.translation.slice(0, 20000) : undefined,
    unclear: message.unclear ? true : undefined,
  };
}

function asConversation(value: unknown): Conversation | null {
  if (!value || typeof value !== "object") return null;
  const chat = value as Conversation;
  if (!Array.isArray(chat.messages)) return null;
  return {
    id: typeof chat.id === "string" ? chat.id : crypto.randomUUID(),
    title: typeof chat.title === "string" ? chat.title.slice(0, 120) : "محادثة",
    updatedAt: Number(chat.updatedAt) || Date.now(),
    messages: chat.messages.slice(0, 80).map(asMessage).filter((item): item is StudyMessage => item !== null),
  };
}

function asCourse(value: unknown): Course | null {
  if (!value || typeof value !== "object") return null;
  const course = value as Course;
  if (typeof course.name !== "string") return null;
  const marks = new Set(["auto", "mortar", "heart", "lung", "molecule", "letter"]);
  const inks = new Set(["navy", "brown", "blue", "red"]);
  const mark = typeof course.mark === "string" && marks.has(course.mark) && course.mark !== "auto" ? course.mark : undefined;
  const color = typeof course.color === "string" && inks.has(course.color) ? course.color : undefined;
  return {
    id: typeof course.id === "string" ? course.id : crypto.randomUUID(),
    name: course.name.slice(0, 40),
    createdAt: Number(course.createdAt) || Date.now(),
    mark,
    color,
  };
}

function asDrawing(value: unknown): Drawing | null {
  if (!value || typeof value !== "object") return null;
  const drawing = value as Drawing;
  if (typeof drawing.title !== "string" || typeof drawing.svg !== "string" || !DRAWING_KINDS.has(drawing.kind)) return null;
  return {
    id: typeof drawing.id === "string" ? drawing.id : crypto.randomUUID(),
    title: drawing.title.slice(0, 120),
    kind: drawing.kind,
    svg: drawing.svg.slice(0, 200_000),
    courseId: typeof drawing.courseId === "string" ? drawing.courseId : undefined,
    fileId: typeof drawing.fileId === "string" ? drawing.fileId : undefined,
    createdAt: Number(drawing.createdAt) || Date.now(),
  };
}

const TOGGLES = [
  ["sessionTimer", "مؤقت الحصة", Timer],
  ["hardPrompt", "سؤال من البطاقات الصعبة", Layers],
  ["pinCourse", "تثبيت كورس", Pin],
  ["autoNight", "ليلي تلقائي", Moon],
  ["resumePdf", "اختصار كمّل", Bookmark],
] as const;

export function SettingsDialog({ onClose }: { onClose: () => void }) {
  const settings = useStudy((s) => s.settings);
  const setSettings = useStudy((s) => s.setSettings);
  const importBackup = useStudy((s) => s.importBackup);
  const fileRef = useRef<HTMLInputElement>(null);
  const [backupNote, setBackupNote] = useState("");

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-fg/20 p-4" onClick={onClose}>
      <div
        className="read-plain mx-auto flex min-h-full max-w-5xl flex-col items-center gap-6 rounded-sm border border-border px-4 py-6"
        role="dialog"
        aria-label="تخصيص"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex w-full items-center justify-end">
          <button type="button" className="inline-flex size-11 items-center justify-center" aria-label="اقفل" onClick={onClose}>
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <PaperSamples />
        <div className="flex flex-wrap items-center justify-center gap-2">
          {TOGGLES.map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              aria-label={label}
              aria-pressed={settings[key]}
              className={"inline-flex size-11 items-center justify-center rounded-sm border " + (settings[key] ? "border-fg text-fg" : "border-border text-muted")}
              onClick={() => setSettings({ [key]: !settings[key] })}
            >
              <Icon className="size-5" aria-hidden="true" />
            </button>
          ))}
          <button
            type="button"
            aria-label="نزّل النسخة"
            className="inline-flex size-11 items-center justify-center rounded-sm border border-border"
            onClick={() => {
              const state = useStudy.getState();
              downloadText(
                "kashkool-backup.json",
                JSON.stringify({
                  kind: "kashkool-backup",
                  version: 2,
                  notes: state.notes,
                  tasks: state.tasks,
                  cards: state.cards,
                  conversations: state.conversations,
                  courses: state.courses,
                  drawings: state.drawings,
                  weekNote: state.settings.weekNote ?? "",
                }),
                "application/json",
              );
              setBackupNote("اتحمّلت النسخة الاحتياطية.");
            }}
          >
            <Download className="size-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="رجّع النسخة"
            className="inline-flex size-11 items-center justify-center rounded-sm border border-border"
            onClick={() => fileRef.current?.click()}
          >
            <Upload className="size-5" aria-hidden="true" />
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file) return;
              void file.text().then((text) => {
                try {
                  const data = JSON.parse(text) as {
                    kind?: string;
                    notes?: unknown[];
                    tasks?: unknown[];
                    cards?: unknown[];
                    conversations?: unknown[];
                    courses?: unknown[];
                    drawings?: unknown[];
                    weekNote?: unknown;
                  };
                  if (data.kind !== "kashkool-backup" || !Array.isArray(data.notes) || !Array.isArray(data.tasks) || !Array.isArray(data.cards)) {
                    setBackupNote("الملف مش نسخة كشكول.");
                    return;
                  }
                  importBackup({
                    notes: data.notes.map(asNote).filter((item): item is Note => item !== null),
                    tasks: data.tasks.map(asTask).filter((item): item is StudyTask => item !== null),
                    cards: data.cards.map(asCard).filter((item): item is Flashcard => item !== null),
                    conversations: Array.isArray(data.conversations)
                      ? data.conversations.map(asConversation).filter((item): item is Conversation => item !== null)
                      : undefined,
                    courses: Array.isArray(data.courses) ? data.courses.map(asCourse).filter((item): item is Course => item !== null) : undefined,
                    drawings: Array.isArray(data.drawings) ? data.drawings.map(asDrawing).filter((item): item is Drawing => item !== null) : undefined,
                  });
                  if (typeof data.weekNote === "string") setSettings({ weekNote: data.weekNote.slice(0, 2000) });
                  setBackupNote("رجّعت النسخة الاحتياطية.");
                } catch {
                  setBackupNote("الملف مش سليم.");
                }
              });
            }}
          />
        </div>
        {backupNote ? <p className="text-sm text-muted">{backupNote}</p> : null}
      </div>
    </div>
  );
}
