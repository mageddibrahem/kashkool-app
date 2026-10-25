export type Mode = "explain" | "quiz" | "summary" | "study" | "exam" | "translate" | "cards" | "visual" | "plan" | "timetable";

export type StudyImage = {
  id: string;
  dataUrl: string;
};

export type QuizQuestion = {
  id: string;
  prompt: string;
  choices: string[];
  answer: number;
  why: string;
};

export type StudyMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  images?: StudyImage[];
  fileName?: string;
  extracted?: string;
  unclear?: boolean;
  translation?: string;
  quiz?: QuizQuestion[];
  picks?: Record<string, number>;
  audioId?: string;
  createdAt: number;
};

export type Conversation = {
  id: string;
  title: string;
  updatedAt: number;
  messages: StudyMessage[];
};

export type Note = {
  id: string;
  title: string;
  body: string;
  images?: StudyImage[];
  chatId?: string;
  createdAt: number;
  updatedAt: number;
};

export type CardEase = "new" | "easy" | "hard";

export type Flashcard = {
  id: string;
  front: string;
  back: string;
  ease: CardEase;
  createdAt: number;
  courseId?: string;
  fileId?: string;
};

export type AccentId = "sage" | "clay" | "slate" | "dusk";
export type FontSize = "sm" | "md" | "lg";
export type PaletteId = "paper" | "sea" | "garden" | "night" | "custom";

export type CustomPalette = {
  bg: string;
  accents: string[];
};

export type LastPdf = {
  fileId: string;
  page: number;
  name: string;
};

export type BackdropId = "plain" | "mist" | "lagoon" | "sand" | "bloom" | "image";
export type FontFace = "plex" | "cairo" | "tajawal" | "almarai" | "readex";
export type ScriptId = "clear" | "naskh" | "kashkool" | "modern" | "hand";

export type SettingsPane = "colors" | "backdrop" | "font" | "toggles";
export type PaperStyle = "lines" | "cream" | "margin" | "night" | "walnut";
export type ColorKey = "page" | "line" | "ground" | "title" | "subtitle" | "text" | "ink";
export type CustomColors = Partial<Record<ColorKey, string>>;
export type InkId = "navy" | "brown" | "blue";
export type SheetDirection = "portrait" | "landscape";

export type AppSettings = {
  theme: "dark" | "light";
  accent: AccentId;
  font: FontSize;
  navCollapsed: boolean;
  fullscreen: boolean;
  palette: PaletteId;
  customPalette: CustomPalette;
  sessionTimer: boolean;
  hardPrompt: boolean;
  pinCourse: boolean;
  autoNight: boolean;
  resumePdf: boolean;
  pinnedCourseId: string | null;
  lastPdf: LastPdf | null;
  courseOpened: Record<string, number>;
  backdrop: BackdropId;
  backdropImage: string | null;
  headingFont: FontFace;
  bodyFont: FontFace;
  settingsPane: SettingsPane;
  weekNote: string;
  paperStyle: PaperStyle;
  ink: InkId;
  sheetDirection: SheetDirection;
  script: ScriptId;
  customColors: CustomColors | null;
};

export const DEFAULT_SETTINGS: AppSettings = {
  theme: "dark",
  accent: "sage",
  font: "md",
  navCollapsed: false,
  fullscreen: false,
  palette: "paper",
  customPalette: {
    bg: "#12141c",
    accents: ["#8fbfa4", "#e2b48a", "#8eb4d4", "#c0b0dc", "#e0cc8a"],
  },
  sessionTimer: true,
  hardPrompt: true,
  pinCourse: true,
  autoNight: false,
  resumePdf: true,
  pinnedCourseId: null,
  lastPdf: null,
  courseOpened: {},
  backdrop: "mist",
  backdropImage: null,
  headingFont: "cairo",
  bodyFont: "plex",
  settingsPane: "colors",
  weekNote: "",
  paperStyle: "lines",
  ink: "navy",
  sheetDirection: "portrait",
  script: "clear",
  customColors: null,
};

export type OpenPage = {
  fileId: string;
  name: string;
  page: number;
  text: string;
  courseId?: string;
  image?: string;
};

export type AppSection = "home" | "chat" | "notes" | "cards" | "files" | "drawings" | "week" | "summary" | "exam";

export type CourseMark = "auto" | "mortar" | "heart" | "lung" | "molecule" | "letter";
export type CourseInk = "navy" | "brown" | "blue" | "red";

export type Course = {
  id: string;
  name: string;
  createdAt: number;
  mark?: CourseMark;
  color?: CourseInk;
};

export type PageMarkKind = "marker" | "underline" | "circle";

export type PageMark = {
  id: string;
  fileId: string;
  page: number;
  kind: PageMarkKind;
  text: string;
  rects: { x: number; y: number; w: number; h: number }[];
};

export type PagePin = {
  id: string;
  fileId: string;
  page: number;
  text: string;
  updatedAt: number;
};

export type FileChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  page: number;
  svg?: string;
};

export type FileChat = {
  fileId: string;
  messages: FileChatMessage[];
};

export type WeekDay = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export type TaskColor = "sage" | "ink" | "clay" | "slate" | "dusk" | "honey";
export type TaskIcon =
  | "book"
  | "lab"
  | "calc"
  | "lang"
  | "pen"
  | "laptop"
  | "sport"
  | "bus"
  | "coffee"
  | "people"
  | "atom"
  | "law";

export type SavedFile = {
  id: string;
  name: string;
  mime: string;
  size: number;
  addedAt: number;
  courseId?: string;
  done?: boolean;
  order?: number;
};
export type DrawingKind = "table" | "chart" | "diagram" | "timeline" | "tree" | "illustration";

export type Drawing = {
  id: string;
  title: string;
  kind: DrawingKind;
  svg: string;
  courseId?: string;
  fileId?: string;
  createdAt: number;
};

export type StudyTask = {
  id: string;
  day: WeekDay;
  hour: number;
  duration?: number;
  title: string;
  detail: string;
  color: TaskColor;
  icon: TaskIcon;
  done?: boolean;
};

export type PersistedStudy = {
  schemaVersion: number;
  conversations: Conversation[];
  notes: Note[];
  cards: Flashcard[];
  tasks: StudyTask[];
  files: SavedFile[];
  courses?: Course[];
  pins?: PagePin[];
  fileChats?: FileChat[];
  drawings?: Drawing[];
  pageMarks?: PageMark[];
  lastSection?: AppSection | null;
  settings: AppSettings;
  activeId: string | null;
};

export type PendingTurn = {
  chatId: string;
  mode: Mode;
};