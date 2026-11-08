import { DEFAULT_SETTINGS } from "./types.ts";
import type {
  AccentId,
  AppSection,
  AppSettings,
  BackdropId,
  CardEase,
  ColorKey,
  Conversation,
  Course,
  CourseInk,
  CourseMark,
  CustomColors,
  Drawing,
  DrawingKind,
  FileChat,
  FileChatMessage,
  Flashcard,
  FontFace,
  FontSize,
  InkId,
  Mode,
  Note,
  PageMark,
  PageMarkKind,
  PagePin,
  PaletteId,
  PaperStyle,
  PersistedStudy,
  ScriptId,
  SettingsPane,
  SheetDirection,
  StudyImage,
  StudyMessage,
  StudyTask,
  TaskColor,
  TaskIcon,
  WeekDay,
  SavedFile,
  QuizQuestion,
  LastPdf,
  CustomPalette,
} from "./types.ts";

export const CURRENT_STUDY_SCHEMA_VERSION = 1;

type UnknownRecord = Record<string, unknown>;

const THEMES = ["dark", "light"] as const;
const ACCENTS: readonly AccentId[] = ["sage", "clay", "slate", "dusk"];
const FONT_SIZES: readonly FontSize[] = ["sm", "md", "lg"];
const PALETTES: readonly PaletteId[] = ["paper", "sea", "garden", "night", "custom"];
const BACKDROPS: readonly BackdropId[] = ["plain", "mist", "lagoon", "sand", "bloom", "image"];
const FONTS: readonly FontFace[] = ["plex", "cairo", "tajawal", "almarai", "readex"];
const SETTINGS_PANES: readonly SettingsPane[] = ["colors", "backdrop", "font", "toggles"];
const PAPER_STYLES: readonly PaperStyle[] = ["lines", "cream", "margin", "night", "walnut"];
const INKS: readonly InkId[] = ["navy", "brown", "blue"];
const SHEET_DIRECTIONS: readonly SheetDirection[] = ["portrait", "landscape"];
const SCRIPTS: readonly ScriptId[] = ["clear", "naskh", "kashkool", "modern", "hand"];
const MODES: readonly Mode[] = ["explain", "quiz", "summary", "study", "exam", "translate", "cards", "visual", "plan", "timetable"];
const EASES: readonly CardEase[] = ["new", "easy", "hard"];
const COURSE_MARKS: readonly CourseMark[] = ["auto", "mortar", "heart", "lung", "molecule", "letter"];
const COURSE_INKS: readonly CourseInk[] = ["navy", "brown", "blue", "red"];
const DRAWING_KINDS: readonly DrawingKind[] = ["table", "chart", "diagram", "timeline", "tree", "illustration"];
const PAGE_MARK_KINDS: readonly PageMarkKind[] = ["marker", "underline", "circle"];
const APP_SECTIONS: readonly AppSection[] = ["home", "chat", "notes", "cards", "files", "drawings", "week", "summary", "exam"];
const TASK_COLORS: readonly TaskColor[] = ["sage", "ink", "clay", "slate", "dusk", "honey"];
const TASK_ICONS: readonly TaskIcon[] = [
  "book",
  "lab",
  "calc",
  "lang",
  "pen",
  "laptop",
  "sport",
  "bus",
  "coffee",
  "people",
  "atom",
  "law",
];
const WEEK_DAYS: readonly WeekDay[] = [0, 1, 2, 3, 4, 5, 6];
const COLOR_KEYS: readonly ColorKey[] = ["page", "line", "ground", "title", "subtitle", "text", "ink"];
const MESSAGE_ROLES = ["user", "assistant"] as const;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function asNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function asBoolean(value: unknown): boolean | null {
  return typeof value === "boolean" ? value : null;
}

function pickEnum<T extends string | number>(value: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

function normalizeArray<T>(value: unknown, parse: (item: unknown) => T | null): T[] {
  if (!Array.isArray(value)) return [];
  const out: T[] = [];
  for (const item of value) {
    const parsed = parse(item);
    if (parsed) out.push(parsed);
  }
  return out;
}

function deepCloneDefaults(): AppSettings {
  return {
    ...DEFAULT_SETTINGS,
    customPalette: { ...DEFAULT_SETTINGS.customPalette, accents: [...DEFAULT_SETTINGS.customPalette.accents] },
    courseOpened: { ...DEFAULT_SETTINGS.courseOpened },
    lastPdf: DEFAULT_SETTINGS.lastPdf ? { ...DEFAULT_SETTINGS.lastPdf } : null,
    customColors: DEFAULT_SETTINGS.customColors ? { ...DEFAULT_SETTINGS.customColors } : null,
  };
}

function parseRecordOfNumbers(value: unknown): Record<string, number> {
  if (!isRecord(value)) return {};
  const out: Record<string, number> = {};
  for (const [key, raw] of Object.entries(value)) {
    const parsed = asNumber(raw);
    if (parsed !== null) out[key] = parsed;
  }
  return out;
}

function parseCustomPalette(value: unknown, fallback: CustomPalette): CustomPalette {
  if (!isRecord(value)) return fallback;
  const bg = asString(value.bg) ?? fallback.bg;
  const accents = Array.isArray(value.accents) ? value.accents.filter((item): item is string => typeof item === "string") : fallback.accents;
  return { bg, accents: accents.length ? accents : fallback.accents };
}

function parseLastPdf(value: unknown): LastPdf | null {
  if (!isRecord(value)) return null;
  const fileId = asString(value.fileId);
  const page = asNumber(value.page);
  const name = asString(value.name);
  if (!fileId || page === null || !name) return null;
  return { fileId, page, name };
}

function parseCustomColors(value: unknown): CustomColors | null {
  if (!isRecord(value)) return null;
  const out: CustomColors = {};
  for (const key of COLOR_KEYS) {
    const color = asString(value[key]);
    if (color) out[key] = color;
  }
  return Object.keys(out).length > 0 ? out : null;
}

function parseSettings(value: unknown): AppSettings {
  const defaults = deepCloneDefaults();
  if (!isRecord(value)) return defaults;

  return {
    theme: pickEnum(value.theme, THEMES, defaults.theme),
    accent: pickEnum(value.accent, ACCENTS, defaults.accent),
    font: pickEnum(value.font, FONT_SIZES, defaults.font),
    navCollapsed: asBoolean(value.navCollapsed) ?? defaults.navCollapsed,
    fullscreen: asBoolean(value.fullscreen) ?? defaults.fullscreen,
    palette: pickEnum(value.palette, PALETTES, defaults.palette),
    customPalette: parseCustomPalette(value.customPalette, defaults.customPalette),
    sessionTimer: asBoolean(value.sessionTimer) ?? defaults.sessionTimer,
    hardPrompt: asBoolean(value.hardPrompt) ?? defaults.hardPrompt,
    pinCourse: asBoolean(value.pinCourse) ?? defaults.pinCourse,
    autoNight: asBoolean(value.autoNight) ?? defaults.autoNight,
    resumePdf: asBoolean(value.resumePdf) ?? defaults.resumePdf,
    pinnedCourseId: asString(value.pinnedCourseId) ?? null,
    lastPdf: parseLastPdf(value.lastPdf),
    courseOpened: parseRecordOfNumbers(value.courseOpened),
    backdrop: pickEnum(value.backdrop, BACKDROPS, defaults.backdrop),
    backdropImage: asString(value.backdropImage) ?? null,
    headingFont: pickEnum(value.headingFont, FONTS, defaults.headingFont),
    bodyFont: pickEnum(value.bodyFont, FONTS, defaults.bodyFont),
    settingsPane: pickEnum(value.settingsPane, SETTINGS_PANES, defaults.settingsPane),
    weekNote: asString(value.weekNote) ?? defaults.weekNote,
    paperStyle: pickEnum(value.paperStyle, PAPER_STYLES, defaults.paperStyle),
    ink: pickEnum(value.ink, INKS, defaults.ink),
    sheetDirection: pickEnum(value.sheetDirection, SHEET_DIRECTIONS, defaults.sheetDirection),
    script: pickEnum(value.script, SCRIPTS, defaults.script),
    customColors: parseCustomColors(value.customColors),
  };
}

function parseStudyImage(value: unknown): StudyImage | null {
  if (!isRecord(value)) return null;
  const id = asString(value.id);
  const dataUrl = asString(value.dataUrl);
  if (!id || !dataUrl) return null;
  return { id, dataUrl };
}

function parseQuizQuestion(value: unknown): QuizQuestion | null {
  if (!isRecord(value)) return null;
  const id = asString(value.id);
  const prompt = asString(value.prompt);
  const answer = asNumber(value.answer);
  const why = asString(value.why);
  const choices = Array.isArray(value.choices) ? value.choices.filter((item): item is string => typeof item === "string") : null;
  if (!id || !prompt || answer === null || !why || !choices) return null;
  return { id, prompt, choices, answer, why };
}

function parsePicks(value: unknown): Record<string, number> | undefined {
  if (!isRecord(value)) return undefined;
  const picks: Record<string, number> = {};
  for (const [key, raw] of Object.entries(value)) {
    const parsed = asNumber(raw);
    if (parsed !== null) picks[key] = parsed;
  }
  return Object.keys(picks).length ? picks : undefined;
}

function parseStudyMessage(value: unknown): StudyMessage | null {
  if (!isRecord(value)) return null;
  const id = asString(value.id);
  const role = pickEnum(value.role, MESSAGE_ROLES, "" as (typeof MESSAGE_ROLES)[number] | "");
  const text = asString(value.text);
  const createdAt = asNumber(value.createdAt);
  if (!id || !role || text === null || createdAt === null) return null;

  const images = normalizeArray(value.images, parseStudyImage);
  const quiz = normalizeArray(value.quiz, parseQuizQuestion);
  const message: StudyMessage = { id, role, text, createdAt };
  const fileName = asString(value.fileName);
  const extracted = asString(value.extracted);
  const translation = asString(value.translation);
  const audioId = asString(value.audioId);
  const unclear = asBoolean(value.unclear);
  const picks = parsePicks(value.picks);
  if (images.length) message.images = images;
  if (fileName) message.fileName = fileName;
  if (extracted) message.extracted = extracted;
  if (translation) message.translation = translation;
  if (quiz.length) message.quiz = quiz;
  if (picks) message.picks = picks;
  if (audioId) message.audioId = audioId;
  if (unclear !== null) message.unclear = unclear;
  return message;
}

function parseConversation(value: unknown): Conversation | null {
  if (!isRecord(value)) return null;
  const id = asString(value.id);
  const title = asString(value.title);
  const updatedAt = asNumber(value.updatedAt);
  if (!id || !title || updatedAt === null) return null;
  return {
    id,
    title,
    updatedAt,
    messages: normalizeArray(value.messages, parseStudyMessage),
  };
}

function parseNote(value: unknown): Note | null {
  if (!isRecord(value)) return null;
  const id = asString(value.id);
  const title = asString(value.title);
  const body = asString(value.body);
  const createdAt = asNumber(value.createdAt);
  const updatedAt = asNumber(value.updatedAt);
  if (!id || !title || body === null || createdAt === null || updatedAt === null) return null;
  const note: Note = { id, title, body, createdAt, updatedAt };
  const images = normalizeArray(value.images, parseStudyImage);
  const chatId = asString(value.chatId);
  if (images.length) note.images = images;
  if (chatId) note.chatId = chatId;
  return note;
}

function parseCard(value: unknown): Flashcard | null {
  if (!isRecord(value)) return null;
  const id = asString(value.id);
  const front = asString(value.front);
  const back = asString(value.back);
  const ease = pickEnum(value.ease, EASES, "" as CardEase | "");
  const createdAt = asNumber(value.createdAt);
  if (!id || front === null || back === null || !ease || createdAt === null) return null;
  const courseId = asString(value.courseId);
  const fileId = asString(value.fileId);
  return {
    id,
    front,
    back,
    ease,
    createdAt,
    courseId: courseId ?? undefined,
    fileId: fileId ?? undefined,
  };
}

function parseTask(value: unknown): StudyTask | null {
  if (!isRecord(value)) return null;
  const id = asString(value.id);
  const day = pickEnum(value.day, WEEK_DAYS, -1 as WeekDay | -1);
  const hour = asNumber(value.hour);
  const title = asString(value.title);
  const detail = asString(value.detail);
  const color = pickEnum(value.color, TASK_COLORS, "" as TaskColor | "");
  const icon = pickEnum(value.icon, TASK_ICONS, "" as TaskIcon | "");
  if (!id || day === -1 || hour === null || title === null || detail === null || !color || !icon) return null;
  const duration = asNumber(value.duration);
  const done = asBoolean(value.done);
  return {
    id,
    day,
    hour,
    title,
    detail,
    color,
    icon,
    duration: duration ?? undefined,
    done: done ?? undefined,
  };
}

function parseSavedFile(value: unknown): SavedFile | null {
  if (!isRecord(value)) return null;
  const id = asString(value.id);
  const name = asString(value.name);
  const mime = asString(value.mime);
  const size = asNumber(value.size);
  const addedAt = asNumber(value.addedAt);
  if (!id || !name || !mime || size === null || addedAt === null) return null;
  const courseId = asString(value.courseId);
  const done = asBoolean(value.done);
  const order = asNumber(value.order);
  return {
    id,
    name,
    mime,
    size,
    addedAt,
    courseId: courseId ?? undefined,
    done: done ?? undefined,
    order: order ?? undefined,
  };
}

function parseCourse(value: unknown): Course | null {
  if (!isRecord(value)) return null;
  const id = asString(value.id);
  const name = asString(value.name);
  const createdAt = asNumber(value.createdAt);
  if (!id || !name || createdAt === null) return null;
  const mark = pickEnum(value.mark, COURSE_MARKS, "auto");
  const color = pickEnum(value.color, COURSE_INKS, "" as CourseInk | "");
  return {
    id,
    name,
    createdAt,
    mark: mark === "auto" ? undefined : mark,
    color: color || undefined,
  };
}

function parsePin(value: unknown): PagePin | null {
  if (!isRecord(value)) return null;
  const id = asString(value.id);
  const fileId = asString(value.fileId);
  const page = asNumber(value.page);
  const text = asString(value.text);
  const updatedAt = asNumber(value.updatedAt);
  if (!id || !fileId || page === null || text === null || updatedAt === null) return null;
  return { id, fileId, page, text, updatedAt };
}

function parseFileChatMessage(value: unknown): FileChatMessage | null {
  if (!isRecord(value)) return null;
  const id = asString(value.id);
  const role = pickEnum(value.role, MESSAGE_ROLES, "" as (typeof MESSAGE_ROLES)[number] | "");
  const text = asString(value.text);
  const page = asNumber(value.page);
  if (!id || !role || text === null || page === null) return null;
  const svg = asString(value.svg);
  return { id, role, text, page, svg: svg ?? undefined };
}

function parseFileChat(value: unknown): FileChat | null {
  if (!isRecord(value)) return null;
  const fileId = asString(value.fileId);
  if (!fileId) return null;
  return {
    fileId,
    messages: normalizeArray(value.messages, parseFileChatMessage),
  };
}

function parseDrawing(value: unknown): Drawing | null {
  if (!isRecord(value)) return null;
  const id = asString(value.id);
  const title = asString(value.title);
  const kind = pickEnum(value.kind, DRAWING_KINDS, "" as DrawingKind | "");
  const svg = asString(value.svg);
  const createdAt = asNumber(value.createdAt);
  if (!id || title === null || !kind || svg === null || createdAt === null) return null;
  const courseId = asString(value.courseId);
  const fileId = asString(value.fileId);
  return {
    id,
    title,
    kind,
    svg,
    createdAt,
    courseId: courseId ?? undefined,
    fileId: fileId ?? undefined,
  };
}

function parsePageMark(value: unknown): PageMark | null {
  if (!isRecord(value)) return null;
  const id = asString(value.id);
  const fileId = asString(value.fileId);
  const page = asNumber(value.page);
  const kind = pickEnum(value.kind, PAGE_MARK_KINDS, "" as PageMarkKind | "");
  const text = asString(value.text);
  if (!id || !fileId || page === null || !kind || text === null) return null;
  const rects = normalizeArray(value.rects, (rect) => {
    if (!isRecord(rect)) return null;
    const x = asNumber(rect.x);
    const y = asNumber(rect.y);
    const w = asNumber(rect.w);
    const h = asNumber(rect.h);
    if (x === null || y === null || w === null || h === null) return null;
    return { x, y, w, h };
  });
  return {
    id,
    fileId,
    page,
    kind,
    text,
    rects,
  };
}

export function normalizePersistedStudy(value: unknown): PersistedStudy {
  const source = isRecord(value) ? value : {};
  const conversations = normalizeArray(source.conversations, parseConversation);
  const activeId = asString(source.activeId);
  const normalizedActiveId =
    conversations.length === 0
      ? null
      : activeId && conversations.some((conversation) => conversation.id === activeId)
        ? activeId
        : conversations[0].id;

  return {
    schemaVersion: CURRENT_STUDY_SCHEMA_VERSION,
    conversations,
    notes: normalizeArray(source.notes, parseNote),
    cards: normalizeArray(source.cards, parseCard),
    tasks: normalizeArray(source.tasks, parseTask),
    files: normalizeArray(source.files, parseSavedFile),
    courses: normalizeArray(source.courses, parseCourse),
    pins: normalizeArray(source.pins, parsePin),
    fileChats: normalizeArray(source.fileChats, parseFileChat),
    drawings: normalizeArray(source.drawings, parseDrawing),
    pageMarks: normalizeArray(source.pageMarks, parsePageMark),
    lastSection: APP_SECTIONS.includes(source.lastSection as AppSection)
      ? (source.lastSection as AppSection)
      : null,
    settings: parseSettings(source.settings),
    activeId: normalizedActiveId,
  };
}

export function migratePersistedStudy(value: unknown): PersistedStudy {
  const source = isRecord(value) ? value : {};
  const schemaVersion = asNumber(source.schemaVersion) ?? 0;

  if (schemaVersion >= CURRENT_STUDY_SCHEMA_VERSION) {
    return normalizePersistedStudy(source);
  }

  return normalizePersistedStudy(source);
}
