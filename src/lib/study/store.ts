import { create } from "zustand";
import { deleteBlob, loadStudy, putBlob, saveStudy } from "@/lib/study/idb";
import { conversationToNote, messageToNote } from "@/lib/study/note-text";
import { CURRENT_STUDY_SCHEMA_VERSION } from "@/lib/study/persistence-schema";
import type {
  AppSection,
  AppSettings,
  Conversation,
  Course,
  CourseInk,
  CourseMark,
  Drawing,
  FileChat,
  FileChatMessage,
  Flashcard,
  Note,
  OpenPage,
  PageMark,
  PagePin,
  PendingTurn,
  QuizQuestion,
  SavedFile,
  StudyImage,
  StudyMessage,
  StudyTask,
} from "@/lib/study/types";
import { DEFAULT_SETTINGS } from "@/lib/study/types";

type UndoAction = {
  label: string;
  restore: () => void;
  discard?: () => void;
};

type StudyState = {
  ready: boolean;
  conversations: Conversation[];
  notes: Note[];
  cards: Flashcard[];
  tasks: StudyTask[];
  files: SavedFile[];
  courses: Course[];
  pins: PagePin[];
  fileChats: FileChat[];
  drawings: Drawing[];
  pageMarks: PageMark[];
  lastSection: AppSection | null;
  settings: AppSettings;
  activeId: string | null;
  pending: PendingTurn | null;
  error: string | null;
  hydrate: () => Promise<void>;
  newChat: () => void;
  selectChat: (id: string) => void;
  deleteChat: (id: string) => void;
  addUserMessage: (chatId: string, text: string, images: StudyImage[], fileName?: string, audioId?: string) => void;
  addAssistantMessage: (
    chatId: string,
    text: string,
    quiz: QuizQuestion[] | null,
    meta?: { extracted?: string; unclear?: boolean },
  ) => void;
  setPending: (pending: PendingTurn | null) => void;
  setError: (error: string | null) => void;
  pickAnswer: (chatId: string, messageId: string, questionId: string, choice: number) => void;
  saveChatAsNote: (chatId: string) => string | null;
  saveMessageAsNote: (chatId: string, messageId: string) => string | null;
  updateNote: (id: string, patch: { title?: string; body?: string; images?: StudyImage[] }) => void;
  deleteNote: (id: string) => void;
  addNote: (title: string, body: string, images?: StudyImage[]) => string | null;
  addCards: (items: { front: string; back: string }[], courseId?: string, fileId?: string) => void;
  setCardEase: (id: string, ease: Flashcard["ease"]) => void;
  deleteCard: (id: string) => void;
  addDrawing: (drawing: Drawing) => void;
  deleteDrawing: (id: string) => void;
  setSettings: (patch: Partial<AppSettings>) => void;
  patchMessage: (chatId: string, messageId: string, patch: Partial<StudyMessage>) => void;
  addTask: (task: StudyTask) => void;
  updateTask: (id: string, patch: Partial<StudyTask>) => void;
  deleteTask: (id: string) => void;
  importBackup: (payload: {
    notes: Note[];
    tasks: StudyTask[];
    cards: Flashcard[];
    conversations?: Conversation[];
    courses?: Course[];
    drawings?: Drawing[];
  }) => void;
  addFile: (file: File, courseId?: string) => Promise<string | null>;
  deleteFile: (id: string) => Promise<void>;
  addCourse: (name: string, look?: { mark?: CourseMark; color?: CourseInk }) => string | null;
  updateCourse: (id: string, patch: { name?: string; mark?: CourseMark; color?: CourseInk }) => void;
  renameCourse: (id: string, name: string) => void;
  deleteCourse: (id: string) => void;
  updateFile: (id: string, patch: { done?: boolean }) => void;
  reorderFiles: (courseId: string | null, ids: string[]) => void;
  addPageMark: (mark: PageMark) => void;
  removePageMark: (id: string) => void;
  pinPage: (fileId: string, page: number, text: string) => void;
  appendFileChat: (fileId: string, message: FileChatMessage) => void;
  setLastSection: (section: AppSection) => void;
  undo: () => void;
  dismissUndo: () => void;
  undoAction: UndoAction | null;
  savedAt: number;
  openPage: OpenPage | null;
  setOpenPage: (page: OpenPage | null) => void;
};

let saveTimer: ReturnType<typeof setTimeout> | null = null;
let hydrating = false;

function snapshot(state: StudyState) {
  return {
    schemaVersion: CURRENT_STUDY_SCHEMA_VERSION,
    conversations: state.conversations,
    notes: state.notes,
    cards: state.cards,
    tasks: state.tasks,
    files: state.files,
    courses: state.courses,
    pins: state.pins,
    fileChats: state.fileChats,
    drawings: state.drawings,
    pageMarks: state.pageMarks,
    lastSection: state.lastSection,
    settings: state.settings,
    activeId: state.activeId,
  };
}

function scheduleSave(state: StudyState) {
  if (!state.ready) return;
  if (saveTimer) clearTimeout(saveTimer);
  const data = snapshot(state);
  saveTimer = setTimeout(() => {
    void saveStudy(data).then(() => {
      useStudy.setState({ savedAt: Date.now() });
    });
  }, 180);
}

function titleFrom(text: string, hasImage: boolean): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean) return clean.slice(0, 42);
  if (hasImage) return "صورة للمذاكرة";
  return "محادثة جديدة";
}

function blankChat(): Conversation {
  return {
    id: crypto.randomUUID(),
    title: "محادثة جديدة",
    updatedAt: Date.now(),
    messages: [],
  };
}

const starter = blankChat();

export const useStudy = create<StudyState>((set, get) => {
  const write = (partial: Partial<StudyState>) => {
    if (!get().ready) return;
    set(partial);
    scheduleSave(get());
  };

  const pushUndo = (action: UndoAction) => {
    const previous = get().undoAction;
    previous?.discard?.();
    set({ undoAction: action });
  };

  return {
    ready: false,
    conversations: [starter],
    notes: [],
    cards: [],
    tasks: [],
    files: [],
    courses: [],
    pins: [],
    fileChats: [],
    drawings: [],
    pageMarks: [],
    lastSection: null,
    settings: DEFAULT_SETTINGS,
    activeId: starter.id,
    pending: null,
    error: null,
    undoAction: null,
    savedAt: 0,
    openPage: null,

    hydrate: async () => {
      if (hydrating || get().ready) return;
      hydrating = true;
      try {
        const saved = await loadStudy();
        if (saved && saved.conversations.length > 0) {
          const activeId = saved.conversations.some((c) => c.id === saved.activeId)
            ? saved.activeId
            : saved.conversations[0].id;
          set({
            conversations: saved.conversations,
            notes: saved.notes ?? [],
            cards: saved.cards ?? [],
            tasks: saved.tasks ?? [],
            files: saved.files ?? [],
            courses: saved.courses ?? [],
            pins: saved.pins ?? [],
            fileChats: saved.fileChats ?? [],
            drawings: saved.drawings ?? [],
            pageMarks: saved.pageMarks ?? [],
            lastSection: saved.lastSection ?? null,
            settings: { ...DEFAULT_SETTINGS, ...saved.settings },
            activeId,
            ready: true,
          });
          return;
        }
        const chat = get().conversations[0] ?? blankChat();
        set({
          conversations: get().conversations.length ? get().conversations : [chat],
          notes: saved?.notes ?? [],
          cards: saved?.cards ?? [],
          tasks: saved?.tasks ?? [],
          files: saved?.files ?? [],
          courses: saved?.courses ?? [],
          pins: saved?.pins ?? [],
          fileChats: saved?.fileChats ?? [],
          drawings: saved?.drawings ?? [],
          pageMarks: saved?.pageMarks ?? [],
          lastSection: saved?.lastSection ?? null,
          settings: { ...DEFAULT_SETTINGS, ...saved?.settings },
          activeId: get().activeId ?? chat.id,
          ready: true,
        });
        scheduleSave(get());
      } catch {
        const chat = blankChat();
        set({
          conversations: [chat],
          notes: [],
          cards: [],
          tasks: [],
          files: [],
          courses: [],
          pins: [],
          fileChats: [],
          drawings: [],
          pageMarks: [],
          lastSection: null,
          settings: DEFAULT_SETTINGS,
          activeId: chat.id,
          ready: true,
        });
      }
    },

    newChat: () => {
      const { conversations, activeId } = get();
      const current = conversations.find((c) => c.id === activeId);
      if (current && current.messages.length === 0) return;
      const chat = blankChat();
      write({
        conversations: [chat, ...conversations],
        activeId: chat.id,
        error: null,
      });
    },

    selectChat: (id) => {
      write({ activeId: id, error: null });
    },

    deleteChat: (id) => {
      const { conversations, activeId } = get();
      const removed = conversations.find((chat) => chat.id === id);
      if (!removed) return;
      const rest = conversations.filter((chat) => chat.id !== id);
      pushUndo({
        label: "المحادثة اتمسحت",
        restore: () => write({ conversations, activeId, undoAction: null }),
      });
      if (rest.length === 0) {
        const chat = blankChat();
        write({ conversations: [chat], activeId: chat.id });
        return;
      }
      write({
        conversations: rest,
        activeId: activeId === id ? rest[0].id : activeId,
      });
    },

    addUserMessage: (chatId, text, images, fileName, audioId) => {
      const msg: StudyMessage = {
        id: crypto.randomUUID(),
        role: "user",
        text,
        images: images.length ? images : undefined,
        fileName,
        audioId,
        createdAt: Date.now(),
      };
      write({
        error: null,
        conversations: get().conversations.map((conv) => {
          if (conv.id !== chatId) return conv;
          const title =
            conv.messages.length === 0 ? titleFrom(text, images.length > 0) : conv.title;
          return {
            ...conv,
            title,
            updatedAt: Date.now(),
            messages: [...conv.messages, msg],
          };
        }),
      });
    },

    addAssistantMessage: (chatId, text, quiz, meta) => {
      const msg: StudyMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        text,
        quiz: quiz ?? undefined,
        extracted: meta?.extracted || undefined,
        unclear: meta?.unclear || undefined,
        createdAt: Date.now(),
      };
      write({
        conversations: get().conversations.map((conv) => {
          if (conv.id !== chatId) return conv;
          return { ...conv, updatedAt: Date.now(), messages: [...conv.messages, msg] };
        }),
      });
    },

    setPending: (pending) => set({ pending }),
    setError: (error) => set({ error }),

    pickAnswer: (chatId, messageId, questionId, choice) => {
      write({
        conversations: get().conversations.map((conv) => {
          if (conv.id !== chatId) return conv;
          return {
            ...conv,
            updatedAt: Date.now(),
            messages: conv.messages.map((message) => {
              if (message.id !== messageId) return message;
              return { ...message, picks: { ...message.picks, [questionId]: choice } };
            }),
          };
        }),
      });
    },

    saveChatAsNote: (chatId) => {
      const conv = get().conversations.find((c) => c.id === chatId);
      if (!conv || conv.messages.length === 0) return null;
      const built = conversationToNote(conv);
      const note: Note = {
        id: crypto.randomUUID(),
        title: built.title,
        body: built.body,
        chatId,
        images: built.images,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      write({ notes: [note, ...get().notes] });
      return note.id;
    },

    saveMessageAsNote: (chatId, messageId) => {
      const conv = get().conversations.find((c) => c.id === chatId);
      if (!conv) return null;
      const built = messageToNote(conv, messageId);
      if (!built) return null;
      const note: Note = {
        id: crypto.randomUUID(),
        title: built.title,
        body: built.body,
        images: built.images,
        chatId,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      write({ notes: [note, ...get().notes] });
      return note.id;
    },

    updateNote: (id, patch) => {
      write({
        notes: get().notes.map((note) =>
          note.id === id ? { ...note, ...patch, updatedAt: Date.now() } : note,
        ),
      });
    },

    deleteNote: (id) => {
      const note = get().notes.find((item) => item.id === id);
      if (!note) return;
      pushUndo({
        label: "النوت اتمسح",
        restore: () => write({ notes: [note, ...get().notes.filter((item) => item.id !== note.id)], undoAction: null }),
      });
      write({ notes: get().notes.filter((item) => item.id !== id) });
    },

    addNote: (title, body, images) => {
      const note: Note = {
        id: crypto.randomUUID(),
        title: title.trim().slice(0, 80) || "نوت",
        body,
        images: images?.length ? images : undefined,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      write({ notes: [note, ...get().notes] });
      return note.id;
    },

    addCards: (items, courseId, fileId) => {
      const now = Date.now();
      const cards: Flashcard[] = items
        .map((item) => ({
          front: item.front.trim(),
          back: item.back.trim(),
        }))
        .filter((item) => item.front && item.back)
        .map((item) => ({
          id: crypto.randomUUID(),
          front: item.front,
          back: item.back,
          ease: "new" as const,
          createdAt: now,
          courseId: courseId || undefined,
          fileId: fileId || undefined,
        }));
      if (!cards.length) return;
      write({ cards: [...cards, ...get().cards] });
    },

    setCardEase: (id, ease) => {
      write({ cards: get().cards.map((card) => (card.id === id ? { ...card, ease } : card)) });
    },

    deleteCard: (id) => {
      const card = get().cards.find((item) => item.id === id);
      if (!card) return;
      pushUndo({
        label: "البطاقة اتمسحت",
        restore: () => write({ cards: [card, ...get().cards.filter((item) => item.id !== card.id)], undoAction: null }),
      });
      write({ cards: get().cards.filter((item) => item.id !== id) });
    },

    addDrawing: (drawing) => {
      write({ drawings: [drawing, ...get().drawings] });
    },

    deleteDrawing: (id) => {
      const drawing = get().drawings.find((item) => item.id === id);
      if (!drawing) return;
      pushUndo({
        label: "الرسمة اتمسحت",
        restore: () => write({ drawings: [drawing, ...get().drawings.filter((item) => item.id !== drawing.id)], undoAction: null }),
      });
      write({ drawings: get().drawings.filter((item) => item.id !== id) });
    },

    setSettings: (patch) => {
      write({ settings: { ...get().settings, ...patch } });
    },

    patchMessage: (chatId, messageId, patch) => {
      write({
        conversations: get().conversations.map((conv) => {
          if (conv.id !== chatId) return conv;
          return {
            ...conv,
            messages: conv.messages.map((message) => (message.id === messageId ? { ...message, ...patch } : message)),
          };
        }),
      });
    },

    addTask: (task) => {
      write({ tasks: [...get().tasks, task] });
    },

    updateTask: (id, patch) => {
      write({
        tasks: get().tasks.map((task) => (task.id === id ? { ...task, ...patch, id: task.id } : task)),
      });
    },

    deleteTask: (id) => {
      const task = get().tasks.find((item) => item.id === id);
      if (!task) return;
      pushUndo({
        label: "المهمة اتمسحت",
        restore: () => write({ tasks: [...get().tasks, task], undoAction: null }),
      });
      write({ tasks: get().tasks.filter((item) => item.id !== id) });
    },

    importBackup: (payload) => {
      const next: Partial<StudyState> = {
        notes: payload.notes,
        tasks: payload.tasks,
        cards: payload.cards,
      };
      if (payload.conversations?.length) {
        next.conversations = payload.conversations;
        next.activeId = payload.conversations[0].id;
      }
      if (payload.courses) next.courses = payload.courses;
      if (payload.drawings) next.drawings = payload.drawings;
      write(next);
    },

    addFile: async (file, courseId) => {
      if (!get().ready) return null;
      if (file.size > 40 * 1024 * 1024) {
        set({ error: "الملف أكبر من ٤٠ ميجا. اختار ملف أصغر." });
        return null;
      }
      const id = crypto.randomUUID();
      try {
        await putBlob(id, file);
      } catch {
        set({ error: "تعذر حفظ الملف على الجهاز." });
        return null;
      }
      const meta: SavedFile = {
        id,
        name: file.name || "ملف",
        mime: file.type || "application/octet-stream",
        size: file.size,
        addedAt: Date.now(),
        courseId,
      };
      write({ files: [...get().files, meta], error: null });
      return id;
    },

    deleteFile: async (id) => {
      const file = get().files.find((item) => item.id === id);
      if (!file) return;
      pushUndo({
        label: "الملف اتمسح",
        restore: () => write({ files: [file, ...get().files.filter((item) => item.id !== file.id)], undoAction: null }),
        discard: () => {
          void deleteBlob(file.id);
        },
      });
      write({ files: get().files.filter((item) => item.id !== id) });
    },

    addCourse: (name, look) => {
      const course: Course = {
        id: crypto.randomUUID(),
        name: name.trim().slice(0, 40) || "كورس",
        createdAt: Date.now(),
        mark: look?.mark && look.mark !== "auto" ? look.mark : undefined,
        color: look?.color,
      };
      write({ courses: [course, ...get().courses] });
      return course.id;
    },

    updateCourse: (id, patch) => {
      write({
        courses: get().courses.map((course) => {
          if (course.id !== id) return course;
          const name = patch.name !== undefined ? patch.name.trim().slice(0, 40) : course.name;
          return {
            ...course,
            name: name || course.name,
            mark: patch.mark !== undefined ? (patch.mark === "auto" ? undefined : patch.mark) : course.mark,
            color: patch.color ?? course.color,
          };
        }),
      });
    },

    renameCourse: (id, name) => {
      const title = name.trim().slice(0, 40);
      if (!title) return;
      write({ courses: get().courses.map((course) => (course.id === id ? { ...course, name: title } : course)) });
    },

    deleteCourse: (id) => {
      const course = get().courses.find((item) => item.id === id);
      if (!course) return;
      const owned = get().files.filter((file) => file.courseId === id);
      pushUndo({
        label: "الكورس اتمسح",
        restore: () =>
          write({
            courses: [course, ...get().courses.filter((item) => item.id !== course.id)],
            files: get().files.map((file) => (owned.some((item) => item.id === file.id) ? { ...file, courseId: id } : file)),
            undoAction: null,
          }),
      });
      write({
        courses: get().courses.filter((item) => item.id !== id),
        files: get().files.map((file) => (file.courseId === id ? { ...file, courseId: undefined } : file)),
      });
    },

    updateFile: (id, patch) => {
      write({
        files: get().files.map((file) => (file.id === id ? { ...file, ...patch, id: file.id } : file)),
      });
    },

    reorderFiles: (courseId, ids) => {
      const rank = new Map(ids.map((id, index) => [id, index]));
      write({
        files: get().files.map((file) => {
          const mine = courseId ? file.courseId === courseId : !file.courseId;
          if (!mine || !rank.has(file.id)) return file;
          return { ...file, order: rank.get(file.id) };
        }),
      });
    },

    addPageMark: (mark) => {
      const mine = get().pageMarks.filter((item) => !(item.fileId === mark.fileId && item.page === mark.page && item.kind === mark.kind && item.text === mark.text));
      write({ pageMarks: [mark, ...mine].slice(0, 200) });
    },

    removePageMark: (id) => {
      write({ pageMarks: get().pageMarks.filter((mark) => mark.id !== id) });
    },

    pinPage: (fileId, page, text) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const pins = get().pins.filter((pin) => !(pin.fileId === fileId && pin.page === page));
      write({
        pins: [{ id: crypto.randomUUID(), fileId, page, text: trimmed, updatedAt: Date.now() }, ...pins],
      });
    },

    appendFileChat: (fileId, message) => {
      const chats = get().fileChats;
      const existing = chats.find((chat) => chat.fileId === fileId);
      const messages = [...(existing?.messages ?? []), message].slice(-16);
      write({
        fileChats: existing
          ? chats.map((chat) => (chat.fileId === fileId ? { ...chat, messages } : chat))
          : [...chats, { fileId, messages }],
      });
    },

    setLastSection: (section) => {
      if (section === "home" || get().lastSection === section) return;
      write({ lastSection: section });
    },

    undo: () => {
      const action = get().undoAction;
      if (!action) return;
      set({ undoAction: null });
      action.restore();
    },

    dismissUndo: () => {
      const action = get().undoAction;
      if (!action) return;
      set({ undoAction: null });
      action.discard?.();
    },

    setOpenPage: (page) => {
      set({ openPage: page });
    },
  };
});

if (typeof window !== "undefined") {
  window.addEventListener("pagehide", () => {
    if (!saveTimer) return;
    clearTimeout(saveTimer);
    saveTimer = null;
    const state = useStudy.getState();
    if (state.ready) void saveStudy(snapshot(state));
  });
}
