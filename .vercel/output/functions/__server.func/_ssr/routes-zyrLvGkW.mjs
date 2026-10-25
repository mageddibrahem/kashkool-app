import { i as __toESM } from "../_runtime.mjs";
import { J as require_react, n as require_react_dom, x as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "./ssr.mjs";
import { A as Folder, B as CalendarDays, C as ListChecks, D as House, E as ImagePlus, F as Clock3, H as BookmarkPlus, I as Circle, L as CircleHelp, M as FileText, N as FilePen, O as Highlighter, P as Download, R as Check, S as List, T as Languages, U as BookOpen, V as Bookmark, W as ArrowUp, _ as PanelRightClose, a as Trash2, b as Mic, c as SlidersHorizontal, d as Printer, f as Plus, g as PanelRightOpen, h as PenLine, j as FolderOpen, k as GitBranch, l as Shapes, m as Pencil, n as Upload, o as Timer, p as Pin, r as Underline, s as SquarePen, t as X, u as Search, v as NotebookPen, w as Layers, x as MessageSquare, y as Moon, z as ChartColumn } from "../_libs/lucide-react.mjs";
import { t as create } from "../_libs/zustand.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-zyrLvGkW.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var import_react_dom = require_react_dom();
function ConfirmDelete({ label, onDelete }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	if (!open) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		className: "inline-flex h-11 w-11 items-center justify-center text-muted",
		"aria-label": label,
		onClick: () => setOpen(true),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-4" })
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "flex items-center gap-1 text-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-muted",
				children: "تمسح؟"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "h-11 px-2 font-medium text-danger",
				onClick: onDelete,
				children: "أيوه"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "h-11 px-2 text-muted",
				onClick: () => setOpen(false),
				children: "لأ"
			})
		]
	});
}
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
function parseInput(input) {
	if (!input || typeof input !== "object") throw new Error("الطلب مش واضح.");
	const raw = input;
	const mode = raw.mode;
	if (mode !== "explain" && mode !== "quiz" && mode !== "summary" && mode !== "study" && mode !== "exam" && mode !== "translate" && mode !== "cards" && mode !== "visual" && mode !== "plan" && mode !== "timetable") throw new Error("الطلب مش واضح.");
	if (!Array.isArray(raw.messages) || raw.messages.length === 0 || raw.messages.length > 10) throw new Error("المحادثة طويلة أوي. ابدأ محادثة جديدة.");
	const messages = raw.messages.map((message) => {
		if (!message || message.role !== "user" && message.role !== "assistant") throw new Error("الطلب مش واضح.");
		const text = typeof message.text === "string" ? message.text.slice(0, 8e3) : "";
		return {
			role: message.role,
			text
		};
	});
	if (messages[messages.length - 1]?.role !== "user") throw new Error("ابعت سؤالك الأول.");
	const images = Array.isArray(raw.images) ? raw.images.slice(0, 4) : [];
	for (const image of images) {
		if (typeof image !== "string" || !image.startsWith("data:image/jpeg;base64,")) throw new Error("الصورة لازم تكون JPEG.");
		if (image.length > 9e5) throw new Error("الصورة كبيرة. جرّب صورة أصغر.");
	}
	return {
		mode,
		messages,
		images
	};
}
var askStudy = createServerFn({ method: "POST" }).validator((input) => parseInput(input)).handler(createSsrRpc("8f964c30fe366a723c0eea9e672b92b5371184ddec2fd9bbfa22604b73b29e67"));
var translateText = createServerFn({ method: "POST" }).validator((input) => {
	if (!input || typeof input !== "object") throw new Error("الطلب مش واضح.");
	const raw = input;
	const from = raw.from === "ar" || raw.from === "en" || raw.from === "fr" ? raw.from : null;
	const to = raw.to === "ar" || raw.to === "en" || raw.to === "fr" ? raw.to : null;
	const text = typeof raw.text === "string" ? raw.text.trim().slice(0, 4e3) : "";
	if (!from || !to || from === to) throw new Error("اختار لغتين مختلفين.");
	if (!text) throw new Error("اكتب الكلام الأول.");
	return {
		text,
		from,
		to
	};
}).handler(createSsrRpc("d31f58c226227ce2255e9252131f2d8aa498a5579da51eca3801921a55ce2795"));
var DB_NAME = "kashkool";
var STORE = "kv";
var BLOBS = "blobs";
var KEY = "root";
function openDb() {
	return new Promise((resolve, reject) => {
		const req = indexedDB.open(DB_NAME, 2);
		req.onupgradeneeded = () => {
			const db = req.result;
			if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
			if (!db.objectStoreNames.contains(BLOBS)) db.createObjectStore(BLOBS);
		};
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => reject(req.error ?? /* @__PURE__ */ new Error("تعذر فتح الحفظ"));
	});
}
async function loadStudy() {
	const db = await openDb();
	try {
		return await new Promise((resolve, reject) => {
			const req = db.transaction(STORE, "readonly").objectStore(STORE).get(KEY);
			req.onsuccess = () => resolve(req.result ?? null);
			req.onerror = () => reject(req.error ?? /* @__PURE__ */ new Error("تعذر قراءة الحفظ"));
		});
	} finally {
		db.close();
	}
}
async function saveStudy(data) {
	const db = await openDb();
	try {
		await new Promise((resolve, reject) => {
			const tx = db.transaction(STORE, "readwrite");
			tx.objectStore(STORE).put(data, KEY);
			tx.oncomplete = () => resolve();
			tx.onerror = () => reject(tx.error ?? /* @__PURE__ */ new Error("تعذر الحفظ"));
		});
	} finally {
		db.close();
	}
}
async function putBlob(id, blob) {
	const db = await openDb();
	try {
		await new Promise((resolve, reject) => {
			const tx = db.transaction(BLOBS, "readwrite");
			tx.objectStore(BLOBS).put(blob, id);
			tx.oncomplete = () => resolve();
			tx.onerror = () => reject(tx.error ?? /* @__PURE__ */ new Error("تعذر حفظ الملف"));
		});
	} finally {
		db.close();
	}
}
async function getBlob(id) {
	const db = await openDb();
	try {
		return await new Promise((resolve, reject) => {
			const req = db.transaction(BLOBS, "readonly").objectStore(BLOBS).get(id);
			req.onsuccess = () => resolve(req.result ?? null);
			req.onerror = () => reject(req.error ?? /* @__PURE__ */ new Error("تعذر قراءة الملف"));
		});
	} finally {
		db.close();
	}
}
async function deleteBlob(id) {
	const db = await openDb();
	try {
		await new Promise((resolve, reject) => {
			const tx = db.transaction(BLOBS, "readwrite");
			tx.objectStore(BLOBS).delete(id);
			tx.oncomplete = () => resolve();
			tx.onerror = () => reject(tx.error ?? /* @__PURE__ */ new Error("تعذر مسح الملف"));
		});
	} finally {
		db.close();
	}
}
var LETTERS$2 = [
	"أ",
	"ب",
	"ج",
	"د"
];
function blockFor(message) {
	const lines = [`${message.role === "user" ? "أنت" : "كشكول"}:`, message.text.trim() || (message.images?.length ? "(صورة)" : "")];
	if (message.quiz?.length) {
		lines.push("");
		message.quiz.forEach((q, index) => {
			lines.push(`سؤال ${index + 1}: ${q.prompt}`);
			q.choices.forEach((choice, i) => {
				lines.push(`${LETTERS$2[i] ?? String(i + 1)}) ${choice}`);
			});
			const pick = message.picks?.[q.id];
			if (pick !== void 0) lines.push(`إجابتك: ${q.choices[pick] ?? ""}`);
			lines.push(`الإجابة: ${q.choices[q.answer] ?? ""}`);
			if (q.why) lines.push(`ليه: ${q.why}`);
			lines.push("");
		});
	}
	if (message.extracted) lines.push("", "النص المستخرج:", message.extracted);
	return lines.join("\n").trim();
}
function collectImages(messages) {
	return messages.flatMap((message) => message.images ?? []).slice(0, 4);
}
function conversationToNote(conv) {
	const body = conv.messages.map(blockFor).filter(Boolean).join("\n\n");
	return {
		title: conv.title || "نوت مذاكرة",
		body,
		images: collectImages(conv.messages)
	};
}
function messageToNote(conv, messageId) {
	const index = conv.messages.findIndex((m) => m.id === messageId);
	if (index < 0) return null;
	const message = conv.messages[index];
	const previous = [...conv.messages.slice(0, index)].reverse().find((m) => m.role === "user");
	const parts = [previous ? blockFor(previous) : "", blockFor(message)].filter(Boolean);
	const title = (previous?.text.trim() || message.text.trim() || conv.title).replace(/\s+/g, " ").slice(0, 48) || "نوت";
	const images = collectImages([previous, message].filter((item) => !!item));
	return {
		title,
		body: parts.join("\n\n"),
		images
	};
}
var DEFAULT_SETTINGS = {
	theme: "dark",
	accent: "sage",
	font: "md",
	navCollapsed: false,
	fullscreen: false,
	palette: "paper",
	customPalette: {
		bg: "#12141c",
		accents: [
			"#8fbfa4",
			"#e2b48a",
			"#8eb4d4",
			"#c0b0dc",
			"#e0cc8a"
		]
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
	customColors: null
};
var saveTimer = null;
var hydrating = false;
function snapshot(state) {
	return {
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
		activeId: state.activeId
	};
}
function scheduleSave(state) {
	if (!state.ready) return;
	if (saveTimer) clearTimeout(saveTimer);
	const data = snapshot(state);
	saveTimer = setTimeout(() => {
		saveStudy(data).then(() => {
			useStudy.setState({ savedAt: Date.now() });
		});
	}, 180);
}
function titleFrom(text, hasImage) {
	const clean = text.replace(/\s+/g, " ").trim();
	if (clean) return clean.slice(0, 42);
	if (hasImage) return "صورة للمذاكرة";
	return "محادثة جديدة";
}
function blankChat() {
	return {
		id: crypto.randomUUID(),
		title: "محادثة جديدة",
		updatedAt: Date.now(),
		messages: []
	};
}
var starter = blankChat();
var useStudy = create((set, get) => {
	const write = (partial) => {
		if (!get().ready) return;
		set(partial);
		scheduleSave(get());
	};
	const pushUndo = (action) => {
		get().undoAction?.discard?.();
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
					const activeId = saved.conversations.some((c) => c.id === saved.activeId) ? saved.activeId : saved.conversations[0].id;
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
						settings: {
							...DEFAULT_SETTINGS,
							...saved.settings
						},
						activeId,
						ready: true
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
					settings: {
						...DEFAULT_SETTINGS,
						...saved?.settings
					},
					activeId: get().activeId ?? chat.id,
					ready: true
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
					ready: true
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
				error: null
			});
		},
		selectChat: (id) => {
			write({
				activeId: id,
				error: null
			});
		},
		deleteChat: (id) => {
			const { conversations, activeId } = get();
			if (!conversations.find((chat) => chat.id === id)) return;
			const rest = conversations.filter((chat) => chat.id !== id);
			pushUndo({
				label: "المحادثة اتمسحت",
				restore: () => write({
					conversations,
					activeId,
					undoAction: null
				})
			});
			if (rest.length === 0) {
				const chat = blankChat();
				write({
					conversations: [chat],
					activeId: chat.id
				});
				return;
			}
			write({
				conversations: rest,
				activeId: activeId === id ? rest[0].id : activeId
			});
		},
		addUserMessage: (chatId, text, images, fileName, audioId) => {
			const msg = {
				id: crypto.randomUUID(),
				role: "user",
				text,
				images: images.length ? images : void 0,
				fileName,
				audioId,
				createdAt: Date.now()
			};
			write({
				error: null,
				conversations: get().conversations.map((conv) => {
					if (conv.id !== chatId) return conv;
					const title = conv.messages.length === 0 ? titleFrom(text, images.length > 0) : conv.title;
					return {
						...conv,
						title,
						updatedAt: Date.now(),
						messages: [...conv.messages, msg]
					};
				})
			});
		},
		addAssistantMessage: (chatId, text, quiz, meta) => {
			const msg = {
				id: crypto.randomUUID(),
				role: "assistant",
				text,
				quiz: quiz ?? void 0,
				extracted: meta?.extracted || void 0,
				unclear: meta?.unclear || void 0,
				createdAt: Date.now()
			};
			write({ conversations: get().conversations.map((conv) => {
				if (conv.id !== chatId) return conv;
				return {
					...conv,
					updatedAt: Date.now(),
					messages: [...conv.messages, msg]
				};
			}) });
		},
		setPending: (pending) => set({ pending }),
		setError: (error) => set({ error }),
		pickAnswer: (chatId, messageId, questionId, choice) => {
			write({ conversations: get().conversations.map((conv) => {
				if (conv.id !== chatId) return conv;
				return {
					...conv,
					updatedAt: Date.now(),
					messages: conv.messages.map((message) => {
						if (message.id !== messageId) return message;
						return {
							...message,
							picks: {
								...message.picks,
								[questionId]: choice
							}
						};
					})
				};
			}) });
		},
		saveChatAsNote: (chatId) => {
			const conv = get().conversations.find((c) => c.id === chatId);
			if (!conv || conv.messages.length === 0) return null;
			const built = conversationToNote(conv);
			const note = {
				id: crypto.randomUUID(),
				title: built.title,
				body: built.body,
				chatId,
				images: built.images,
				createdAt: Date.now(),
				updatedAt: Date.now()
			};
			write({ notes: [note, ...get().notes] });
			return note.id;
		},
		saveMessageAsNote: (chatId, messageId) => {
			const conv = get().conversations.find((c) => c.id === chatId);
			if (!conv) return null;
			const built = messageToNote(conv, messageId);
			if (!built) return null;
			const note = {
				id: crypto.randomUUID(),
				title: built.title,
				body: built.body,
				images: built.images,
				chatId,
				createdAt: Date.now(),
				updatedAt: Date.now()
			};
			write({ notes: [note, ...get().notes] });
			return note.id;
		},
		updateNote: (id, patch) => {
			write({ notes: get().notes.map((note) => note.id === id ? {
				...note,
				...patch,
				updatedAt: Date.now()
			} : note) });
		},
		deleteNote: (id) => {
			const note = get().notes.find((item) => item.id === id);
			if (!note) return;
			pushUndo({
				label: "النوت اتمسح",
				restore: () => write({
					notes: [note, ...get().notes.filter((item) => item.id !== note.id)],
					undoAction: null
				})
			});
			write({ notes: get().notes.filter((item) => item.id !== id) });
		},
		addNote: (title, body, images) => {
			const note = {
				id: crypto.randomUUID(),
				title: title.trim().slice(0, 80) || "نوت",
				body,
				images: images?.length ? images : void 0,
				createdAt: Date.now(),
				updatedAt: Date.now()
			};
			write({ notes: [note, ...get().notes] });
			return note.id;
		},
		addCards: (items, courseId, fileId) => {
			const now = Date.now();
			const cards = items.map((item) => ({
				front: item.front.trim(),
				back: item.back.trim()
			})).filter((item) => item.front && item.back).map((item) => ({
				id: crypto.randomUUID(),
				front: item.front,
				back: item.back,
				ease: "new",
				createdAt: now,
				courseId: courseId || void 0,
				fileId: fileId || void 0
			}));
			if (!cards.length) return;
			write({ cards: [...cards, ...get().cards] });
		},
		setCardEase: (id, ease) => {
			write({ cards: get().cards.map((card) => card.id === id ? {
				...card,
				ease
			} : card) });
		},
		deleteCard: (id) => {
			const card = get().cards.find((item) => item.id === id);
			if (!card) return;
			pushUndo({
				label: "البطاقة اتمسحت",
				restore: () => write({
					cards: [card, ...get().cards.filter((item) => item.id !== card.id)],
					undoAction: null
				})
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
				restore: () => write({
					drawings: [drawing, ...get().drawings.filter((item) => item.id !== drawing.id)],
					undoAction: null
				})
			});
			write({ drawings: get().drawings.filter((item) => item.id !== id) });
		},
		setSettings: (patch) => {
			write({ settings: {
				...get().settings,
				...patch
			} });
		},
		patchMessage: (chatId, messageId, patch) => {
			write({ conversations: get().conversations.map((conv) => {
				if (conv.id !== chatId) return conv;
				return {
					...conv,
					messages: conv.messages.map((message) => message.id === messageId ? {
						...message,
						...patch
					} : message)
				};
			}) });
		},
		addTask: (task) => {
			write({ tasks: [...get().tasks, task] });
		},
		updateTask: (id, patch) => {
			write({ tasks: get().tasks.map((task) => task.id === id ? {
				...task,
				...patch,
				id: task.id
			} : task) });
		},
		deleteTask: (id) => {
			const task = get().tasks.find((item) => item.id === id);
			if (!task) return;
			pushUndo({
				label: "المهمة اتمسحت",
				restore: () => write({
					tasks: [...get().tasks, task],
					undoAction: null
				})
			});
			write({ tasks: get().tasks.filter((item) => item.id !== id) });
		},
		importBackup: (payload) => {
			const next = {
				notes: payload.notes,
				tasks: payload.tasks,
				cards: payload.cards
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
			if (file.size > 41943040) {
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
			const meta = {
				id,
				name: file.name || "ملف",
				mime: file.type || "application/octet-stream",
				size: file.size,
				addedAt: Date.now(),
				courseId
			};
			write({
				files: [...get().files, meta],
				error: null
			});
			return id;
		},
		deleteFile: async (id) => {
			const file = get().files.find((item) => item.id === id);
			if (!file) return;
			pushUndo({
				label: "الملف اتمسح",
				restore: () => write({
					files: [file, ...get().files.filter((item) => item.id !== file.id)],
					undoAction: null
				}),
				discard: () => {
					deleteBlob(file.id);
				}
			});
			write({ files: get().files.filter((item) => item.id !== id) });
		},
		addCourse: (name, look) => {
			const course = {
				id: crypto.randomUUID(),
				name: name.trim().slice(0, 40) || "كورس",
				createdAt: Date.now(),
				mark: look?.mark && look.mark !== "auto" ? look.mark : void 0,
				color: look?.color
			};
			write({ courses: [course, ...get().courses] });
			return course.id;
		},
		updateCourse: (id, patch) => {
			write({ courses: get().courses.map((course) => {
				if (course.id !== id) return course;
				const name = patch.name !== void 0 ? patch.name.trim().slice(0, 40) : course.name;
				return {
					...course,
					name: name || course.name,
					mark: patch.mark !== void 0 ? patch.mark === "auto" ? void 0 : patch.mark : course.mark,
					color: patch.color ?? course.color
				};
			}) });
		},
		renameCourse: (id, name) => {
			const title = name.trim().slice(0, 40);
			if (!title) return;
			write({ courses: get().courses.map((course) => course.id === id ? {
				...course,
				name: title
			} : course) });
		},
		deleteCourse: (id) => {
			const course = get().courses.find((item) => item.id === id);
			if (!course) return;
			const owned = get().files.filter((file) => file.courseId === id);
			pushUndo({
				label: "الكورس اتمسح",
				restore: () => write({
					courses: [course, ...get().courses.filter((item) => item.id !== course.id)],
					files: get().files.map((file) => owned.some((item) => item.id === file.id) ? {
						...file,
						courseId: id
					} : file),
					undoAction: null
				})
			});
			write({
				courses: get().courses.filter((item) => item.id !== id),
				files: get().files.map((file) => file.courseId === id ? {
					...file,
					courseId: void 0
				} : file)
			});
		},
		updateFile: (id, patch) => {
			write({ files: get().files.map((file) => file.id === id ? {
				...file,
				...patch,
				id: file.id
			} : file) });
		},
		reorderFiles: (courseId, ids) => {
			const rank = new Map(ids.map((id, index) => [id, index]));
			write({ files: get().files.map((file) => {
				if (!(courseId ? file.courseId === courseId : !file.courseId) || !rank.has(file.id)) return file;
				return {
					...file,
					order: rank.get(file.id)
				};
			}) });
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
			write({ pins: [{
				id: crypto.randomUUID(),
				fileId,
				page,
				text: trimmed,
				updatedAt: Date.now()
			}, ...pins] });
		},
		appendFileChat: (fileId, message) => {
			const chats = get().fileChats;
			const existing = chats.find((chat) => chat.fileId === fileId);
			const messages = [...existing?.messages ?? [], message].slice(-16);
			write({ fileChats: existing ? chats.map((chat) => chat.fileId === fileId ? {
				...chat,
				messages
			} : chat) : [...chats, {
				fileId,
				messages
			}] });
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
		}
	};
});
if (typeof window !== "undefined") window.addEventListener("pagehide", () => {
	if (!saveTimer) return;
	clearTimeout(saveTimer);
	saveTimer = null;
	const state = useStudy.getState();
	if (state.ready) saveStudy(snapshot(state));
});
function CardsPane({ focusId }) {
	const cards = useStudy((s) => s.cards);
	const notes = useStudy((s) => s.notes);
	const courses = useStudy((s) => s.courses);
	const openPage = useStudy((s) => s.openPage);
	const addCards = useStudy((s) => s.addCards);
	const setCardEase = useStudy((s) => s.setCardEase);
	const deleteCard = useStudy((s) => s.deleteCard);
	const [filter, setFilter] = (0, import_react.useState)("all");
	const [index, setIndex] = (0, import_react.useState)(0);
	const [flipped, setFlipped] = (0, import_react.useState)(false);
	const [front, setFront] = (0, import_react.useState)("");
	const [back, setBack] = (0, import_react.useState)("");
	const [picking, setPicking] = (0, import_react.useState)(false);
	const [picked, setPicked] = (0, import_react.useState)([]);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [status, setStatus] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	const [targetCourse, setTargetCourse] = (0, import_react.useState)("");
	const deck = (0, import_react.useMemo)(() => {
		return [...cards.filter((card) => !card.courseId && (filter === "all" || card.ease === filter))].sort((a, b) => {
			const rank = {
				hard: 0,
				new: 1,
				easy: 2
			};
			return rank[a.ease] - rank[b.ease];
		});
	}, [cards, filter]);
	const safeIndex = deck.length === 0 ? 0 : index % deck.length;
	const card = deck[safeIndex];
	(0, import_react.useEffect)(() => {
		if (!focusId) return;
		const found = [...cards].sort((a, b) => {
			const rank = {
				hard: 0,
				new: 1,
				easy: 2
			};
			return rank[a.ease] - rank[b.ease];
		}).findIndex((item) => item.id === focusId);
		if (found >= 0) {
			setFilter("all");
			setIndex(found);
			setFlipped(false);
		}
	}, [focusId, cards]);
	(0, import_react.useEffect)(() => {
		if (openPage?.courseId) setTargetCourse(openPage.courseId);
	}, [openPage?.courseId]);
	function mark(ease) {
		if (!card) return;
		setCardEase(card.id, ease);
		setFlipped(false);
		setIndex((value) => value + 1);
	}
	async function makeFrom(text, shots = []) {
		if (busy) return;
		setBusy(true);
		setError("");
		setStatus("");
		try {
			const result = await askStudy({ data: {
				mode: "cards",
				messages: [{
					role: "user",
					text
				}],
				images: shots
			} });
			if (!result.ok) {
				setError(result.error);
				return;
			}
			if (!result.cards?.length) {
				setError("مطلعش بطاقات من المحتوى ده.");
				return;
			}
			addCards(result.cards, targetCourse || void 0);
			const place = courses.find((course) => course.id === targetCourse)?.name;
			setStatus(place ? `اتعملت ${result.cards.length} بطاقة في ${place}.` : `اتعملت ${result.cards.length} بطاقة عامة.`);
			setPicking(false);
			setFilter("all");
			setIndex(0);
			setFlipped(false);
		} catch {
			setError("البطاقات وقفت. جرّب تاني.");
		} finally {
			setBusy(false);
		}
	}
	function fromNotes() {
		const chosen = notes.filter((note) => picked.includes(note.id));
		if (!chosen.length) {
			setError("اختار نوت واحدة على الأقل.");
			return;
		}
		makeFrom(`اعمل بطاقات سؤال وجواب من النوتس دي:\n${chosen.map((note) => `${note.title}\n${note.body}`).join("\n\n").slice(0, 7e3)}`);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "reading flex min-h-0 min-w-0 flex-1 flex-col",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "safe-top border-b border-border px-4 py-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm",
					children: "بطاقات"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "ink-title text-2xl font-semibold",
					children: "مراجعة بالتقليب"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 flex flex-wrap gap-2",
					children: [
						["all", "الكل"],
						["new", "جديدة"],
						["hard", "صعبة"],
						["easy", "سهلة"]
					].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "h-10 rounded-xl px-3 text-sm " + (filter === id ? "ink-title font-semibold underline decoration-1 underline-offset-4" : ""),
						onClick: () => {
							setFilter(id);
							setIndex(0);
							setFlipped(false);
						},
						children: label
					}, id))
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid min-h-0 flex-1 gap-6 overflow-y-auto px-4 py-6 lg:grid-cols-[minmax(0,1fr)_320px]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: card ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "flex min-h-72 w-full flex-col items-center justify-center rounded-3xl border border-border bg-bg-elevated p-8 text-center",
				onClick: () => setFlipped((value) => !value),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs",
						children: flipped ? "الإجابة" : "السؤال"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 whitespace-pre-wrap text-2xl font-medium text-balance " + (flipped ? "ink-copy" : "ink-sub"),
						children: flipped ? card.back : card.front
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-6 text-sm",
						children: "اضغط عشان تقلب"
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex flex-wrap items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "h-11 rounded-xl border border-border px-4 text-sm",
						onClick: () => mark("hard"),
						children: "صعبة"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "h-11 rounded-xl border border-border px-4 text-sm",
						onClick: () => mark("easy"),
						children: "سهلة"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-sm text-muted tabular-nums",
						children: [
							deck.length === 0 ? 0 : safeIndex % deck.length + 1,
							" / ",
							deck.length
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "ms-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDelete, {
							label: "امسح البطاقة",
							onDelete: () => deleteCard(card.id)
						})
					})
				]
			})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "py-16 text-center text-muted",
				children: "مفيش بطاقات هنا. حوّل أسئلة الشات، أو أضف بطاقة من الجنب."
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "h-fit rounded-3xl border border-border bg-bg-elevated p-4",
				onSubmit: (event) => {
					event.preventDefault();
					addCards([{
						front,
						back
					}]);
					setFront("");
					setBack("");
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium",
						children: "بطاقة جديدة"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "mt-3 block text-sm text-muted",
						children: ["تحط البطاقات في", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: targetCourse,
							"aria-label": "الكورس",
							className: "mt-1 h-11 w-full rounded-xl border border-border bg-bg px-2 text-fg",
							onChange: (event) => setTargetCourse(event.target.value),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "البطاقات العامة"
							}), courses.map((course) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: course.id,
								children: course.name
							}, course.id))]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "h-11 rounded-xl border border-border px-3 text-sm disabled:opacity-40",
							disabled: notes.length === 0 || busy,
							onClick: () => {
								setPicking((value) => !value);
								setError("");
							},
							children: "من نوتاتي"
						}), openPage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "h-11 rounded-xl border border-border px-3 text-sm disabled:opacity-40",
							disabled: busy,
							onClick: () => void makeFrom(openPage.image && !openPage.text ? `اعمل بطاقات من صورة صفحة ${openPage.page} في «${openPage.name}». الحروف المتباعدة كلمة واحدة، والسؤال على الكلمة الصحيحة.` : `اعمل بطاقات سؤال وجواب من صفحة ${openPage.page} في «${openPage.name}».\n${openPage.text || "مفيش نص واضح في الصفحة."}`, openPage.image && !openPage.text ? [openPage.image] : []),
							children: "من الصفحة المفتوحة"
						}) : null]
					}),
					picking ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 flex flex-col gap-1",
						children: [notes.map((note) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex min-h-11 items-center gap-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: picked.includes(note.id),
								onChange: () => setPicked((current) => current.includes(note.id) ? current.filter((id) => id !== note.id) : [...current, note.id])
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate",
								children: note.title || "نوت"
							})]
						}, note.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "mt-1 h-11 rounded-xl bg-paper px-4 text-sm font-medium text-ink disabled:opacity-40",
							disabled: busy || picked.length === 0,
							onClick: fromNotes,
							children: busy ? "بيعمل البطاقات…" : "اعمل البطاقات"
						})]
					}) : null,
					status ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "ink-copy mt-2 text-sm",
						children: status
					}) : null,
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-danger",
						children: error
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						value: front,
						onChange: (event) => setFront(event.target.value),
						placeholder: "وجه السؤال",
						"aria-label": "وجه السؤال",
						className: "mt-3 min-h-20 w-full rounded-2xl border border-border bg-bg p-3 text-sm outline-none"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						value: back,
						onChange: (event) => setBack(event.target.value),
						placeholder: "ظهر الإجابة",
						"aria-label": "ظهر الإجابة",
						className: "mt-2 min-h-20 w-full rounded-2xl border border-border bg-bg p-3 text-sm outline-none"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: "mt-3 h-11 rounded-xl bg-paper px-4 text-sm font-medium text-ink disabled:opacity-40",
						disabled: !front.trim() || !back.trim(),
						children: "أضف"
					})
				]
			})]
		})]
	});
}
function KashkoolMenu({ anchor, groups, onClose, label = "القائمة", className = "w-64", children }) {
	const panel = (0, import_react.useRef)(null);
	const [box, setBox] = (0, import_react.useState)(null);
	(0, import_react.useLayoutEffect)(() => {
		const panelEl = panel.current;
		if (!panelEl) return;
		const margin = 8;
		const width = panelEl.offsetWidth;
		const height = panelEl.scrollHeight;
		const viewW = window.innerWidth;
		const viewH = window.innerHeight;
		let right;
		let below;
		let above;
		if (anchor instanceof HTMLElement) {
			const rect = anchor.getBoundingClientRect();
			right = rect.right;
			below = rect.bottom + 6;
			above = rect.top - 6;
		} else {
			right = anchor.x;
			below = anchor.y + 6;
			above = anchor.y - 6;
		}
		const spaceBelow = viewH - below - margin;
		const spaceAbove = above - margin;
		const placeAbove = spaceBelow < Math.min(height, 220) && spaceAbove > spaceBelow;
		const maxHeight = Math.max(120, Math.min(viewH - 16, placeAbove ? spaceAbove : spaceBelow));
		const used = Math.min(height, maxHeight);
		let left = right - width;
		left = Math.max(margin, Math.min(left, viewW - width - margin));
		const top = placeAbove ? Math.max(margin, above - used) : Math.min(below, viewH - margin - 48);
		setBox({
			top,
			left,
			maxHeight
		});
	}, [
		anchor,
		groups,
		children
	]);
	(0, import_react.useEffect)(() => {
		function onKey(event) {
			if (event.key === "Escape") onClose();
		}
		function onPointer(event) {
			const target = event.target;
			if (!(target instanceof Node)) return;
			if (panel.current?.contains(target)) return;
			if (anchor instanceof HTMLElement && anchor.contains(target)) return;
			onClose();
		}
		window.addEventListener("keydown", onKey);
		window.addEventListener("pointerdown", onPointer);
		return () => {
			window.removeEventListener("keydown", onKey);
			window.removeEventListener("pointerdown", onPointer);
		};
	}, [anchor, onClose]);
	return (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: panel,
		role: "menu",
		"aria-label": label,
		className: `kashkool-menu fixed z-[70] overflow-y-auto rounded-md border border-border py-1 text-fg ${className}`,
		style: {
			top: box?.top ?? 0,
			left: box?.left ?? 0,
			maxHeight: box?.maxHeight ?? "70vh",
			visibility: box ? "visible" : "hidden"
		},
		children: [children, groups.map((group) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "py-1",
			children: [group.title ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "px-3 pb-1 pt-2 text-[11px] text-muted",
				children: group.title
			}) : null, group.items.map((item) => {
				const Icon = item.Icon;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					role: "menuitem",
					className: "flex h-11 w-full items-center gap-3 px-3 text-start text-sm hover:bg-bg-subtle",
					onClick: () => {
						item.onSelect();
						onClose();
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
						className: "size-5 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "truncate",
						children: item.label
					})]
				}, item.id);
			})]
		}, group.title ?? group.items[0]?.id ?? "group"))]
	}), document.body);
}
var THEME_COLORS = {
	lines: {
		page: "#fffdf8",
		line: "#d5e3f5",
		ground: "#efe6d4",
		title: "#8d4548",
		subtitle: "#245a86",
		text: "#161616",
		ink: "#1b2744"
	},
	cream: {
		page: "#f4ead8",
		line: "#e4d3b8",
		ground: "#e4d5c0",
		title: "#8d4548",
		subtitle: "#245a86",
		text: "#161616",
		ink: "#6a4a32"
	},
	margin: {
		page: "#fffdf8",
		line: "#d5e3f5",
		ground: "#efe6d4",
		title: "#8d4548",
		subtitle: "#245a86",
		text: "#161616",
		ink: "#1b2744"
	},
	night: {
		page: "#1a2744",
		line: "#8eb4dc",
		ground: "#0d1426",
		title: "#e7b4b0",
		subtitle: "#8eb8e0",
		text: "#f3efe6",
		ink: "#e7eef8"
	},
	walnut: {
		page: "#3c2e24",
		line: "#e2c48c",
		ground: "#241910",
		title: "#e7b4b0",
		subtitle: "#9ec4e4",
		text: "#f6efe4",
		ink: "#f6efe4"
	}
};
var COLOR_VAR = {
	page: "--color-sheet",
	line: "--color-line",
	ground: "--color-quiet",
	title: "--color-title",
	subtitle: "--color-subtitle",
	text: "--color-text",
	ink: "--color-fg"
};
function normalizePaper(value) {
	if (value === "cream" || value === "margin" || value === "night" || value === "walnut" || value === "lines") return value;
	return "lines";
}
function normalizeScript(value) {
	if (value === "naskh" || value === "kashkool" || value === "modern" || value === "hand" || value === "clear") return value;
	if (value === "soft") return "kashkool";
	return "clear";
}
function themeColor(paper, key, custom) {
	const picked = custom?.[key];
	if (picked && /^#[0-9a-fA-F]{6}$/.test(picked)) return picked;
	return THEME_COLORS[paper][key];
}
var THEMES = [
	{
		id: "lines",
		label: "ورق أبيض"
	},
	{
		id: "cream",
		label: "ورق كريمي"
	},
	{
		id: "margin",
		label: "هامش أحمر"
	},
	{
		id: "night",
		label: "ليل كحلي"
	},
	{
		id: "walnut",
		label: "ليل بني"
	}
];
var FONTS = [
	{
		id: "clear",
		label: "واضح",
		family: "\"IBM Plex Sans Arabic\", sans-serif"
	},
	{
		id: "naskh",
		label: "نسخ",
		family: "\"Noto Naskh Arabic\", serif"
	},
	{
		id: "kashkool",
		label: "كشكول",
		family: "\"Cairo\", sans-serif"
	},
	{
		id: "modern",
		label: "حديث",
		family: "\"Readex Pro\", sans-serif"
	},
	{
		id: "hand",
		label: "خط إيد",
		family: "\"Aref Ruqaa\", serif"
	}
];
var COLOR_FIELDS = [
	{
		key: "page",
		label: "الصفحة"
	},
	{
		key: "line",
		label: "الخطوط"
	},
	{
		key: "ground",
		label: "الخلفية"
	},
	{
		key: "title",
		label: "العنوان"
	},
	{
		key: "subtitle",
		label: "الفرعي"
	},
	{
		key: "text",
		label: "النص"
	},
	{
		key: "ink",
		label: "الحبر"
	}
];
function PaperSamples() {
	const settings = useStudy((s) => s.settings);
	const setSettings = useStudy((s) => s.setSettings);
	const paper = normalizePaper(settings.paperStyle);
	const script = normalizeScript(settings.script);
	const face = FONTS.find((item) => item.id === script) ?? FONTS[0];
	function setColor(key, value) {
		if (!/^#[0-9a-fA-F]{6}$/.test(value)) return;
		setSettings({ customColors: {
			...settings.customColors ?? {},
			[key]: value
		} });
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex w-full flex-col items-center gap-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "w-full rounded-sm p-4",
				style: { background: "var(--color-quiet)" },
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "paper-face relative mx-auto w-full max-w-sm overflow-hidden rounded-sm border border-border p-5",
					"aria-label": "معاينة الورقة",
					style: {
						fontFamily: face.family,
						fontSize: script === "hand" ? "1.35rem" : void 0
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "ink-title text-2xl",
							children: "كشكول"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "ink-sub mt-3 text-lg",
							children: "عنوان فرعي"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "ink-copy mt-3 leading-8",
							children: "ورقة المذاكرة، والحبر على السطر."
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap justify-center gap-2",
				children: THEMES.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-label": item.label,
					"aria-pressed": paper === item.id,
					className: "paper-face h-16 w-12 shrink-0 rounded-sm border " + (paper === item.id ? "border-fg" : "border-border"),
					"data-sample": item.id,
					onClick: () => setSettings({
						paperStyle: item.id,
						customColors: null
					})
				}, item.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap justify-center gap-2",
				children: FONTS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-label": item.label,
					"aria-pressed": script === item.id,
					className: "paper-face inline-flex h-20 w-24 shrink-0 items-center justify-center rounded-sm border px-2 text-center " + (script === item.id ? "border-fg" : "border-border"),
					style: {
						fontFamily: item.family,
						fontSize: item.id === "hand" ? "1.25rem" : "1rem"
					},
					onClick: () => setSettings({
						script: item.id,
						bodyFont: item.id === "kashkool" ? "cairo" : item.id === "modern" ? "readex" : "plex",
						headingFont: item.id === "kashkool" ? "cairo" : item.id === "modern" ? "readex" : "plex"
					}),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "ink-title",
						children: item.label
					})
				}, item.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap justify-center gap-3",
				children: COLOR_FIELDS.map((item) => {
					const shown = themeColor(paper, item.key, settings.customColors);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex w-16 shrink-0 flex-col items-center gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "relative inline-flex size-11 items-center justify-center rounded-sm border border-border bg-[var(--color-sheet)]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "size-6 rounded-sm border border-border",
								style: { background: shown }
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "color",
								"aria-label": item.label,
								value: shown,
								className: "absolute inset-0 cursor-pointer opacity-0",
								onChange: (event) => setColor(item.key, event.target.value)
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-center text-[11px] leading-tight text-muted",
							children: item.label
						})]
					}, item.key);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "h-11 rounded-md border border-border px-3 text-sm",
				onClick: () => setSettings({ customColors: null }),
				children: "الألوان الأصلية"
			})
		]
	});
}
function SheetGate({ open, confirmLabel, onClose, onConfirm }) {
	if (!open) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-[75] overflow-y-auto bg-fg/20 p-4",
		onClick: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "read-plain mx-auto flex max-w-5xl flex-col items-center gap-5 rounded-sm border border-border px-4 py-6",
			role: "dialog",
			"aria-label": "شكل الورقة",
			onClick: (event) => event.stopPropagation(),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaperSamples, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap justify-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "h-11 rounded-md bg-paper px-4 text-sm font-medium text-ink",
					onClick: onConfirm,
					children: confirmLabel
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "h-11 rounded-md px-3 text-sm text-muted",
					onClick: onClose,
					children: "رجوع"
				})]
			})]
		})
	});
}
function esc(value) {
	return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("\"", "&quot;");
}
var markerSeq = 0;
function marker() {
	markerSeq += 1;
	return `inkarr${markerSeq}`;
}
function frame(title, width, height, inner, arrowId) {
	const defs = arrowId ? `<defs><marker id="${arrowId}" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0 L8 3 L0 6" fill="none" stroke="var(--color-fg, #1b2744)" stroke-width="1.2"/></marker></defs>` : "";
	return `<div class="drawing-frame"><svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(title)}" style="direction:ltr">${defs}<text x="${width - 20}" y="32" text-anchor="end" fill="var(--color-title, #8d4548)" font-size="18" font-weight="600" direction="rtl">${esc(title || "رسمة")}</text>${inner}</svg></div>`;
}
function table(visual) {
	const headers = visual.headers.length ? visual.headers.slice(0, 4) : visual.rows[0]?.slice(0, 4).map((_, index) => `عمود ${index + 1}`) ?? [];
	const head = headers.map((cell) => `<th style="padding:8px;text-align:right;color:var(--color-subtitle,#1b2744);font-weight:600;border-bottom:1px solid var(--color-line,#d5e3f5)">${esc(cell.slice(0, 24))}</th>`).join("");
	const body = visual.rows.slice(0, 6).map((row) => `<tr>${headers.map((_, index) => `<td style="padding:8px;text-align:right;color:var(--color-text,#5a6780);border-top:1px solid var(--color-line,#d5e3f5);word-break:break-word">${esc((row[index] ?? "").slice(0, 40))}</td>`).join("")}</tr>`).join("");
	return `<div class="drawing-frame"><p class="ink-title" style="margin:12px 16px 8px;text-align:right">${esc(visual.title || "جدول")}</p><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}
function chart(visual) {
	const points = visual.points.slice(0, 6);
	const max = Math.max(...points.map((point) => point.value), 1);
	const row = 42;
	const height = 64 + points.length * row;
	const rows = points.map((point, index) => {
		const y = 52 + index * row;
		const width = Math.max(8, point.value / max * 250);
		const x = 360 - width;
		return `<text x="620" y="${y + 16}" text-anchor="end" fill="var(--color-subtitle, #1b2744)" font-size="15" direction="rtl">${esc(point.label.slice(0, 16))}</text><rect x="${x}" y="${y}" width="${width}" height="20" fill="var(--color-fg, #1b2744)" opacity="0.82"/><text x="${Math.max(16, x - 8)}" y="${y + 15}" text-anchor="end" fill="var(--color-text, #5a6780)" font-size="12">${esc(String(point.value))}</text>`;
	}).join("");
	return frame(visual.title, 640, height, rows);
}
function timeline(visual) {
	const steps = visual.steps.slice(0, 5);
	const id = marker();
	const width = 640;
	const height = 230;
	const gap = steps.length > 1 ? 540 / (steps.length - 1) : 0;
	const marks = steps.map((step, index) => {
		const x = 50 + index * gap;
		const above = index % 2 === 0;
		return `<line x1="${x}" y1="118" x2="${x}" y2="${above ? 86 : 150}" stroke="var(--color-fg, #1b2744)" stroke-width="1"/><circle cx="${x}" cy="118" r="5" fill="var(--color-sheet, #fffdf8)" stroke="var(--color-fg, #1b2744)" stroke-width="1.4"/><text x="${x}" y="${above ? 74 : 176}" text-anchor="middle" fill="var(--color-text, #5a6780)" font-size="14" direction="rtl">${esc(step.slice(0, 14))}</text>`;
	}).join("");
	const line = `<line x1="40" y1="118" x2="600" y2="118" stroke="var(--color-fg, #1b2744)" stroke-width="1.4" marker-end="url(#${id})"/>`;
	return frame(visual.title, width, height, line + marks, id);
}
function tree(visual) {
	const steps = visual.steps.slice(0, 4);
	const id = marker();
	const width = 640;
	const height = 250;
	const gap = steps.length ? width / steps.length : width;
	const branches = steps.map((step, index) => {
		const x = gap * index + gap / 2;
		return `<line x1="${width / 2}" y1="78" x2="${x}" y2="150" stroke="var(--color-fg, #1b2744)" stroke-width="1.3" marker-end="url(#${id})"/><circle cx="${x}" cy="158" r="4" fill="none" stroke="var(--color-fg, #1b2744)"/><text x="${x}" y="188" text-anchor="middle" fill="var(--color-text, #5a6780)" font-size="14" direction="rtl">${esc(step.slice(0, 14))}</text>`;
	}).join("");
	const root = `<circle cx="${width / 2}" cy="70" r="7" fill="none" stroke="var(--color-subtitle, #1b2744)" stroke-width="1.4"/>`;
	return frame(visual.title, width, height, root + branches, id);
}
function illustration(visual) {
	const inner = `<rect x="24" y="52" width="592" height="168" fill="none" stroke="var(--color-fg, #1b2744)"/><circle cx="56" cy="84" r="14" fill="none" stroke="var(--color-fg, #1b2744)"/>${visual.steps.slice(0, 4).map((step, index) => `<text x="600" y="${88 + index * 32}" text-anchor="end" fill="var(--color-text, #5a6780)" font-size="16" direction="rtl">${esc(step.slice(0, 36))}</text>`).join("")}`;
	return frame(visual.title, 640, 240, inner);
}
function diagram(visual) {
	return timeline({
		...visual,
		kind: "timeline"
	});
}
function renderVisual(visual) {
	if (visual.kind === "chart" && visual.points.length) return chart(visual);
	if (visual.kind === "timeline" && visual.steps.length) return timeline(visual);
	if (visual.kind === "tree" && visual.steps.length) return tree(visual);
	if (visual.kind === "illustration") return illustration(visual);
	if (visual.kind === "diagram" && visual.steps.length) return diagram(visual);
	if (visual.rows.length || visual.headers.length) return table(visual);
	if (visual.points.length) return chart(visual);
	if (visual.steps.length && visual.kind === "tree") return tree(visual);
	if (visual.steps.length) return timeline(visual);
	return frame(visual.title || "مفيش رسمة", 640, 120, "");
}
var MAX_EDGE = 1280;
var MAX_CHARS = 9e5;
function loadImage$1(file) {
	return new Promise((resolve, reject) => {
		const url = URL.createObjectURL(file);
		const img = new Image();
		img.onload = () => {
			URL.revokeObjectURL(url);
			resolve(img);
		};
		img.onerror = () => {
			URL.revokeObjectURL(url);
			reject(/* @__PURE__ */ new Error("الصورة دي مش مدعومة. جرّب JPEG أو PNG."));
		};
		img.src = url;
	});
}
function draw(img, edge, quality) {
	const scale = Math.min(1, edge / Math.max(img.width, img.height));
	const width = Math.max(1, Math.round(img.width * scale));
	const height = Math.max(1, Math.round(img.height * scale));
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("تعذر تجهيز الصورة");
	ctx.drawImage(img, 0, 0, width, height);
	return canvas.toDataURL("image/jpeg", quality);
}
async function compressImage(file) {
	if (file.size > 12e6) throw new Error("الصورة كبيرة أوي. اختار صورة أصغر.");
	const img = await loadImage$1(file);
	let dataUrl = draw(img, MAX_EDGE, .72);
	if (dataUrl.length > MAX_CHARS) dataUrl = draw(img, 1024, .58);
	if (dataUrl.length > MAX_CHARS) throw new Error("الصورة لسه كبيرة بعد التصغير. جرّب صورة أقرب.");
	return dataUrl;
}
var EN_WORDS = "aaa aaron abandoned abc aberdeen abilities ability able aboriginal abortion about above abraham abroad abs absence absent absolute absolutely absorption abstract abstracts abu abuse academic academics academy acc accent accept acceptable acceptance accepted accepting accepts access accessed accessibility accessible accessing accessories accessory accident accidents accommodate accommodation accommodations accompanied accompanying accomplish accomplished accordance according accordingly account accountability accounting accounts accreditation accredited accuracy accurate accurately accused acdbentity ace acer achieve achieved achievement achievements achieving acid acids acknowledge acknowledged acm acne acoustic acquire acquired acquisition acquisitions acre acres acrobat across acrylic act acting action actions activated activation active actively activists activities activity actor actors actress acts actual actually acute ada adam adams adaptation adapted adapter adapters adaptive adaptor add added addiction adding addition additional additionally additions address addressed addresses addressing adds adelaide adequate adidas adipex adjacent adjust adjustable adjusted adjustment adjustments admin administered administration administrative administrator administrators admission admissions admit admitted adobe adolescent adopt adopted adoption adrian ads adsl adult adults advance advanced advancement advances advantage advantages adventure adventures adverse advert advertise advertisement advertisements advertiser advertisers advertising advice advise advised advisor advisors advisory advocacy advocate adware aerial aerospace affair affairs affect affected affecting affects affiliate affiliated affiliates affiliation afford affordable afghanistan afraid africa african after afternoon afterwards again against age aged agencies agency agenda agent agents ages aggregate aggressive aging ago agree agreed agreement agreements agrees agricultural agriculture ahead aid aids aim aimed aims air aircraft airfare airline airlines airplane airport airports aka ala alabama alan alarm alaska albania albany albert alberta album albums albuquerque alcohol alert alerts alex alexander alexandria alfred algebra algeria algorithm algorithms ali alias alice alien align alignment alike alive all allah allan alleged allen allergy alliance allied allocated allocation allow allowance allowed allowing allows alloy almost alone along alot alpha alphabetical alpine already also alt alter altered alternate alternative alternatively alternatives although alto aluminium aluminum alumni always amanda amateur amazing amazon ambassador amber ambien ambient amd amend amended amendment amendments amenities america american americans americas amino among amongst amount amounts amp ampland amplifier amsterdam amy ana anaheim analog analysis analyst analysts analytical analyze analyzed analyzes anatomy anchor ancient and andale anderson andorra andrea andreas andrew andrews andy angel angela angeles angels anger angle angola angry animal animals animated animation anime ann anna anne annex annie anniversary annotated annotation announce announced announcement announcements announces annoying annual annually anonymous another answer answered answering answers ant antarctica antenna anthony anthropology anti antibodies antibody anticipated antigua antioxidant antique antiques antivirus antonio anxiety any anybody anymore anyone anything anytime anyway anywhere aol apache apart apartment apartments api apnic apollo app apparatus apparel apparent apparently appeal appeals appear appearance appeared appearing appears appendix apple appliance appliances applicable applicant applicants application applications applied applies apply applying appointed appointment appointments appraisal appreciate appreciated appreciation approach approaches appropriate appropriations approval approve approved approx approximate approximately apps apr april apt aqua aquarium aquatic aqueous arab arabia arabic arbitrary arbitration arbor arc arcade arch architect architects architectural architecture archive archived archives arctic are area areas arena arg argentina argue argued argument arguments arise arising arizona arkansas arlington arm armed armenia armor arms armstrong army arnold around arrange arranged arrangement arrangements array arrest arrested arrival arrivals arrive arrived arrives arrow art arthritis arthur article articles artificial artist artistic artists arts artwork aruba asbestos ascii ash ashley asia asian aside asin ask asked asking asks asn asp aspect aspects assault assembled assembly assess assessed assessing assessment assessments asset assets assign assigned assignment assignments assist assistance assistant assisted assists associate associated associates association associations assume assumed assumes assuming assumption assumptions assurance assure assured asthma astrology astronomy asus asylum ata ate athens athletes athletic athletics ati atlanta atlantic atlas atm atmosphere atmospheric atom atomic attach attached attachment attachments attack attacked attacks attempt attempted attempting attempts attend attendance attended attending attention attitude attitudes attorney attorneys attract attraction attractions attractive attribute attributes auburn auckland auction auctions aud audi audience audio audit auditor aug august aurora aus austin australia australian austria authentic authentication author authorities authority authorization authorized authors auto automated automatic automatically automation automobile automobiles automotive autos autumn availability available avatar ave avenue average avg avi aviation avoid avoiding avon award awarded awards aware awareness away awesome awful axis aye azerbaijan babe babes babies baby bachelor back backed background backgrounds backing backup bacon bacteria bacterial bad badge badly bag baghdad bags bahamas bahrain bailey baker baking balance balanced bald bali ball ballet balloon ballot baltimore ban banana band bands bandwidth bang bangkok bangladesh bank banking bankruptcy banks banned banner banners baptist bar barbados barbara barbie barcelona bare barely bargain bargains barn barnes barrel barrier barriers barry bars base baseball based baseline basement basename bases basic basically basics basin basis basket basketball baskets bass bat batch bath bathroom bathrooms baths batman batteries battery battle battlefield bay bbc bbs beach beaches beads beaker beam bean beans bear bearing bears beast beastality beat beatles beats beautiful beautifully beauty beaver became because become becomes becoming bed bedding bedford bedroom bedrooms beds bee beef been beer before began begin beginner beginners beginning begins begun behalf behavior behavioral behind beijing being beings belarus belfast belgium belief beliefs believe believed believes belize belkin bell belle belly belong belongs below belt belts ben bench benchmark bend beneath beneficial benefit benefits benjamin bennett bent benz berkeley berlin bermuda bernard berry beside besides best bestsellers bet beta beth better betting betty between beverage beverages beverly beyond bhutan bias bible biblical bibliographic bibliography bicycle bid bidder bidding bids big bigger biggest bike bikes bikini bill billing billion bills billy bin binary bind binding bingo bio bioavailability biodiversity biographies biography biol biological biology bios biotechnology bird birds birmingham birth birthday bishop bit bite bits biz bizarre bizrate black blackberry blackjack blacks blade blades blah blair blake blame blank blanket blast bleeding blend bless blessed blind blink block blocked blocking blocks blog blogger bloggers blogging blogs blond blonde blood bloom bloomberg blow blowing blue blues bluetooth blvd bmw board boards boat boating boats bob bobby boc bodies body bold bolivia bolt bomb bon bond bonds bone bones bonus book booking bookings bookmark bookmarks books bookstore bool boolean boom boost boot booth boots booty border borders bored boring born borough bosnia boss boston both bother botswana bottle bottles bottom bought boulder boulevard bound boundaries boundary bouquet boutique bow bowl bowling box boxed boxes boxing boy boys bra bracelet bracelets bracket brad bradford bradley brain brake brakes branch branches brand brandon brands bras brass brave brazil brazilian breach bread break breakdown breakfast breaking breaks breast breath breathing breed breeding breeds brian brick bridal bride bridge bridges brief briefing briefly briefs bright brighton brilliant bring bringing brings brisbane bristol britain britannica british britney broad broadband broadcast broadcasting broader broadway brochure brochures broke broken broker brokers bronze brook brooklyn brooks brother brothers brought brown browse browser browsers browsing bruce brunei brunette brunswick brush brussels brutal bryan bryant bubble buck bucks budapest buddy budget budgets buf buffalo buffer bufing bug bugs build builder builders building buildings builds built bulgaria bulgarian bulk bull bullet bulletin bumper bunch bundle bunny burden bureau buried burke burlington burn burner burning burns burst burton bus buses bush business businesses busy but butler butter butterfly button buttons butts buy buyer buyers buying buys buzz bye byte bytes cab cabin cabinet cabinets cable cables cache cached cad cadillac cafe cage cake cakes cal calcium calculate calculated calculation calculations calculator calculators calendar calendars calgary calibration california call called calling calls calm calvin cam cambodia cambridge camcorder camcorders came camel camera cameras cameron cameroon camp campaign campaigns campbell camping camps campus cams can canada canadian canal canberra cancel cancellation cancelled cancer candidate candidates candle candles candy cannon canon cant canvas canyon cap capabilities capability capable capacity cape capital capitol caps capsule captain capture captured car carb carbon card cardiac cardiff cardiovascular cards care career careers careful carefully carey cargo caribbean caring carl carlo carlos carmen carnival carol carolina caroline carpet carried carrier carriers carries carroll carry carrying cars cart carter cartoon cartoons cartridge cartridges cas casa case cases casey cash cashiers casino casinos casio cassette cast casting castle casual cat catalog catalogs catalogue catalyst catch categories category catering cathedral catherine catholic cats cattle caught cause caused causes causing caution cave cayman cbs ccd cdna cds cdt cedar ceiling celebrate celebration celebrities celebrity celebs cell cells cellular celtic cement cemetery census cent center centered centers central centre centres cents centuries century ceo ceramic ceremony certain certainly certificate certificates certification certified cet ceutics cfr cgi chad chain chains chair chairman chairs challenge challenged challenges challenging chamber chambers champagne champion champions championship championships chan chance chancellor chances change changed changelog changes changing channel channels chaos chapel chapter chapters char character characteristic characteristics characterization characterized characters charge charged charger chargers charges charging charitable charity charles charleston charlie charlotte charm charming charms chart charter charts chase chassis chat cheap cheaper cheapest cheat cheats check checked checking checklist checkout checks cheers cheese chef chelsea chem chemical chemicals chemistry chen cheque cherry chess chest chester chevrolet chevy chi chicago chick chicken chicks chief child childhood children childrens chile china chinese chip chips cho chocolate choice choices choir cholesterol choose choosing chorus chose chosen chris christ christian christianity christians christina christine christmas christopher chrome chronic chronicle chronicles chrysler chubby chuck church churches cia cialis ciao cigarette cigarettes cincinnati cindy cinema cingular cio cir circle circles circuit circuits circular circulation circumstances circus cisco citation citations cite cited cities citizen citizens citizenship city citysearch civic civil civilian civilization claim claimed claims claire clan clara clarity clark clarke class classes classic classical classics classification classified classifieds classroom clause clay clean cleaner cleaners cleaning cleanup clear clearance cleared clearing clearly clerk cleveland click clicking clicks client clients cliff climate climb climbing clinic clinical clinics clinton clip clips clock clocks clone close closed closely closer closes closest closing closure cloth clothes clothing cloud clouds cloudy club clubs cluster clusters cms cnet cnn coach coaches coaching coal coalition coarse coast coastal coat coated coating cocktail cod code codes coding coffee cognitive cohen coin coins col cold cole coleman colin collaboration collaborative collapse collar colleague colleagues collect collectables collected collectible collectibles collecting collection collections collective collector collectors college colleges collins colloid colloidal cologne colombia colon colonial colony color colorado colored coloring colors colouring columbia columbus column columnists columns com combat combination combinations combine combined combines combining combo come comedy comes comfort comfortable comic comics coming comm command commander commands comment commentary commented comments commerce commercial commission commissioner commissioners commissions commit commitment commitments committed committee committees commodities commodity common commonly commons commonwealth communicate communication communications communist communities community comp compact companies companion company compaq comparable comparative compare compared comparing comparison comparisons compatibility compatible compensation compete competent competing competition competitions competitive competitors compilation compile compiled compiler complaint complaints complement complete completed completely completing completion complex complexity compliance compliant complicated complications complimentary comply component components composed composer composite composition compound compounding compounds comprehensive compressed compression compromise computation computational compute computed computer computers computing con concentrate concentration concentrations concept concepts conceptual concern concerned concerning concerns concert concerts conclude concluded conclusion conclusions concord concrete condition conditional conditioning conditions condo condos conduct conducted conducting conf conference conferences conferencing confidence confident confidential confidentiality config configuration configurations configure configured configuring confirm confirmation confirmed conflict conflicts confused confusion congo congratulations congress congressional conjunction connect connected connecticut connecting connection connections connectivity connector connectors cons conscious consciousness consecutive consensus consent consequence consequences consequently conservation conservative consider considerable consideration considerations considered considering considers consist consistency consistent consistently consisting consists console consoles consolidated consolidation consortium conspiracy const constant constantly constitute constitutes constitution constitutional constraint constraints construct constructed construction consult consultancy consultant consultants consultation consulting consumer consumers consumption contact contacted contacting contacts contain contained container containers containing contains contamination contemporary content contents contest contests context continent continental continually continue continued continues continuing continuity continuous continuously contract contracting contractor contractors contracts contrary contrast contribute contributed contributing contribution contributions contributor contributors control controlled controller controllers controlling controls controversial controversy convenience convenient convention conventional conventions convergence conversation conversations conversion convert converted converter convertible convicted conviction convinced cook cookbook cooked cookie cookies cooking cool cooler cooling cooper cooperation cooperative coordinate coordinated coordinates coordination coordinator cop cope copied copies copper copy copying copyright copyrighted copyrights coral cord cordless core cork corn cornell corner corners cornwall corp corporate corporation corporations corps corpus correct corrected correction corrections correctly correlation correspondence corresponding corruption cos cosmetic cosmetics cosolvent cost costa costs costume costumes cottage cottages cotton could council councils counsel counseling count counted counter counters counties counting countries country counts county couple coupled couples coupon coupons courage courier course courses court courtesy courts cove cover coverage covered covering covers cow cowboy cpu crack cradle craft crafts craig craps crash crawford crazy cream create created creates creating creation creations creative creativity creator creature creatures credit credits creek crest crew cricket crime crimes criminal crisis criteria criterion critical criticism critics crm croatia crop crops cross crossing crossword crowd crown crucial crude cruise cruises cruz cry crystal css cst ctrl cuba cube cubic cuisine cult cultural culture cultures cumulative cup cups cure curious currencies currency current currently curriculum cursor curtis curve curves custody custom customer customers customize customized customs cut cute cuts cutting cvs cyber cycle cycles cycling cylinder cyprus czech dad daddy daily dairy daisy dakota dale dallas dam damage damaged damages dame dan dana dance dancing danger dangerous daniel danish danny dans dare dark darkness darwin das dash dat data database databases date dated dates dating daughter daughters dave david davidson davis dawn day days dayton ddr dead deadline deadly deaf deal dealer dealers dealing deals dealt dealtime dean dear death deaths debate debian deborah debt debug debut dec decade decades december decent decide decided decimal decision decisions deck declaration declare declared decline declined decor decorating decorative decrease decreased dedicated dee deemed deep deeper deeply deer def default defeat defects defence defend defendant defense defensive deferred deficit define defined defines defining definitely definition definitions degree degrees del delaware delay delayed delays delegation delete deleted delhi delicious delight deliver delivered delivering delivers delivery dell delta deluxe dem demand demanding demands demo democracy democrat democratic democrats demographic demonstrate demonstrated demonstrates demonstration den denial denied denmark dennis dense density dental dentists denver deny department departmental departments departure depend dependence dependent depending depends deployment deposit deposits depot depression dept depth deputy der derby derek derived des descending describe described describes describing description descriptions desert deserve design designated designation designed designer designers designing designs desirable desire desired desk desktop desktops desperate despite destination destinations destiny destroy destroyed destruction detail detailed details detect detected detection detective detector determination determine determined determines determining detroit deutsch deutsche deutschland dev devel develop developed developer developers developing development developmental developments develops deviant deviation device devices devil devon devoted diabetes diagnosis diagnostic diagram dial dialog dialogue diameter diamond diamonds diana diane diary dice dicke dictionaries dictionary did die died diego dies diesel diet dietary diff differ difference differences different differential differently difficult difficulties difficulty diffs dig digest digit digital dilute dilution dim dimension dimensional dimensions dining dinner dip diploma dir direct directed direction directions directive directly director directories directors directory dirt dirty dis disabilities disability disable disabled disagree disappointed disaster disc discharge disciplinary discipline disciplines disclaimer disclaimers disclose disclosure disco discount discounted discounts discover discovered discovery discrete discretion discrimination discs discuss discussed discusses discussing discussion discussions disease diseases dish dishes disk disks disney disorder disorders dispatch dispatched dispersion display displayed displaying displays disposal disposition dispute disputes dissolution dissolve dissolved dissolves dissolving dist distance distances distant distinct distinction distinguished distribute distributed distribution distributions distributor distributors district districts disturbed div dive diverse diversity divide divided dividend divine diving division divisions divorce divx diy dna dns doc dock docs doctor doctors doctrine document documentary documentation documented documents dod dodge doe does dog dogs doing doll dollar dollars dolls dom domain domains dome domestic dominant dominican don donald donate donated donation donations done donna donor donors dont doom door doors dos dosage dose dot double doubt doug douglas dover dow down download downloadable downloaded downloading downloads downtown dozen dozens dpi draft drag dragon drain drainage drama dramatic dramatically draw drawing drawings drawn draws dream dreams dress dressed dresses dressing drew dried drill drilling drink drinking drinks drive driven driver drivers drives driving drop dropped drops drove drug drugs drum drums drunk dry dryer dsc dsl dts dual dubai dublin duck dude due dui duke dumb dump duncan duo duplicate durable duration durham during dust dutch duties duty dvd dvds dying dylan dynamic dynamics each eagle eagles ear earl earlier earliest early earn earned earning earnings earrings ears earth earthquake ease easier easily east easter eastern easy eat eating eau ebay ebony ebook ebooks echo eclipse eco ecological ecology ecommerce economic economics economies economy ecuador eddie eden edgar edge edges edinburgh edit edited editing edition editions editor editorial editorials editors edmonton eds edt educated education educational educators edward edwards effect effective effectively effectiveness effects efficiency efficient efficiently effort efforts egg eggs egypt egyptian eight either elder elderly elect elected election elections electoral electric electrical electricity electro electron electronic electronics elegant element elementary elements elephant elevation eleven eligibility eligible eliminate elimination elite elixir elixirs elizabeth ellen elliott ellis else elsewhere elvis emacs email emails embassy embedded emerald emergency emerging emily eminem emirates emission emissions emma emotional emotions emperor emphasis empire empirical employ employed employee employees employer employers employment empty emulsifier emulsion emulsions enable enabled enables enabling enb enclosed enclosure encoding encounter encountered encourage encouraged encourages encouraging encryption encyclopedia end endangered ended endif ending endless endorsed endorsement ends enemies enemy energy enforcement eng engage engaged engagement engaging engine engineer engineering engineers engines england english enhance enhanced enhancement enhancements enhancing enjoy enjoyed enjoying enlarge enlargement enormous enough enquiries enquiry enrolled enrollment ensemble ensure ensures ensuring ent enter entered entering enterprise enterprises enters entertaining entertainment entire entirely entities entitled entity entrance entrepreneur entrepreneurs entries entry envelope environment environmental environments enzyme eos epa epic epinions episode episodes epson equal equality equally equation equations equilibrium equipment equipped equity equivalent era eric ericsson erik erotica erp error errors escape escorts especially espn essay essays essence essential essentially essentials essex est establish established establishing establishment estate estates estimate estimated estimates estimation estonia etc eternal ethernet ethical ethics ethiopia ethnic eugene eur euro europe european euros eva eval evaluate evaluated evaluating evaluation evaluations evanescence evans eve even evening event events eventually ever every everybody everyday everyone everything everywhere evidence evident evil evolution exact exactly exam examination examinations examine examined examines examining example examples exams exceed excel excellence excellent except exception exceptional exceptions excerpt excess excessive exchange exchanges excipient excipients excited excitement exciting exclude excluded excluding exclusion exclusive exclusively excuse exec execute executed execution executive executives exempt exemption exercise exercises exhaust exhibit exhibition exhibitions exhibits exist existed existence existing exists exit exotic exp expand expanded expanding expansion expansys expect expectations expected expects expedia expenditure expenditures expense expenses expensive experience experienced experiences experiencing experiment experimental experiments expert expertise experts expiration expired expires explain explained explaining explains explanation explicit explicitly exploration explore explorer exploring explosion expo export exports exposed exposure express expressed expression expressions ext extend extended extending extends extension extensions extensive extent exterior external extra extract extraction extraordinary extras extreme extremely eye eyed eyes fabric fabrics fabulous face faced faces facial facilitate facilities facility facing fact factor factors factory facts faculty fail failed failing fails failure failures fair fairfield fairly fairy faith fake fall fallen falling falls false fame familiar families family famous fan fancy fans fantastic fantasy faq faqs far fare fares farm farmer farmers farming farms fascinating fashion fast faster fastest fat fatal fate father fathers fatty fault favor favorite favorites favors fax fbi fcc fda fear fears feat feature featured features featuring feb february fed federal federation fee feed feedback feeding feeds feel feeling feelings feels fees feet fell fellow fellowship felt female females fence feof ferrari ferry festival festivals fetish fever few fewer fiber fibre fiction field fields fifteen fifth fifty fig fight fighter fighters fighting figure figured figures fiji file filed filename files filing fill filled filling film filme films filter filtering filters fin final finally finals finance finances financial financing find findarticles finder finding findings findlaw finds fine finest finger fingers finish finished finishing finite finland finnish fioricet fire fired firefox fireplace fires firewall firewire firm firms firmware first fiscal fish fisher fisheries fishing fist fit fitness fits fitted fitting five fix fixed fixes fixtures flag flags flame flash flashers flashing flask flat flavor flavour flavouring fleece fleet flesh flex flexibility flexible flickr flight flights flip float floating flocculation flood floor flooring floors floppy floral florence florida florist florists flour flow flower flowers flows floyd flu fluid flush flux fly flyer flying foam focal focus focused focuses focusing fog fold folder folders folding folk folks follow followed following follows font fonts foo food foods fool foot footage football footwear for forbes forbidden force forced forces ford forecast forecasts foreign forest forestry forests forever forge forget forgot forgotten fork form formal format formation formats formatting formed former formerly forming forms formula formulation fort forth fortune forty forum forums forward forwarding fossil foster foto fotos fought foul found foundation foundations founded founder fountain four fourth fox fraction fragrance fragrances frame framed frames framework framing france franchise francis francisco frank frankfurt franklin fraser fraud fred frederick free freebsd freedom freelance freely freeware freeze freight french frequencies frequency frequent frequently fresh fri friday fridge friend friendly friends friendship frog from front frontier frontpage frost frozen fruit fruits ftp fuel fuji fujitsu full fully fun function functional functionality functioning functions fund fundamental fundamentals funded funding fundraising funds funeral funk funky funny fur furnished furnishings furniture further furthermore fusion future futures fuzzy fwd gabriel gadgets gage gain gained gains galaxy gale galleries gallery gambling game gamecube games gamespot gaming gamma gang gap gaps garage garbage garcia garden gardening gardens garlic garmin gary gas gasoline gate gates gateway gather gathered gathering gauge gave gay gays gazette gba gbp gcc gdp gear geek gel gem gen gender gene genealogy general generally generate generated generates generating generation generations generator generators generic generous genes genesis genetic genetics geneva genius genome genre genres gentle gentleman gently genuine geo geographic geographical geography geological geology geometry george georgia gerald german germany get gets getting ghana ghost ghz giant giants gibraltar gibson gif gift gifts gig gilbert girl girlfriend girls gis give given gives giving glad glance glasgow glass glasses glen glenn global globe glory glossary gloves glow glucose glycerin glycerol glycol gmbh gmc gmt gnome gnu goal goals goat gods goes going gold golden golf gone gonna good goods google gordon gore gorgeous gospel gossip got gothic goto gotta gotten gourmet governance governing government governmental governments governor gpl gps grab grace grad grade grades gradually graduate graduated graduates graduation graham grain grammar grams grand grande granny grant granted grants granule graph graphic graphical graphics graphs gras grass grateful gratis gratuit grave gravity gray great greater greatest greatly greece greek green greene greenhouse greensboro greeting greetings greg gregory grenada grew grey grid griffin grill grip grocery groove gross ground grounds groundwater group groups grove grow growing grown grows growth gsm gst gtk guam guarantee guaranteed guarantees guard guardian guards guatemala guess guest guestbook guests gui guidance guide guided guidelines guides guild guilty guinea guitar guitars gulf gun guns guru guy guyana guys gym gzip habitat habits hack hacker had hair hairy haiti half halifax hall halloween halo ham hamburg hamilton hammer hampshire hampton hand handbags handbook handed handheld handhelds handle handled handles handling handmade hands handy hang hanging hans hansen happen happened happening happens happiness happy harassment harbor hard hardcover harder hardly hardware hardwood harley harm harmful harmony harold harper harris harrison harry hart hartford harvard harvest harvey has hash hat hate hats have haven having hawaii hawaiian hawk hay hayes hazard hazardous hazards hdtv head headed header headers heading headline headlines headphones headquarters heads headset healing health healthcare healthy hear heard hearing hearings heart hearts heat heated heater heath heather heating heaven heavily heavy hebrew heel height heights held helen helena helicopter hello helmet help helped helpful helping helps hence henderson henry hepatitis her herald herb herbal herbs here hereby herein heritage hero heroes herself heterogeneous hewlett hey hidden hide hierarchy high higher highest highland highlight highlighted highlights highly highs highway highways hiking hill hills hilton him himself hindu hint hints hip hire hired hiring his hispanic hist historic historical history hit hitachi hits hitting hiv hobbies hobby hockey hold holdem holder holders holding holdings holds hole holes holiday holidays holland hollow holly hollywood holmes holocaust holy home homeland homeless homepage homes hometown homework homogeneous hon honda honduras honest honey hong honolulu honor honors hood hook hop hope hoped hopefully hopes hoping hopkins horizon horizontal hormone horn horrible horror horse horses hose hospital hospitality hospitals host hosted hostel hostels hosting hosts hot hotel hotels hotmail hottest hour hourly hours house household households houses housewares housewives housing houston how howard however howto href hrs html http hub hudson huge hugh hughes hugo hull human humanitarian humanities humanity humans humidity humor hundred hundreds hung hungarian hungary hunger hungry hunt hunter hunting huntington hurricane hurt husband hwy hybrid hydraulic hydrocodone hydrogen hygiene hypertonic hypothesis hypothetical hypotonic hyundai ian ibm ice iceland icon icons icq ict idaho ide idea ideal ideas identical identification identified identifier identifies identify identifying identity idle idol ids ieee ignore ignored iii ill illegal illinois illness illustrated illustration illustrations image images imagination imagine imaging img immediate immediately immigrants immigration immiscible immune immunology impact impacts impaired imperial implement implementation implemented implementing implications implied implies import importance important importantly imported imports impose imposed impossible impressed impression impressive improve improved improvement improvements improving inappropriate inbox inc incentive incentives inch inches incidence incident incidents incl include included includes including inclusion inclusive income incoming incomplete incorporate incorporated incorrect increase increased increases increasing increasingly incredible incurred ind indeed independence independent independently index indexed indexes india indian indiana indianapolis indians indicate indicated indicates indicating indication indicator indicators indices indie indigenous indirect individual individually individuals indonesia indonesian indoor induced induction industrial industries industry inexpensive inf infant infants infected infection infections infectious infinite inflation influence influenced influences info inform informal information informational informative informed infrared infrastructure infringement infusion ing ingredient ingredients inherited initial initially initiated initiative initiatives injection injured injuries injury ink inkjet inline inn inner innocent innovation innovations innovative inns input inputs inquire inquiries inquiry ins insects insert inserted insertion inside insider insight insights insoluble inspection inspections inspector inspiration inspired install installation installations installed installing instance instances instant instantly instead institute institutes institution institutional institutions instruction instructional instructions instructor instructors instrument instrumental instrumentation instruments insulation insulin insurance insured int intake integer integral integrate integrated integrating integration integrity intel intellectual intelligence intelligent intend intended intense intensity intensive intent intention inter interact interaction interactions interactive interest interested interesting interests interface interfaces interference interim interior intermediate internal international internationally internet internship interpretation interpreted interracial intersection interstate interval intervals intervention interventions interview interviews intimate intl into intranet intro introduce introduced introduces introducing introduction introductory invalid invasion invention inventory invest investigate investigated investigation investigations investigator investigators investing investment investments investor investors invisible invision invitation invitations invite invited invoice involve involved involvement involves involving ion iowa ipaq ipod ips ira iran iraq iraqi irc ireland irish iron irrigation irs isa isaac isbn islam islamic island islands isle iso isolated isolation isotonic isp israel israeli issn issue issued issues ist istanbul italia italian italiano italic italy item items its itself itunes ivory jack jacket jackets jackie jackson jacksonville jacob jade jaguar jail jake jam jamaica james jamie jan jane janet january japan japanese jar jason java javascript jay jazz jean jeans jeep jeff jefferson jeffrey jelsoft jennifer jenny jeremy jerry jersey jerusalem jesse jessica jesus jet jets jewel jewellery jewelry jewish jews jill jim jimmy joan job jobs joe joel john johnny johns johnson johnston join joined joining joins joint joke jokes jon jonathan jones jordan jose joseph josh joshua journal journalism journalist journalists journals journey joy joyce jpeg jpg juan judge judges judgment judicial judy juice jul julia julian julie july jump jumping jun junction june jungle junior junk jurisdiction jury just justice justify justin juvenile jvc kai kansas karaoke karen karl karma kate kathy katie katrina kay kazakhstan kde keen keep keeping keeps keith kelkoo kelly ken kennedy kenneth kenny keno kent kentucky kenya kept kernel kerry kevin key keyboard keyboards keys keyword keywords kick kid kidney kids kijiji kill killed killer killing kills kilometers kim kinase kind kinda kinds king kingdom kings kingston kirk kiss kissing kit kitchen kits kitty klein knee knew knife knight knights knit knitting knives knock know knowing knowledge knowledgestorm known knows kodak kong korea korean kruger kurt kuwait kyle lab label labeled labels labor laboratories laboratory labs lace lack ladder laden ladies lady lafayette laid lake lakes lamb lambda lamp lamps lan lancaster lance land landing lands landscape landscapes lane lanes lang language languages lanka laos lap laptop laptops large largely larger largest larry las laser last lasting lat late lately later latest latex latin latina latinas latino latitude latter latvia lauderdale laugh laughing launch launched launches laundry laura lauren law lawn lawrence laws lawsuit lawyer lawyers lay layer layers layout lazy lbs lcd lead leader leaders leadership leading leads leaf league lean learn learned learners learning lease leasing least leather leave leaves leaving lebanon lecture lectures led lee leeds left leg legacy legal legally legend legendary legends legislation legislative legislature legitimate legs leisure lemon len lender lenders lending length lens lenses leo leon leonard leone les lesbian lesbians leslie less lesser lesson lessons let lets letter letters letting leu level levels levitra levy lewis lexington lexmark lexus liabilities liability liable lib liberal liberia liberty librarian libraries library libs licence license licensed licenses licensing licking lid lie liechtenstein lies life lifestyle lifetime lift light lightbox lighter lighting lightning lights lightweight like liked likelihood likely likes likewise lil lime limit limitation limitations limited limiting limits limousines lincoln linda lindsay line linear lined lines lingerie link linked linking links linux lion lions lip liposome lips liquid liquids lisa list listed listen listening listing listings listprice lists lit lite literacy literally literary literature lithuania litigation little live livecam lived liver liverpool lives livestock living liz llc lloyd llp load loaded loading loads loan loans lobby loc local locale locally locate located location locations locator lock locked locking locks lodge lodging log logan logged logging logic logical login logistics logitech logo logos logs lol london lone lonely long longer longest longitude look looked looking looks looksmart lookup loop loops loose lopez lord los lose losing loss losses lost lot lotion lots lottery lotus lou loud louis louise louisiana louisville lounge love loved lovely lover lovers loves loving low lower lowest lows lozenge ltd lucas lucia luck lucky lucy luggage luis luke lunch lung luther luxembourg luxury lycos lying lynn lyric lyrics mac macedonia machine machinery machines macintosh macro macromedia mad madagascar made madison madness madonna madrid mae mag magazine magazines magic magical magnet magnetic magnificent magnitude mai maiden mail mailed mailing mailman mails mailto main maine mainland mainly mainstream maintain maintained maintaining maintains maintenance major majority make maker makers makes makeup making malawi malaysia maldives male males mali mall malpractice malta mambo man manage managed management manager managers managing manchester mandate mandatory manga manhattan manitoba manner manor manual manually manuals manufacture manufactured manufacturer manufacturers manufacturing many map maple mapping maps mar marathon marble marc march marco marcus mardi margaret margin maria mariah marie marijuana marilyn marina marine mario marion maritime mark marked marker markers market marketing marketplace markets marking marks marriage married marriott mars marsh marshall mart martha martial martin marvel mary maryland mas mask mason mass massachusetts massage massive master mastercard masters mat match matched matches matching mate material materials maternity math mathematical mathematics mating matrix mats matt matter matters matthew mattress mature maui mauritius max maximize maximum may maybe mayor mazda mba mcdonald meal meals mean meaning meaningful means meant meanwhile measure measured measurement measurements measures measuring meat mechanical mechanics mechanism mechanisms med medal media median mediawiki medicaid medical medicare medication medications medicine medicines medieval meditation mediterranean medium medline meet meeting meetings meets meetup mega mel melbourne melissa mem member members membership membrane memo memorabilia memorial memories memory memphis men meniscus mens ment mental mention mentioned mentor menu menus mercedes merchandise merchant merchants mercury mercy mere merely merge merger merit merry mesa mesh mess message messages messaging messenger met meta metabolism metadata metal metallic metallica metals meter meters method methodology methods metres metric metro metropolitan mexican mexico meyer mhz mia miami mic mice michael michel michelle michigan micro micron microphone microsoft microwave mid middle midi midlands midnight midwest might mighty migration mike mil milan mild mile mileage miles military milk mill millennium miller million millions mills milton milwaukee mime min mind minds mine mineral minerals mines mini miniature minimal minimize minimum mining minister ministers ministries ministry minneapolis minnesota minolta minor minority mins mint minus minute minutes miracle mirror mirrors misc miscellaneous miscibility miscible miss missed missile missing mission missions mississippi missouri mistake mistakes mistress mit mitchell mitsubishi mix mixed mixer mixing mixture mixtures mlb mls mobile mobiles mobility mod mode model modeling modelling models modem modems moderate moderator moderators modern modes modification modifications modified modify mods modular module modules moisture molality molarity mold moldova molecular molecules mom moment moments momentum moms mon monaco monday monetary money mongolia monica monitor monitored monitoring monitors monkey mono monograph monroe monster monsters montana monte montgomery month monthly months montreal mood moon moore moral more moreover morgan morning morocco morris morrison mortality mortgage mortgages moscow moses moss most mostly motel motels mother motherboard mothers motion motivated motivation motor motorcycle motorcycles motorola motors mount mountain mountains mounted mounting mounts mouse mouth move moved movement movements movers moves movie movies moving mozambique mozilla mpeg mpegs mpg mph mrna mrs msg msgid msgstr msie msn mtv much mud mug multi multimedia multiple mumbai munich municipal municipality murder murphy murray muscle muscles museum museums music musical musician musicians muslim muslims must mustang mutual muze myanmar myers myrtle myself mysimon myspace mysql mysterious mystery myth nail nails naked nam name named namely names namespace namibia nancy nano nanoparticle naples narrative narrow nasa nasal nascar nasdaq nashville nasty nat nathan nation national nationally nations nationwide native nato natural naturally naturals nature naughty nav naval navigate navigation navigator navy nba nbc ncaa near nearby nearest nearly nebraska nec necessarily necessary necessity neck necklace need needed needle needs negative negotiation negotiations neighbor neighborhood neighbors neil neither nelson neo neon nepal nerve nervous nest nested net netherlands netscape network networking networks neural neutral nevada never nevertheless new newark newbie newcastle newer newest newfoundland newly newman newport news newsletter newsletters newspaper newspapers newton newtonian next nextel nfl nhl nhs niagara nicaragua nice nicholas nick nickel nickname nicole niger nigeria night nightlife nightmare nights nike nikon nil nine nintendo nirvana nissan nitrogen noble nobody node nodes noise nokia nominated nomination nominations non none nonprofit noon nor norfolk norm normal normality normally norman north northeast northern northwest norton norway norwegian nose not note notebook notebooks noted notes nothing notice noticed notices notification notifications notified notify notion notre nottingham nov nova novel novels novelty november now nowhere nsw ntsc nuclear nudist nuke null number numbers numeric numerical numerous nurse nursery nurses nursing nut nutrition nutritional nuts nutten nvidia nyc nylon oak oakland oaks oasis obesity obituaries obj object objective objectives objects obligation obligations observation observations observe observed observer obtain obtained obtaining obvious obviously occasion occasional occasionally occasions occupation occupational occupations occupied occur occurred occurrence occurring occurs ocean oclc oct october odd odds oecd oem off offense offensive offer offered offering offerings offers office officer officers offices official officially officials offline offset offshore often ohio oil oils ointment okay oklahoma old older oldest olive oliver olympic olympics olympus omaha oman omega omissions once one ones ongoing onion online only ons ontario onto ooo oops open opened opening openings opens opera operate operated operates operating operation operational operations operator operators ophthalmic opinion opinions opponent opponents opportunities opportunity opposed opposite opposition opt optical optics optimal optimization optimize optimum option optional options oracle oral orange orbit orchestra order ordered ordering orders ordinance ordinary oregon org organ organic organisation organisations organisms organization organizational organizations organize organized organizer organizing oriental orientation oriented origin original originally origins orlando orleans oscar osmosis osmotic other others otherwise ottawa ought our ours ourselves out outcome outcomes outdoor outdoors outer outlet outlets outline outlined outlook output outputs outreach outside outsourcing outstanding oval oven over overall overcome overhead overnight overseas overview owen own owned owner owners ownership owns oxford oxide oxygen ozone pac pace pacific pack package packages packaging packard packed packet packets packing packs pad pads page pages paid pain painful paint paintball painted painting paintings pair pairs pakistan pal palace pale palestine palestinian palm palmer pam pamela pan panama panasonic panel panels panic pants pantyhose paper paperback paperbacks papers papua par para parade paradise paragraph paragraphs paraguay parallel parameter parameters parcel parent parental parenteral parenting parents paris parish park parker parking parks parliament parliamentary part partial partially participant participants participate participated participating participation particle particles particular particularly parties partition partly partner partners partnership partnerships parts party pas paso pass passage passed passenger passengers passes passing passion passive passport password passwords past pasta paste pastor pat patch patches patent patents path pathology paths patient patients patio patricia patrick patrol pattern patterns paul pavilion paxil pay payable payday paying payment payments paypal payroll pays pci pcs pct pda pdas pdf pdt peace peaceful peak pearl peas pediatric pee peeing peer peers pen penalties penalty pencil pendant pending penetration penguin peninsula penn pennsylvania penny pens pension pensions pentium people peoples pepper per perceived percent percentage perception perfect perfectly perform performance performances performed performer performing performs perfume perhaps period periodic periodically periods peripheral peripherals perl permalink permanent permission permissions permit permits permitted perry persian persistent person personal personality personalized personally personals personnel persons perspective perspectives perth peru pest pet pete peter petersburg peterson petite petition petroleum pets pgp phantom pharma pharmaceutic pharmaceutical pharmaceuticals pharmaceutics pharmacies pharmacist pharmacokinetics pharmacology pharmacopoeia pharmacy phase phases phd phenomenon phentermine phi phil philadelphia philip philippines philips phillips philosophy phoenix phone phones photo photograph photographer photographers photographic photographs photography photos photoshop php phpbb phrase phrases phys physical physically physician physicians physics physiology piano pic pichunter pick picked picking picks pickup picnic pics picture pictures pie piece pieces pierce pierre pig pike pill pillow pills pilot pin pine ping pink pins pioneer pipe pipeline pipes pipette pirates pit pitch pittsburgh pix pixel pixels pizza place placed placement places placing plain plains plaintiff plan plane planes planet planets planned planner planners planning plans plant plants plasma plastic plastics plate plates platform platforms platinum play playback played player players playing playlist plays playstation plaza plc pleasant please pleased pleasure pledge plenty plot plots plug plugin plugins plumbing plus plymouth pmc pmid pocket pockets pod podcast podcasts poem poems poet poetry point pointed pointer pointing points poison pokemon poker poland polar pole police policies policy polish polished political politicians politics poll polls pollution polo poly polyester polymer polyphonic pond pontiac pool pools poor pop pope popular popularity population populations por porcelain pork porsche port portable portal porter portfolio portion portions portland portrait portraits ports portsmouth portugal portuguese pos pose posing position positioning positions positive possess possession possibilities possibility possible possibly post postage postal postcard postcards posted poster posters posting postings postposted posts pot potato potatoes potential potentially potter pottery poultry pound pounds pour poverty powder powell power powered powerful powerpoint powers powerseller ppc ppm practical practice practices practitioner practitioners prague prairie praise pray prayer prayers pre preceding precious precipitate precipitation precise precisely precision predict predicted prediction predictions prefer preference preferences preferred prefers prefix pregnancy pregnant preliminary premier premiere premises premium prep prepaid preparation preparations prepare prepared preparing prerequisite prescribed prescription presence present presentation presentations presented presenting presently presents preservation preservative preserve president presidential press pressed pressing pressure preston pretty prev prevent preventing prevention preview previews previous previously price priced prices pricing pride priest primarily primary prime prince princess princeton principal principle principles print printable printed printer printers printing prints prior priorities priority prison prisoner prisoners privacy private privilege privileges prix prize prizes pro probability probably probe problem problems proc procedure procedures proceed proceeding proceedings proceeds process processed processes processing processor processors procurement produce produced producer producers produces producing product production productions productive productivity products profession professional professionals professor profile profiles profit profits program programme programmer programmers programmes programming programs progress progressive prohibited project projected projection projector projectors projects prominent promise promised promises promising promo promote promoted promotes promoting promotion promotional promotions prompt promptly proof propecia proper properly properties property prophet proportion proposal proposals propose proposed proposition proprietary propylene pros prospect prospective prospects prostate prostores prot protect protected protecting protection protective protein proteins protest protocol protocols prototype proud proudly prove proved proven provide provided providence provider providers provides providing province provinces provincial provision provisions proxy prozac psi psp pst psychiatry psychological psychology pts pty pub public publication publications publicity publicly publish published publisher publishers publishing pubmed pubs puerto pull pulled pulling pulse pump pumps punch punishment punk pupils puppy purchase purchased purchases purchasing pure purple purpose purposes purse pursuant pursue pursuit push pushed pushing put puts putting puzzle puzzles pvc python qatar qld qty quad qualification qualifications qualified qualify qualifying qualities quality quantitative quantities quantity quantum quarter quarterly quarters que quebec queen queens queensland queries query quest question questionnaire questions queue qui quick quickly quiet quilt quit quite quiz quizzes quotations quote quoted quotes rabbit race races rachel racial racing rack racks radar radiation radical radio radios radius rage raid rail railroad railway rain rainbow raise raised raises raising raleigh rally ralph ram ran ranch rand random randy range ranger rangers ranges ranging rank ranked ranking rankings ranks rap rapid rapidly rapids rare rarely rat rate rated rates rather rating ratings ratio rational ratios rats raw ray raymond rays rca reach reached reaches reaching reaction reactions read reader readers readily reading readings reads ready real realistic reality realize realized really realm realtor realtors realty rear reason reasonable reasonably reasoning reasons rebate rebates rebecca rebel rebound rec recall receipt receive received receiver receivers receives receiving recent recently reception receptor receptors recipe recipes recipient recipients recognition recognize recognized recommend recommendation recommendations recommended recommends reconstruction record recorded recorder recorders recording recordings records recover recovered recovery recreation recreational recruiting recruitment rectal recycling red redeem redhead reduce reduced reduces reducing reduction reductions reed reef reel ref refer reference referenced references referral referrals referred referring refers refinance refine refined reflect reflected reflection reflections reflects reform reforms refresh refrigerator refugees refund refurbished refuse refused reg regard regarded regarding regardless regards reggae regime region regional regions register registered registrar registration registry regression regular regularly regulated regulation regulations regulatory rehab rehabilitation reid reject rejected relate related relates relating relation relations relationship relationships relative relatively relatives relax relaxation relay release released releases relevance relevant reliability reliable reliance relief religion religions religious reload relocation rely relying remain remainder remained remaining remains remark remarkable remarks remedies remedy remember remembered remind reminder remix remote removable removal remove removed removing renaissance render rendered rendering renew renewable renewal reno rent rental rentals rep repair repairs repeat repeated replace replaced replacement replacing replica replication replied replies reply report reported reporter reporters reporting reports repository represent representation representations representative representatives represented representing represents reprint reprints reproduce reproduced reproduction reproductive republic republican republicans reputation request requested requesting requests require required requirement requirements requires requiring res rescue research researcher researchers reseller reservation reservations reserve reserved reserves reservoir reset residence resident residential residents resist resistance resistant resolution resolutions resolve resolved resort resorts resource resources respect respected respective respectively respiratory respond responded respondent respondents responding response responses responsibilities responsibility responsible rest restaurant restaurants restoration restore restored restrict restricted restriction restrictions restructuring result resulted resulting results resume resumes retail retailer retailers retain retained retention retired retirement retreat retrieval retrieve retrieved retro return returned returning returns reunion reuters rev reveal revealed reveals revelation revenge revenue revenues reverse review reviewed reviewer reviewing reviews revised revision revisions revolution revolutionary reward rewards reynolds rfc rheology rhode rhythm ribbon rica rice rich richard richards richardson richmond rick ricky rico rid ride rider riders rides ridge riding right rights rim ring rings ringtone ringtones rio rip ripe rise rising risk risks river rivers riverside rna road roads rob robbie robert roberts robertson robin robinson robot robots robust rochester rock rocket rocks rocky rod roger rogers roland role roles roll rolled roller rolling rolls rom roman romance romania romantic rome ron ronald roof room roommate roommates rooms root roots rope rosa rose roses ross roster rotary rotation rouge rough roughly roulette round rounds route router routers routes routine routines routing rover row rows roy royal royalty rpg rpm rrp rss rubber ruby rug rugby rugs rule ruled rules ruling run runner running runs runtime rural rush russell russia russian ruth rwanda ryan sacramento sacred sacrifice sad saddam safari safe safely safer safety sage sagem said sail sailing saint saints sake salad salaries salary sale salem sales sally salmon salon salt salts salvador salvation sam samba same samoa sample samples sampling samsung samuel san sand sandra sandwich sandy sans santa sanyo sao sap sapphire sara sarah sas saskatchewan sat satellite satin satisfaction satisfactory satisfied satisfy saturated saturday saturn sauce saudi savage savannah save saved saver saves saving savings saw say saying says sbjct scale scales scan scanned scanner scanners scanning scared scary scenario scenarios scene scenes scenic schedule scheduled schedules scheduling schema scheme schemes scholar scholars scholarship scholarships school schools sci science sciences scientific scientist scientists scoop scope score scored scores scoring scotia scotland scott scottish scout scratch screen screening screens screensaver screensavers screenshot screenshots screw script scripting scripts scroll scsi scuba sculpture sea seafood seal sealed sean search searched searches searching seas season seasonal seasons seat seating seats seattle sec second secondary seconds secret secretariat secretary secrets section sections sector sectors secure secured securely securities security sedimentation see seed seeds seeing seek seeker seekers seeking seeks seem seemed seems seen sees sega segment segments select selected selecting selection selections selective self sell seller sellers selling sells semester semi semiconductor seminar seminars sen senate senator senators send sender sending sends senegal senior seniors sense sensitive sensitivity sensor sensors sent sentence sentences seo sep separate separated separately separation sept september seq sequence sequences ser serbia serial series serious seriously serum serve served server servers serves service services serving session sessions set sets setting settings settle settled settlement setup seven seventh several severe sewing sexual sexuality sexually shade shades shadow shadows shaft shake shakespeare shakira shall shame shanghai shannon shape shaped shapes share shared shareholders shares shareware sharing shark sharon sharp shaved shaw she shed sheep sheer sheet sheets sheffield shelf shell shelter shepherd sheriff sherman shield shift shine ship shipment shipments shipped shipping ships shirt shirts shock shoe shoes shoot shooting shop shopper shoppers shopping shops shopzilla shore short shortcuts shorter shortly shorts shot shots should shoulder show showcase showed shower showers showing shown shows showtimes shut shuttle sic sick side sides sie siemens sierra sig sight sigma sign signal signals signature signatures signed significance significant significantly signing signs signup silence silent silicon silk silly silver sim similar similarly simon simple simplified simply simpson simpsons sims simulation simulations simultaneously sin since sing singapore singer singh singing single singles sink sip sir sister sisters sit site sitemap sites sitting situated situation situations six sixth size sized sizes skating ski skiing skill skilled skills skin skins skip skirt skirts sku sky skype slave sleep sleeping sleeps sleeve slide slides slideshow slight slightly slim slip slope slot slots slovak slovakia slovenia slow slowly small smaller smallest smart smell smile smilies smith smithsonian smoke smoking smooth sms smtp snake snap snapshot snow snowboard soa soap soc soccer social societies society sociology socket socks sodium sofa soft softball software soil sol solar solaris sold soldier soldiers sole solely solid solo solomon solubility soluble solute solutes solution solutions solvate solvation solve solved solvent solvents solving soma somalia some somebody somehow someone somerset something sometimes somewhat somewhere son song songs sonic sons sony soon soonest sophisticated sorry sort sorted sorts sought soul souls sound sounds soundtrack soup source sources south southampton southeast southern southwest soviet sox spa space spaces spain spam span spanish spank spanking sparc spare spas spatial speak speaker speakers speaking speaks spears spec special specialist specialists specialized specializing specially specials specialties specialty species specific specifically specification specifications specifics specified specifies specify specs spectacular spectrum speech speeches speed speeds spell spelling spencer spend spending spent sperm sphere spice spider spies spin spine spirit spirits spiritual spirituality split spoke spoken spokesman sponsor sponsored sponsors sponsorship sport sporting sports spot spotlight spots spouse spray spread spreading spring springer springfield springs sprint spy spyware sql squad square src sri ssl stability stable stack stadium staff staffing stage stages stainless stake stakeholders stamp stamps stan stand standard standards standing standings stands stanford stanley star starring stars starsmerchant start started starter starting starts startup stat state stated statement statements states statewide static stating station stationery stations statistical statistics stats status statute statutes statutory stay stayed staying stays std ste steady steal steam steel steering stem step stephanie stephen steps stereo sterling steve steven stevens stewart stick sticker stickers sticks sticky still stock stockholm stockings stocks stoichiometry stolen stomach stone stones stood stop stopped stopping stops storage store stored stores stories storm story str straight strain strand strange stranger strap strategic strategies strategy stream streaming streams street streets strength strengthen strengthening strengths stress stretch strict strictly strike strikes striking string strings strip stripes strips stroke strong stronger strongly struck struct structural structure structured structures struggle stuart stuck stud student students studied studies studio studios study studying stuff stuffed stunning stupid style styles stylish stylus sub subaru subcommittee subdivision subject subjective subjects sublime sublimedirectory submission submissions submit submitted submitting subscribe subscriber subscribers subscription subscriptions subsection subsequent subsequently subsidiaries subsidiary substance substances substantial substantially substitute subtle suburban succeed success successful successfully such sucking sudan sudden suddenly sue suffer suffered suffering sufficient sufficiently sugar suggest suggested suggesting suggestion suggestions suggests suicide suit suitable suite suited suites suits sullivan sum summaries summary summer summit sun sunday sunglasses sunny sunrise sunset sunshine super superb superintendent superior supernatant supersaturated supervision supervisor supervisors supplement supplemental supplements supplied supplier suppliers supplies supply support supported supporters supporting supports suppose supposed suppository supreme sur sure surely surf surface surfaces surfactant surfing surge surgeon surgeons surgery surgical surname surplus surprise surprised surprising surrey surround surrounded surrounding surveillance survey surveys survival survive survivor survivors susan suse suspect suspected suspended suspension suspensions sussex sustainability sustainable sustained suzuki swap swaziland sweden swedish sweet sweetener sweetening swift swim swimming swing swingers swiss switch switched switches switching switzerland sword sydney symantec symbol symbols sympathy symphony symposium symptoms sync syndicate syndication syndrome synopsis syntax synthesis synthetic syracuse syria syrup syrups sys system systematic systems tab table tables tablet tablets tabs tackle tactics tag tagged tags tahoe tail taiwan take taken takes taking tale talent talented tales talk talked talking talks tall tamil tampa tan tank tanks tanzania tap tape tapes tar target targeted targets tariff task tasks taste tattoo taught tax taxation taxes taxi taylor tba tcp tea teach teacher teachers teaches teaching team teams tear tears tech technical technician technique techniques techno technological technologies technology techrepublic ted teddy tee teen teenage teens teeth tel telecharger telecom telecommunications telephone telephony telescope television televisions tell telling tells temp temperature temperatures template templates temple temporal temporarily temporary ten tenant tend tender tennessee tennis tension tent term terminal terminals termination terminology terms terrace terrain terrible territories territory terror terrorism terrorist terrorists terry test testament tested testimonials testimony testing tests tex texas text textbook textbooks textile textiles texts texture tft tgp thai thailand than thank thanks thanksgiving that thats the theater theaters theatre thee theft thehun their them theme themes themselves then theology theorem theoretical theories theory therapeutic therapist therapy there thereafter thereby therefore thereof thermal thesaurus these thesis theta they thick thickness thin thing things think thinking thinkpad thinks third thirty this thixotropy thomas thompson thomson thong thongs thorough thoroughly those thou though thought thoughts thousand thousands thread threaded threads threat threatened threatening threats three threshold thriller throat through throughout throw throwing thrown throws thru thu thumb thumbnail thumbnails thumbs thumbzilla thunder thursday thus thy ticket tickets tide tie tied tier ties tiffany tiger tigers tight til tile tiles till tim timber time timeline timely timer times timing timothy tin tincture tiny tion tions tip tips tire tired tires tissue titanium titans title titled titles titration titten tmp tobacco tobago today todd toddler toe together toilet token tokyo told tolerance toll tom tomato tomatoes tommy tomorrow ton tone toner tones tongue tonight tons tony too took tool toolbar toolbox toolkit tools tooth top topic topical topics tops toronto torture toshiba total totally totals touch touched tough tour touring tourism tourist tournament tournaments tours toward towards tower towers town towns township toxic toy toyota toys trace track trackback trackbacks tracked tracker tracking tracks tract tractor tracy trade trademark trademarks trader trades trading tradition traditional traditions traffic tragedy trail trailer trailers trails train trained trainer trainers training trains tramadol trance trans transaction transactions transcript transcription transcripts transexual transexuales transfer transferred transfers transform transformation transit transition translate translated translation translations translator transmission transmit transmitted transparency transparent transport transportation transsexual trap trash trauma travel traveler travelers traveling traveller travelling travels travesti travis tray treasure treasurer treasures treasury treat treated treating treatment treatments treaty tree trees trek trembl tremendous trend trends treo tri trial trials triangle tribal tribe tribes tribunal tribune tribute trick tricks tried tries trigger trim trinidad trinity trio trip tripadvisor triple trips triumph trivia troops tropical trouble troubleshooting trout troy truck trucks true truly trunk trust trusted trustee trustees trusts truth try trying tsunami tub tube tubes tucson tue tuesday tuition tulsa tumor tune tuner tunes tuning tunisia tunnel turbo turkey turkish turn turned turner turning turns turtle tutorial tutorials tvs twelve twenty twice twiki twin twins twist twisted two tyler type types typical typically typing uganda ugly ukraine ultimate ultimately ultra ultram una unable unauthorized unavailable uncertainty uncle und undefined under undergraduate underground underlying understand understanding understood undertake undertaken underwear undo une unemployment unexpected unfortunately uni unified uniform union unions uniprotkb unique unit united units unity univ universal universe universities university unix unknown unless unlike unlikely unlimited unlock unnecessary unsaturated unsigned unsubscribe until untitled unto unusual unwrap upc upcoming update updated updates updating upgrade upgrades upgrading upload uploaded upon upper ups upset urban urge urgent uri url urls uruguay urw usa usage usb usc usd usda use used useful user username users uses usgs using usps usr usual usually utah utc utilities utility utilization utilize utils uzbekistan vacancies vacation vacations vaccine vacuum val valentine valid validation validity valium valley valuable valuation value valued values valve valves vampire van vancouver vanilla var variable variables variance variation variations varied varies varieties variety various vary varying vast vat vatican vault vbulletin vcr vector vegas vegetable vegetables vegetarian vegetation vehicle vehicles vehicular velocity velvet vendor vendors venezuela venice venture ventures venue venues ver verbal verde verification verified verify verizon vermont vernon verse version versions versus vertex vertical very verzeichnis vessel vessels veteran veterans veterinary vhs via vic vice victim victims victor victoria victorian victory vid video videos vids vienna vietnam vietnamese view viewed viewer viewers viewing viewpicture views vii viii viking villa village villages villas vincent vintage vinyl violation violations violence violent violin vip viral virgin virginia virtual virtually virtue virus viruses visa viscosity visibility visible vision visit visited visiting visitor visitors visits vista visual vital vitamin vitamins vocabulary vocal vocals vocational voice voices void voip vol volkswagen volleyball volt voltage volume volumes volumetric voluntary volunteer volunteers volvo von vote voted voters votes voting voyeurweb voyuer vpn vsnet vulnerability vulnerable wage wages wagner wagon wait waiting waiver wake wal wales walk walked walker walking walks wall wallace wallet wallpaper wallpapers walls walnut walt walter wan wanna want wanted wanting wants war warcraft ward ware warehouse warm warming warned warner warning warnings warrant warranties warranty warren warrior warriors wars was wash washer washing washington waste watch watched watches watching water waterproof waters watershed watson watt watts wav wave waves wax way wayne ways weak wealth weapon weapons wear wearing weather web webcam webcams webcast weblog weblogs webmaster webmasters webpage webshots website websites webster wed wedding weddings wednesday weed week weekend weekends weekly weeks weight weighted weights weird welcome welding welfare well wellington wellness wells welsh wendy went were wesley west western westminster wet whale what whatever whats wheat wheel wheels when whenever where whereas wherever whether which while whilst white who whole wholesale whom whose why wichita wicked wide widely wider widescreen widespread width wife wifi wiki wikipedia wild wilderness wildlife wiley will william williams willing willow wilson win wind window windows winds windsor wine wines wing wings winner winners winning wins winston winter wire wired wireless wires wiring wisconsin wisdom wise wish wishes wishing wishlist wit witch with withdrawal within without witness witnesses wives wizard wma wolf woman women womens won wonder wonderful wondering wood wooden woods wool worcester word wordpress words work worked worker workers workflow workforce working workout workplace works workshop workshops workstation world worldcat worlds worldwide worm worn worried worry worse worship worst worth worthy would wound wow wrap wrapped wrapping wrestling wright wrist write writer writers writes writing writings written wrong wrote wto www wyoming xanax xbox xerox xhtml xml yacht yahoo yale yamaha yang yard yards yarn yea yeah year yearly years yeast yellow yemen yen yes yesterday yet yield yields yoga york yorkshire you young younger your yours yourself youth yrs yugoslavia yukon zambia zdnet zealand zen zero zimbabwe zinc zip zoloft zone zones zoning zoo zoom zope zshops zum zus";
var PRESENTATION = /[\uFE70-\uFEFF]/;
var ARABIC = /[\u0600-\u06FF\uFE70-\uFEFF]/;
var SINGLE = /^[\p{L}\p{M}\p{N}]$/u;
var SHORT = /* @__PURE__ */ new Set([
	"a",
	"i",
	"an",
	"or",
	"of",
	"in",
	"on",
	"to",
	"is",
	"it",
	"be",
	"as",
	"at",
	"by",
	"we",
	"if",
	"so",
	"do",
	"no",
	"up",
	"us",
	"my",
	"me",
	"he",
	"am",
	"oh",
	"ok",
	"vs"
]);
var DICT = new Set(EN_WORDS.split(" "));
function readGlyphs(items) {
	const glyphs = [];
	for (const item of items) {
		if (!item || typeof item !== "object" || !("str" in item)) continue;
		const str = item.str;
		if (typeof str !== "string" || !str) continue;
		const transform = item.transform;
		const row = Array.isArray(transform) ? transform : [];
		const x = Number(row[4]) || 0;
		const y = Number(row[5]) || 0;
		const w = Number(item.width) || 0;
		const h = Math.abs(Number(item.height) || Number(row[3]) || 0);
		glyphs.push({
			str: str.replace(/\u00a0/g, " "),
			x,
			y,
			w,
			h
		});
	}
	return glyphs;
}
function clusterLines(glyphs) {
	const ordered = [...glyphs].sort((a, b) => b.y - a.y || a.x - b.x);
	const lines = [];
	for (const glyph of ordered) {
		const line = lines[lines.length - 1];
		const ref = line?.[0];
		const tol = Math.max(3, (ref?.h || glyph.h || 12) * .45);
		if (line && ref && Math.abs(ref.y - glyph.y) <= tol) line.push(glyph);
		else lines.push([glyph]);
	}
	return lines;
}
function collapseSpaced(line) {
	const parts = line.split(" ");
	const meaningful = parts.filter(Boolean);
	const singles = meaningful.filter((part) => SINGLE.test(part));
	if (singles.length < 3 || singles.length < meaningful.length * .45) return meaningful.join(" ");
	const words = [];
	let buf = "";
	const flush = () => {
		if (!buf) return;
		words.push(buf);
		buf = "";
	};
	for (const part of parts) {
		if (!part) {
			flush();
			continue;
		}
		if (SINGLE.test(part)) buf += part;
		else {
			flush();
			words.push(part);
		}
	}
	flush();
	return words.join(" ");
}
function logicalWord(word) {
	if (!ARABIC.test(word)) return word.normalize("NFKC");
	if (!PRESENTATION.test(word)) return word.normalize("NFKC");
	return [...word].reverse().join("").normalize("NFKC");
}
function isWord(word) {
	if (word.length <= 2) return SHORT.has(word);
	if (DICT.has(word)) return true;
	if (word.length >= 6 && word.endsWith("s") && DICT.has(word.slice(0, -1))) return true;
	if (word.length >= 7 && word.endsWith("es") && DICT.has(word.slice(0, -2))) return true;
	if (word.length >= 7 && word.endsWith("ing") && (DICT.has(word.slice(0, -3)) || DICT.has(`${word.slice(0, -3)}e`))) return true;
	if (word.length >= 6 && word.endsWith("ed") && (DICT.has(word.slice(0, -2)) || DICT.has(word.slice(0, -1)))) return true;
	if (word.length >= 6 && word.endsWith("d") && DICT.has(word.slice(0, -1))) return true;
	return false;
}
function segmentLetters(text) {
	const n = text.length;
	if (!n) return [];
	const best = Array.from({ length: n + 1 }, () => null);
	best[n] = {
		score: 0,
		cut: n
	};
	for (let index = n - 1; index >= 0; index -= 1) {
		let winner = null;
		const limit = Math.min(n, index + 28);
		for (let end = index + 1; end <= limit; end += 1) {
			const slice = text.slice(index, end);
			if (!isWord(slice)) continue;
			const rest = best[end];
			if (!rest) continue;
			const score = (slice.length <= 2 ? 4 : slice.length * slice.length) + rest.score;
			if (!winner || score > winner.score) winner = {
				score,
				cut: end
			};
		}
		best[index] = winner;
	}
	if (!best[0]) return null;
	const words = [];
	let cursor = 0;
	while (cursor < n) {
		const next = best[cursor];
		if (!next || next.cut <= cursor) return null;
		words.push(text.slice(cursor, next.cut));
		cursor = next.cut;
	}
	return words;
}
function tokenCores(line) {
	return line.split(/\s+/).flatMap((token) => token.match(/[A-Za-z]+/g) ?? []);
}
function needsLatinRepair(line) {
	const tokens = tokenCores(line);
	if (tokens.length < 2) {
		if (tokens.length !== 1 || tokens[0].length < 12) return false;
		const seg = segmentLetters(tokens[0].toLowerCase());
		return !!seg && seg.length >= 2;
	}
	const bad = tokens.filter((token) => !isWord(token.toLowerCase()));
	if (bad.length >= 2 && bad.length / tokens.length >= .3) return true;
	const avg = tokens.reduce((sum, token) => sum + token.length, 0) / tokens.length;
	return tokens.length >= 3 && bad.length >= 1 && avg <= 3.3;
}
function repairArabicLine(line) {
	const collapsed = collapseSpaced(line.trim());
	if (!collapsed) return "";
	const words = collapsed.split(/\s+/).filter(Boolean).map(logicalWord);
	const arabic = words.filter((word) => ARABIC.test(word)).length;
	if (PRESENTATION.test(line) && arabic >= words.length / 2) words.reverse();
	return words.join(" ");
}
function isFragmented(text) {
	const tokens = text.split(/\s+/).filter(Boolean);
	if (tokens.length < 6) return false;
	const singles = tokens.filter((token) => [...token].length <= 1);
	return singles.length >= 6 && singles.length / tokens.length >= .4;
}
function selectionLooksBroken(input) {
	const trimmed = input.replace(/\u00a0/g, " ").trim();
	if (!trimmed) return false;
	if (isFragmented(trimmed)) return true;
	return trimmed.split(/\n/).some((line) => {
		const bit = line.replace(/\s+/g, " ").trim();
		if (!bit) return false;
		if ((bit.match(/[\u0600-\u06FF]/g) ?? []).length > (bit.match(/[A-Za-z]/g) ?? []).length) {
			const tokens = bit.split(/\s+/).filter(Boolean);
			const singles = tokens.filter((token) => [...token].length <= 1);
			return tokens.length >= 4 && singles.length / tokens.length >= .45;
		}
		if (needsLatinRepair(bit)) return true;
		return bit.split(/\s+/).some((token) => {
			const letters = token.replace(/[^A-Za-z]/g, "");
			return letters.length >= 20 && !isWord(letters.toLowerCase());
		});
	});
}
function sourceIsSpaced(items) {
	const glyphs = readGlyphs(items).filter((glyph) => glyph.str.trim());
	if (glyphs.length < 8) return false;
	return glyphs.filter((glyph) => [...glyph.str.trim()].length <= 1).length / glyphs.length >= .55;
}
function looksChopped(text, spaced) {
	if (!text) return spaced;
	if (isFragmented(text)) return true;
	const glued = text.match(/[\p{L}][.:،؛][\p{L}]/gu);
	if (glued && glued.length >= 2) return true;
	const tokens = text.split(/\s+/).filter(Boolean);
	const lone = tokens.filter((token) => /^[\p{L}]$/u.test(token));
	if (spaced && lone.length >= 3) return true;
	if (spaced && tokens.some((token) => [...token].length > 36)) return true;
	return false;
}
function lineRaw(glyphs) {
	const sorted = [...glyphs].sort((a, b) => a.x - b.x);
	let out = "";
	for (let index = 0; index < sorted.length; index += 1) {
		const glyph = sorted[index];
		const piece = glyph.str;
		if (!piece.trim()) {
			if (out && !out.endsWith(" ")) out += " ";
			continue;
		}
		const prev = sorted[index - 1];
		if (prev && out && !/\s$/.test(out)) {
			if (glyph.x - (prev.x + Math.max(prev.w, 0)) > Math.max(glyph.h, prev.h, 8) * .28) out += " ";
		}
		out += piece.trim();
	}
	return out.replace(/[ \t]{2,}/g, " ").trim();
}
function plainPdfText(items) {
	const parts = [];
	for (const item of items) {
		if (!item || typeof item !== "object" || !("str" in item)) continue;
		const str = item.str;
		if (typeof str !== "string" || !str) continue;
		parts.push(str);
	}
	return parts.join("").replace(/[ \t]{2,}/g, " ").trim();
}
function assemblePageText(items) {
	const glyphs = readGlyphs(items);
	if (!glyphs.length) return {
		text: "",
		fragmented: false,
		spaced: false
	};
	const spaced = sourceIsSpaced(items);
	const lines = clusterLines(glyphs).map(lineRaw).filter(Boolean);
	const text = lines.map((line) => {
		if ((line.match(/[\u0600-\u06FF]/g) ?? []).length > (line.match(/[A-Za-z]/g) ?? []).length) return repairArabicLine(line);
		return line.replace(/\s+/g, " ").trim();
	}).filter(Boolean).join("\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, 3500);
	const fragmented = selectionLooksBroken(lines.join("\n")) || looksChopped(text, spaced);
	return {
		text: fragmented ? "" : text,
		fragmented,
		spaced
	};
}
async function pdfjs() {
	const lib = await import("../_libs/pdfjs-dist.mjs").then((n) => n.n);
	lib.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
	return lib;
}
async function openPdf(data) {
	return (await pdfjs()).getDocument({
		data: data.slice(0),
		disableFontFace: true,
		useSystemFonts: false,
		cMapUrl: "/pdfjs/cmaps/",
		cMapPacked: true,
		standardFontDataUrl: "/pdfjs/standard_fonts/"
	}).promise;
}
async function renderPdfPageImage(doc, pageNumber) {
	if (typeof document === "undefined") return null;
	const pdfPage = await doc.getPage(pageNumber);
	const base = pdfPage.getViewport({ scale: 1 });
	const scale = Math.min(1.5, 1280 / Math.max(base.width, base.height));
	const viewport = pdfPage.getViewport({ scale });
	const canvas = document.createElement("canvas");
	canvas.width = Math.max(1, Math.ceil(viewport.width));
	canvas.height = Math.max(1, Math.ceil(viewport.height));
	const ctx = canvas.getContext("2d");
	if (!ctx) return null;
	ctx.fillStyle = "#ffffff";
	ctx.fillRect(0, 0, canvas.width, canvas.height);
	await pdfPage.render({
		canvasContext: ctx,
		canvas,
		viewport
	}).promise;
	let url = canvas.toDataURL("image/jpeg", .72);
	if (url.length > 9e5) url = canvas.toDataURL("image/jpeg", .5);
	if (!url.startsWith("data:image/jpeg") || url.length > 9e5) return null;
	return url;
}
async function readPdfForAsk(data) {
	const doc = await openPdf(data);
	const last = Math.min(doc.numPages, 8);
	const chunks = [];
	const images = [];
	for (let index = 1; index <= last; index += 1) {
		const reading = assemblePageText((await (await doc.getPage(index)).getTextContent()).items);
		if (reading.fragmented || !reading.text) {
			if (images.length < 4) {
				const image = await renderPdfPageImage(doc, index);
				if (image) images.push(image);
			}
		} else chunks.push(reading.text);
		if (chunks.join("\n").length > 7e3) break;
	}
	return {
		text: chunks.join("\n").slice(0, 7e3).trim(),
		images
	};
}
function inline(text) {
	return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) => {
		if (part.startsWith("**") && part.endsWith("**") && part.length > 4) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
			className: "font-semibold",
			children: part.slice(2, -2)
		}, index);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: part }, index);
	});
}
function RichText({ text, ruled = false }) {
	const lines = text.replace(/\r\n/g, "\n").split("\n");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: ruled ? "explain-copy" : "space-y-2 text-pretty",
		children: lines.map((line, index) => {
			const trimmed = line.trim();
			if (!trimmed || trimmed.startsWith("```")) return ruled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "\xA0" }, index) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-1" }, index);
			if (trimmed.startsWith("## ")) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: ruled ? "ink-sub" : "pt-1 text-base font-semibold text-balance",
				children: inline(trimmed.slice(3))
			}, index);
			if (trimmed.startsWith("# ")) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: ruled ? "ink-title" : "pt-1 text-lg font-semibold text-balance",
				children: inline(trimmed.slice(2))
			}, index);
			if (/^[-•]\s+/.test(trimmed)) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "ps-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "— " }), inline(trimmed.replace(/^[-•]\s+/, ""))]
			}, index);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: inline(trimmed) }, index);
		})
	});
}
function VoiceNote({ id }) {
	const [src, setSrc] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		let url = "";
		let alive = true;
		getBlob(id).then((blob) => {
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("audio", {
		controls: true,
		src,
		className: "mt-2 w-full"
	});
}
var LETTERS$1 = [
	"أ",
	"ب",
	"ج",
	"د"
];
function withIds(quiz) {
	if (!quiz) return null;
	return quiz.map((question) => ({
		...question,
		id: crypto.randomUUID()
	}));
}
function visibleUserText(message) {
	if (message.fileName) {
		const head = message.text.split("\n\nنص الملف")[0] ?? "";
		if (head.length > 180) return "";
		return head.trim();
	}
	return message.text;
}
var ACTIONS = [
	{
		id: "explain",
		label: "اشرح",
		empty: "اشرح المحتوى ده."
	},
	{
		id: "summary",
		label: "لخّص",
		empty: "لخص المحتوى ده في نقاط."
	},
	{
		id: "quiz",
		label: "اعمل أسئلة",
		empty: "اعمل أسئلة اختيار من متعدد."
	},
	{
		id: "cards",
		label: "اعمل بطاقات",
		empty: "اعمل بطاقات سؤال وجواب من المحتوى ده."
	},
	{
		id: "translate",
		label: "ترجم",
		empty: "ترجم النص الظاهر."
	}
];
function ChatPane({ seed, onSeedDone, pickToken = 0, focusId, listHidden = false }) {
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
	const [action, setAction] = (0, import_react.useState)("explain");
	const [draft, setDraft] = (0, import_react.useState)("");
	const [images, setImages] = (0, import_react.useState)([]);
	const [pdf, setPdf] = (0, import_react.useState)(null);
	const [zoom, setZoom] = (0, import_react.useState)(null);
	const [threadsOpen, setThreadsOpen] = (0, import_react.useState)(false);
	const [toolsOpen, setToolsOpen] = (0, import_react.useState)(false);
	const [listCollapsed, setListCollapsed] = (0, import_react.useState)(false);
	const [afterSheet, setAfterSheet] = (0, import_react.useState)(null);
	const plusRef = (0, import_react.useRef)(null);
	const [armed, setArmed] = (0, import_react.useState)(null);
	const [flash, setFlash] = (0, import_react.useState)("");
	const fileRef = (0, import_react.useRef)(null);
	const bottomRef = (0, import_react.useRef)(null);
	const seenSeed = (0, import_react.useRef)(null);
	const seenPick = (0, import_react.useRef)(0);
	const [recording, setRecording] = (0, import_react.useState)(false);
	const recorder = (0, import_react.useRef)(null);
	const chunks = (0, import_react.useRef)([]);
	const heard = (0, import_react.useRef)("");
	const speech = (0, import_react.useRef)(null);
	const conv = conversations.find((item) => item.id === activeId) ?? null;
	const busy = pending !== null;
	const showPending = pending?.chatId === conv?.id;
	(0, import_react.useEffect)(() => {
		bottomRef.current?.scrollIntoView({ block: "end" });
	}, [
		conv?.messages.length,
		showPending,
		conv?.id
	]);
	async function onFiles(list) {
		if (!list?.length) return;
		const next = [...images];
		let nextPdf = pdf;
		try {
			for (const file of [...list]) {
				if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
					const reading = await readPdfForAsk(await file.arrayBuffer());
					if (!reading.text && reading.images.length === 0) {
						setError("الـ PDF ده صور من غير نص واضح. ارفع صورة الصفحة.");
						continue;
					}
					for (const dataUrl of reading.images) {
						if (next.length >= 4) break;
						next.push({
							id: crypto.randomUUID(),
							dataUrl
						});
					}
					if (reading.text) nextPdf = {
						name: file.name,
						text: reading.text
					};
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
				next.push({
					id: crypto.randomUUID(),
					dataUrl: await compressImage(file)
				});
			}
			setImages(next.slice(0, 4));
			setPdf(nextPdf);
		} catch (err) {
			setError(err instanceof Error ? err.message : "تعذر قراءة الملف.");
		} finally {
			if (fileRef.current) fileRef.current.value = "";
		}
	}
	async function runTurn(chatId, history, imageUrls, mode) {
		setPending({
			chatId,
			mode
		});
		setError(null);
		try {
			const result = await askStudy({ data: {
				mode,
				messages: history.slice(-8),
				images: imageUrls
			} });
			if (!result.ok) {
				setError(result.error);
				return;
			}
			const quiz = mode === "quiz" || mode === "study" ? withIds(result.quiz) : null;
			const made = mode === "cards" ? result.cards ?? null : null;
			if (made?.length) addCards(made);
			const text = made?.length ? `${result.text}\n\nاتعملت ${made.length} بطاقة:\n${made.map((card, index) => `${index + 1}. ${card.front}\n${card.back}`).join("\n\n")}` : result.text;
			addAssistantMessage(chatId, text, quiz, {
				extracted: result.extracted,
				unclear: result.unclear
			});
		} catch (err) {
			setError(err instanceof Error ? err.message : "حصل خطأ. جرّب تاني.");
		} finally {
			setPending(null);
		}
	}
	async function sendText(text, options) {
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
		await runTurn(chatId, [...(conv?.messages ?? []).map((message) => ({
			role: message.role,
			text: message.text
		})), {
			role: "user",
			text: modelText || shown
		}], staged.map((image) => image.dataUrl), mode);
	}
	(0, import_react.useEffect)(() => {
		if (!seed || !ready || busy) return;
		if (seenSeed.current === seed.id) return;
		seenSeed.current = seed.id;
		onSeedDone();
		sendText(seed.text, {
			display: seed.display,
			images: seed.images,
			fileName: seed.display,
			mode: "study"
		});
	}, [
		seed,
		ready,
		busy
	]);
	(0, import_react.useEffect)(() => {
		if (!pickToken || seenPick.current === pickToken) return;
		seenPick.current = pickToken;
		fileRef.current?.click();
	}, [pickToken]);
	(0, import_react.useEffect)(() => {
		if (focusId) selectChat(focusId);
	}, [focusId, selectChat]);
	async function onTranslate(message) {
		if (!conv || message.translation) return;
		const from = (message.text.match(/[\u0600-\u06FF]/g) ?? []).length > 8 ? "ar" : "en";
		const to = from === "ar" ? "en" : "ar";
		setPending({
			chatId: conv.id,
			mode: "study"
		});
		try {
			const result = await translateText({ data: {
				text: message.text,
				from,
				to
			} });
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
	function gate(action) {
		setAfterSheet(() => action);
	}
	function onSave(messageId) {
		if (!conv) return;
		const chatId = conv.id;
		gate(() => {
			const id = saveMessageAsNote(chatId, messageId);
			setFlash(id ? "اتحفظ في النوتس" : "مفيش حاجة تتحفظ");
		});
	}
	function onCards(message) {
		if (!message.quiz?.length) return;
		addCards(message.quiz.map((question) => ({
			front: question.prompt,
			back: `${question.choices[question.answer] ?? ""}${question.why ? `\n${question.why}` : ""}`
		})));
		setFlash("الأسئلة بقت بطاقات");
	}
	async function finishVoice(blob, transcript) {
		const chatId = activeId;
		if (!chatId || !ready) return;
		const audioId = crypto.randomUUID();
		await putBlob(audioId, blob);
		const shown = transcript || "تسجيل صوتي";
		const model = transcript ? `اشرح التسجيل ده:\n${transcript}` : "الطالب بعت تسجيل صوتي والنص مش ظاهر. قوله يسجّل تاني بهدوء أو يكتب السؤال.";
		addUserMessage(chatId, shown, [], void 0, audioId);
		await runTurn(chatId, [...(conv?.messages ?? []).map((message) => ({
			role: message.role,
			text: message.text
		})), {
			role: "user",
			text: model
		}], [], "explain");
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
			const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : void 0);
			chunks.current = [];
			heard.current = "";
			rec.ondataavailable = (event) => {
				if (event.data.size) chunks.current.push(event.data);
			};
			rec.onstop = () => {
				stream.getTracks().forEach((track) => track.stop());
				finishVoice(new Blob(chunks.current, { type: rec.mimeType || "audio/webm" }), heard.current.trim());
			};
			const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;
			if (Recognition) {
				const hear = new Recognition();
				hear.lang = "ar-EG";
				hear.continuous = true;
				hear.interimResults = true;
				hear.onresult = (event) => {
					heard.current = Array.from(event.results).map((result) => result[0]?.transcript ?? "").join(" ");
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
		const source = [
			draft.trim(),
			openPage ? `صفحة ${openPage.page} من ${openPage.name}\n${openPage.text || "اقرأ الصفحة من الصورة. الحروف المتباعدة كلمة واحدة."}` : "",
			conv?.messages.at(-1)?.text ?? ""
		].filter(Boolean).join("\n\n").slice(0, 5e3);
		if (source.length < 8) {
			setError("اكتب الدرس أو افتح صفحة الأول.");
			return;
		}
		const courseId = openPage?.courseId;
		const course = courses.find((item) => item.id === courseId)?.name;
		addUserMessage(activeId, "اعمل رسمة من الدرس", [], void 0);
		setDraft("");
		setPending({
			chatId: activeId,
			mode: "explain"
		});
		try {
			const result = await askStudy({ data: {
				mode: "visual",
				messages: [{
					role: "user",
					text: source
				}],
				images: openPage?.image ? [openPage.image] : []
			} });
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
				createdAt: Date.now()
			});
			addAssistantMessage(activeId, `اتحفظت «${result.visual.title}» في رسومات${course ? ` جوه ${course}` : ""}.`, null);
		} catch {
			setError("الرسمة وقفت. جرّب تاني.");
		} finally {
			setPending(null);
		}
	}
	const canSend = ready && !busy && (draft.trim().length > 0 || images.length > 0 || !!pdf || !!openPage);
	function submit(mode = action) {
		const typed = draft.trim();
		const fallback = ACTIONS.find((item) => item.id === mode)?.empty ?? "شوف المحتوى ده.";
		const course = courses.find((item) => item.id === openPage?.courseId);
		const pageShot = openPage?.image && images.length === 0 && !pdf ? [{
			id: "open-page",
			dataUrl: openPage.image
		}] : void 0;
		const pageBody = openPage?.image && !openPage.text ? "اقرأ الصفحة من الصورة. الحروف المتباعدة كلمة واحدة. اشرح واسأل على الكلمة الصحيحة، ومتستخدمش حروف متفرقة." : openPage?.text || "مفيش نص واضح في الصفحة.";
		const pageBit = openPage && images.length === 0 && !pdf ? `\n\nالصفحة المفتوحة: صفحة ${openPage.page} من «${openPage.name}»${course ? ` في كورس ${course.name}` : ""}.\n${pageBody.slice(0, 6e3)}` : "";
		const model = [
			typed || (images.length || pdf || pageBit ? fallback : ""),
			pdf ? `\n\nنص الملف «${pdf.name}»:\n${pdf.text}` : "",
			pageBit
		].join("").trim();
		const display = typed || (pdf ? `ملف: ${pdf.name}` : pageBit ? `صفحة ${openPage?.page} من ${openPage?.name}` : fallback);
		setArmed(null);
		setAction(mode);
		sendText(model, {
			display,
			images: pageShot,
			fileName: pdf?.name || (pageBit ? openPage?.name : void 0),
			mode
		});
	}
	function runTool(id) {
		setToolsOpen(false);
		if (id === "voice") {
			toggleMic();
			return;
		}
		if (id === "visual") {
			makeVisual();
			return;
		}
		if (id === "file") {
			fileRef.current?.click();
			return;
		}
		const item = ACTIONS.find((entry) => entry.id === id);
		setAction(id);
		if (!(draft.trim().length > 0 || images.length > 0 || !!pdf || !!openPage) || !ready || busy) {
			setArmed(item?.label ?? null);
			return;
		}
		submit(id);
	}
	const hideList = listHidden || listCollapsed;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "quiet-desk flex h-full min-h-0 w-full min-w-0 flex-1",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
				className: hideList ? "hidden" : "hidden w-72 shrink-0 flex-col border-e border-border lg:flex",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThreadList, {
					ready,
					conversations,
					activeId,
					onNew: newChat,
					onSelect: selectChat,
					onDelete: deleteChat
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "flex min-h-0 w-full min-w-0 flex-1 flex-col",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "safe-top flex flex-col gap-2 border-b border-border px-4 py-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-base font-medium leading-snug",
							children: conv?.title ?? "محادثة جديدة"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-border",
									"aria-label": listCollapsed ? "افتح المحادثات" : "ضم المحادثات",
									"aria-pressed": listCollapsed,
									onClick: () => {
										setListCollapsed((value) => !value);
										setThreadsOpen(false);
									},
									children: listCollapsed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelRightOpen, {
										className: "size-4",
										"aria-hidden": "true"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelRightClose, {
										className: "size-4",
										"aria-hidden": "true"
									})
								}),
								hideList ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "h-11 shrink-0 rounded-md border border-border px-3 text-sm lg:hidden",
									onClick: () => setThreadsOpen(true),
									children: "المحادثات"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "inline-flex h-11 shrink-0 items-center gap-2 rounded-xl border border-border px-3 text-sm",
									onClick: newChat,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SquarePen, {
										className: "size-4",
										"aria-hidden": "true"
									}), "محادثة جديدة"]
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "quiet-desk min-h-0 w-full flex-1 overflow-y-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex w-full flex-col gap-6 px-4 py-6 md:px-8",
							children: [
								!conv || conv.messages.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "pt-8",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-muted",
											children: "شات"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
											className: "mt-2 text-4xl font-semibold",
											children: "ابعت الصفحة"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-3 max-w-lg text-pretty text-muted",
											children: ["صورة كتاب أو سبورة أو خط إيد أو سكرين شوت، أو PDF. هشرح، أستخرج النص لو واضح، وأعمل أسئلة بإجاباتها.", openPage ? ` الصفحة المفتوحة: ${openPage.name}، صفحة ${openPage.page}. اكتب «اشرح الصفحة» من غير ما ترفعها تاني.` : ""]
										})
									]
								}) : conv.messages.map((message) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
									className: "msg-in",
									children: message.role === "user" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "read-plain w-full rounded-md px-4 py-3",
										children: [
											message.images?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "mb-2 flex flex-wrap gap-2",
												children: message.images.map((image) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													className: "overflow-hidden rounded-xl",
													onClick: () => setZoom(image.dataUrl),
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
														src: image.dataUrl,
														alt: "مرفق",
														className: "max-h-48 max-w-full object-cover"
													})
												}, image.id))
											}) : null,
											message.fileName ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "mb-2 inline-flex items-center gap-2 rounded-xl bg-bg px-3 py-1 text-sm",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, {
													className: "size-4 text-sage",
													"aria-hidden": "true"
												}), message.fileName]
											}) : null,
											message.audioId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VoiceNote, { id: message.audioId }) : null,
											visibleUserText(message) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "whitespace-pre-wrap",
												children: visibleUserText(message)
											}) : null
										]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "explain-sheet rounded-sm px-4 " + (message.unclear ? "border border-danger" : ""),
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "explain-title",
													children: "كشكول"
												}),
												message.unclear ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-danger",
													children: "محتاج صورة أوضح."
												}) : null,
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RichText, {
													text: message.text,
													ruled: true
												})
											]
										}),
										message.extracted && !isFragmented(message.extracted) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-3 rounded-md border border-border p-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "ink-sub mb-1 text-xs",
												children: "النص المستخرج"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "ink-copy whitespace-pre-wrap text-sm",
												children: message.extracted
											})]
										}) : null,
										message.translation ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-3 whitespace-pre-wrap text-sm text-muted",
											children: message.translation
										}) : null,
										message.quiz?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuizList, {
											message,
											onPick: (questionId, choice) => {
												if (conv) pickAnswer(conv.id, message.id, questionId, choice);
											}
										}) : null,
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-3 flex flex-wrap gap-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													className: "inline-flex h-10 items-center gap-1 text-sm text-muted",
													onClick: () => void onTranslate(message),
													disabled: busy,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Languages, {
														className: "size-4",
														"aria-hidden": "true"
													}), "ترجمة عربي/إنجليزي"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													className: "inline-flex h-10 items-center gap-1 text-sm text-muted",
													onClick: () => onSave(message.id),
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookmarkPlus, {
														className: "size-4",
														"aria-hidden": "true"
													}), "احفظ كنوت"]
												}),
												message.quiz?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													className: "inline-flex h-10 items-center gap-1 text-sm text-muted",
													onClick: () => onCards(message),
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, {
														className: "size-4",
														"aria-hidden": "true"
													}), "حوّل الأسئلة لبطاقات"]
												}) : null
											]
										})
									] })
								}, message.id)),
								showPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "shimmer text-sm font-medium",
									children: "بيقرأ ويشرح…"
								}) : null,
								flash ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm",
									children: flash
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { ref: bottomRef })
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-3 pb-3",
						children: [error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mb-2 w-full px-1 text-sm text-danger",
							children: error
						}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "read-plain w-full rounded-md border border-border p-2",
							children: [
								images.length > 0 || pdf ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap gap-2 px-1 pt-1",
									children: [images.map((image) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: image.dataUrl,
											alt: "",
											className: "h-16 w-16 rounded-xl object-cover"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "absolute -top-1 -start-1 inline-flex h-7 w-7 items-center justify-center rounded-full bg-paper text-ink",
											"aria-label": "شيل الصورة",
											onClick: () => setImages((current) => current.filter((item) => item.id !== image.id)),
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3.5" })
										})]
									}, image.id)), pdf ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "inline-flex h-16 items-center gap-2 rounded-xl border border-border px-3 text-sm",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, {
												className: "size-4 text-sage",
												"aria-hidden": "true"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "max-w-40 truncate",
												children: pdf.name
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												"aria-label": "شيل الملف",
												onClick: () => setPdf(null),
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3.5" })
											})
										]
									}) : null]
								}) : null,
								armed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "px-2 pt-1 text-xs text-muted",
									children: ["الرسالة الجاية: ", armed]
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-end gap-2 pt-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											ref: plusRef,
											type: "button",
											className: "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md " + (recording ? "text-danger" : ""),
											"aria-label": recording ? "وقف التسجيل" : "أدوات",
											"aria-expanded": toolsOpen,
											disabled: !ready || busy,
											onClick: () => recording ? void toggleMic() : setToolsOpen((open) => !open),
											children: recording ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "size-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-5" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
											value: draft,
											rows: 1,
											placeholder: "اكتب سؤالك، أو أرفق صورة…",
											"aria-label": "رسالتك",
											disabled: !ready || busy,
											onChange: (event) => setDraft(event.target.value),
											onKeyDown: (event) => {
												if (event.key === "Enter" && !event.shiftKey) {
													event.preventDefault();
													if (canSend) submit();
												}
											},
											className: "max-h-36 min-h-11 flex-1 resize-none bg-transparent px-1 py-2 text-base outline-none placeholder:text-subtle"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-paper text-ink disabled:opacity-40",
											"aria-label": "ابعت",
											disabled: !canSend,
											onClick: () => submit(),
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, { className: "size-5" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											ref: fileRef,
											type: "file",
											accept: "image/*,application/pdf",
											multiple: true,
											className: "sr-only",
											onChange: (event) => void onFiles(event.target.files)
										})
									]
								})
							]
						})]
					})
				]
			}),
			threadsOpen && !hideList ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-30 bg-[var(--color-sheet)] lg:hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThreadList, {
					ready,
					conversations,
					activeId,
					onNew: () => {
						newChat();
						setThreadsOpen(false);
					},
					onSelect: (id) => {
						selectChat(id);
						setThreadsOpen(false);
					},
					onDelete: deleteChat,
					onClose: () => setThreadsOpen(false)
				})
			}) : null,
			zoom ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-40 flex items-center justify-center bg-fg/80 p-4",
				onClick: () => setZoom(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: zoom,
					alt: "الصورة مكبرة",
					className: "max-h-full max-w-full object-contain"
				})
			}) : null,
			toolsOpen && plusRef.current ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KashkoolMenu, {
				anchor: plusRef.current,
				label: "أدوات الشات",
				onClose: () => setToolsOpen(false),
				groups: [{
					title: "أدوات الشات",
					items: [
						{
							id: "explain",
							label: "اشرح",
							Icon: BookOpen,
							onSelect: () => runTool("explain")
						},
						{
							id: "summary",
							label: "لخّص",
							Icon: List,
							onSelect: () => runTool("summary")
						},
						{
							id: "quiz",
							label: "اعمل أسئلة",
							Icon: CircleHelp,
							onSelect: () => runTool("quiz")
						},
						{
							id: "cards",
							label: "اعمل بطاقات",
							Icon: Layers,
							onSelect: () => runTool("cards")
						},
						{
							id: "translate",
							label: "ترجم",
							Icon: Languages,
							onSelect: () => runTool("translate")
						},
						{
							id: "voice",
							label: "صوت",
							Icon: Mic,
							onSelect: () => runTool("voice")
						},
						{
							id: "visual",
							label: "رسمة",
							Icon: Shapes,
							onSelect: () => runTool("visual")
						},
						{
							id: "file",
							label: "أرفق صورة",
							Icon: ImagePlus,
							onSelect: () => runTool("file")
						}
					]
				}, {
					title: "الحفظ",
					items: [{
						id: "save-last",
						label: "احفظ آخر رسالة كنوت",
						Icon: BookmarkPlus,
						onSelect: () => {
							const last = [...conv?.messages ?? []].reverse().find((message) => message.role === "assistant") ?? conv?.messages.at(-1);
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
						}
					}, {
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
						}
					}]
				}]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetGate, {
				open: afterSheet !== null,
				confirmLabel: "احفظ",
				onClose: () => setAfterSheet(null),
				onConfirm: () => {
					const action = afterSheet;
					setAfterSheet(null);
					action?.();
				}
			})
		]
	});
}
function ThreadList({ ready, conversations, activeId, onNew, onSelect, onDelete, onClose }) {
	const sorted = [...conversations].sort((a, b) => b.updatedAt - a.updatedAt);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex h-full min-h-0 flex-col",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "safe-top flex items-center gap-2 border-b border-border px-3 py-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-semibold",
						children: "المحادثات"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex-1" }),
					onClose ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "h-11 px-2 text-sm",
						onClick: onClose,
						children: "إغلاق"
					}) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "min-h-0 flex-1 overflow-y-auto p-2",
				children: sorted.map((chat) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-1 flex items-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "flex min-h-11 min-w-0 flex-1 items-center rounded-xl px-3 text-start text-sm " + (chat.id === activeId ? "bg-sage-soft text-fg" : "text-muted hover:bg-bg-subtle"),
						onClick: () => onSelect(chat.id),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate",
							children: ready ? chat.title : "محادثة"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDelete, {
						label: "امسح المحادثة",
						onDelete: () => onDelete(chat.id)
					})]
				}, chat.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "h-11 w-full rounded-xl bg-paper text-sm font-medium text-ink",
					onClick: onNew,
					children: "محادثة جديدة"
				})
			})
		]
	});
}
function QuizList({ message, onPick }) {
	const questions = message.quiz ?? [];
	const picks = message.picks ?? {};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mt-4 flex flex-col gap-4",
		children: questions.map((question, index) => {
			const pick = picks[question.id];
			const revealed = pick !== void 0;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-border p-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-medium",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-muted tabular-nums",
							children: [index + 1, ". "]
						}), question.prompt]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 flex flex-col gap-2",
						children: question.choices.map((choice, choiceIndex) => {
							const isPick = pick === choiceIndex;
							const isAnswer = question.answer === choiceIndex;
							let tone = "border-border bg-bg text-fg";
							if (revealed && isAnswer) tone = "border-sage bg-sage-soft text-fg";
							else if (revealed && isPick) tone = "border-danger text-danger";
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "min-h-11 rounded-xl border px-3 py-2 text-start text-sm " + tone,
								onClick: () => onPick(question.id, choiceIndex),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-muted",
									children: [LETTERS$1[choiceIndex] ?? choiceIndex + 1, ". "]
								}), choice]
							}, `${question.id}-${choiceIndex}`);
						})
					}),
					revealed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-3 text-sm text-muted",
						children: [
							"الإجابة: ",
							question.choices[question.answer],
							question.why ? ` — ${question.why}` : ""
						]
					}) : null
				]
			}, question.id);
		})
	});
}
var KIND = {
	table: "جدول",
	chart: "رسم بياني",
	diagram: "رسم توضيحي",
	timeline: "محاور زمنية",
	tree: "تفرع شجري",
	illustration: "رسم توضيحي"
};
function DrawingView({ svg, title, onClose, onDelete }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-40 flex items-center justify-center bg-fg/40 p-4",
		onClick: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-h-[85vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-border bg-bg-elevated p-5",
			onClick: (event) => event.stopPropagation(),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bar-row mb-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "ink-sub min-w-0 flex-1 text-lg",
					children: title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDelete, {
						label: "امسح الرسمة",
						onDelete
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "h-11 rounded-xl px-3 text-sm",
						onClick: onClose,
						children: "اقفل"
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "drawing-slot",
				dangerouslySetInnerHTML: { __html: svg }
			})]
		})
	});
}
function DrawingsPane() {
	const drawings = useStudy((s) => s.drawings);
	const courses = useStudy((s) => s.courses);
	const deleteDrawing = useStudy((s) => s.deleteDrawing);
	const [openId, setOpenId] = (0, import_react.useState)(null);
	const open = drawings.find((item) => item.id === openId) ?? null;
	const groups = [...courses.map((course) => ({
		id: course.id,
		name: course.name,
		items: drawings.filter((item) => item.courseId === course.id)
	})), {
		id: "none",
		name: "من غير كورس",
		items: drawings.filter((item) => !item.courseId)
	}].filter((group) => group.items.length);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex min-h-0 min-w-0 flex-1 flex-col",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "safe-top border-b border-border px-6 py-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "flex items-center gap-2 text-sm text-muted",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shapes, {
						className: "size-4",
						"aria-hidden": "true"
					}), "رسومات"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-semibold",
					children: "الجداول والرسوم"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-h-0 flex-1 overflow-y-auto px-6 py-6",
				children: [groups.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "لسه مفيش رسومات. من الشات دوس «رسمة» على الدرس."
				}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-col gap-8",
					children: groups.map((group) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-medium",
						children: group.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3",
						children: group.items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-md border border-border bg-[var(--color-sheet)] p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "w-full text-start",
									onClick: () => setOpenId(item.id),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs text-muted",
										children: KIND[item.kind]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mt-1 block text-lg font-medium",
										children: item.title
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "drawing-slot",
									dangerouslySetInnerHTML: { __html: item.svg }
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "relative z-10 mt-3",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDelete, {
										label: "امسح",
										onDelete: () => deleteDrawing(item.id)
									})
								})
							]
						}, item.id))
					})] }, group.id))
				})]
			}),
			open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DrawingView, {
				svg: open.svg,
				title: open.title,
				onClose: () => setOpenId(null),
				onDelete: () => {
					deleteDrawing(open.id);
					setOpenId(null);
				}
			}) : null
		]
	});
}
var LETTERS = [
	"أ",
	"ب",
	"ج",
	"د"
];
function shuffle(items) {
	const next = [...items];
	for (let index = next.length - 1; index > 0; index -= 1) {
		const swap = Math.floor(Math.random() * (index + 1));
		const current = next[index];
		next[index] = next[swap];
		next[swap] = current;
	}
	return next;
}
function ExamPane() {
	const notes = useStudy((s) => s.notes);
	const cards = useStudy((s) => s.cards);
	const courses = useStudy((s) => s.courses);
	const [source, setSource] = (0, import_react.useState)("");
	const [courseId, setCourseId] = (0, import_react.useState)("");
	const [phase, setPhase] = (0, import_react.useState)("setup");
	const [questions, setQuestions] = (0, import_react.useState)([]);
	const [picks, setPicks] = (0, import_react.useState)({});
	const [error, setError] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const courseCards = cards.filter((card) => card.courseId === courseId);
	function begin(next) {
		setQuestions(next);
		setPicks({});
		setPhase("run");
	}
	function startFromCards() {
		if (courseCards.length < 2) {
			setError("الكورس محتاج بطاقتين على الأقل.");
			return;
		}
		setError("");
		begin(courseCards.slice(0, 12).map((card) => {
			const correct = card.back.trim() || "—";
			const distractors = shuffle(courseCards.filter((item) => item.id !== card.id).map((item) => item.back.trim()).filter(Boolean)).slice(0, 3);
			while (distractors.length < 3) distractors.push("مش من المنهج");
			const choices = shuffle([correct, ...distractors]).slice(0, 4);
			return {
				id: crypto.randomUUID(),
				prompt: card.front,
				choices,
				answer: Math.max(0, choices.indexOf(correct)),
				why: ""
			};
		}));
	}
	async function start() {
		const text = source.trim();
		if (text.length < 8) {
			setError("اكتب موضوع الامتحان أو الصق من نوت.");
			return;
		}
		setBusy(true);
		setError("");
		try {
			const result = await askStudy({ data: {
				mode: "exam",
				messages: [{
					role: "user",
					text: `اعمل امتحان من المحتوى ده:\n${text.slice(0, 7e3)}`
				}],
				images: []
			} });
			if (!result.ok) {
				setError(result.error);
				return;
			}
			if (!result.quiz?.length) {
				setError("متعذر تكوين أسئلة من النص ده. زوّد التفاصيل.");
				return;
			}
			setQuestions(result.quiz.map((question) => ({
				...question,
				id: crypto.randomUUID()
			})));
			setPicks({});
			setPhase("run");
		} catch (err) {
			setError(err instanceof Error ? err.message : "الامتحان وقف.");
		} finally {
			setBusy(false);
		}
	}
	const answered = questions.filter((question) => picks[question.id] !== void 0).length;
	const correct = questions.filter((question) => picks[question.id] === question.answer).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex min-h-0 min-w-0 flex-1 flex-col",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "safe-top border-b border-border px-4 py-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "امتحان"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-semibold",
					children: phase === "done" ? "النتيجة" : "أسئلة بس"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: phase === "run" ? "من غير شرح لحد ما تسلّم." : phase === "done" ? `${correct} من ${questions.length}` : "من نص، أو من بطاقات كورس."
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "read-plain min-h-0 flex-1 overflow-y-auto px-4 py-5",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid w-full gap-4 xl:grid-cols-2",
				children: [
					phase === "setup" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							value: source,
							onChange: (event) => setSource(event.target.value),
							placeholder: "موضوع الامتحان، أو الصق فقرة من المحاضرة",
							"aria-label": "مصدر الامتحان",
							className: "min-h-48 w-full rounded-3xl border border-border bg-bg-elevated p-4 outline-none"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "h-11 rounded-xl bg-paper px-4 text-sm font-medium text-ink disabled:opacity-40",
								disabled: busy,
								onClick: () => void start(),
								children: busy ? "بيجهّز الامتحان…" : "ابدأ الامتحان"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "h-11 rounded-xl border border-border px-4 text-sm disabled:opacity-40",
								disabled: notes.length === 0,
								onClick: () => setSource(notes.map((note) => `${note.title}\n${note.body}`).join("\n\n").slice(0, 7e3)),
								children: "من نوتاتي"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: courseId,
								"aria-label": "كورس الامتحان",
								className: "h-11 rounded-xl border border-border bg-bg px-3",
								onChange: (event) => setCourseId(event.target.value),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "بطاقات كورس"
								}), courses.map((course) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: course.id,
									children: course.name
								}, course.id))]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "h-11 rounded-xl border border-border px-4 text-sm disabled:opacity-40",
								disabled: !courseId,
								onClick: startFromCards,
								children: "ابدأ من بطاقات الكورس"
							})]
						})
					] }) : null,
					phase === "run" ? questions.map((question, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-3xl border border-border p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-medium",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-muted tabular-nums",
								children: [index + 1, ". "]
							}), question.prompt]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-3 flex flex-col gap-2",
							children: question.choices.map((choice, choiceIndex) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "min-h-11 rounded-xl border px-3 py-2 text-start text-sm " + (picks[question.id] === choiceIndex ? "border-sage bg-sage-soft" : "border-border"),
								onClick: () => setPicks((current) => ({
									...current,
									[question.id]: choiceIndex
								})),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-muted",
									children: [LETTERS[choiceIndex], ". "]
								}), choice]
							}, `${question.id}-${choiceIndex}`))
						})]
					}, question.id)) : null,
					phase === "run" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "h-11 rounded-xl bg-paper text-sm font-medium text-ink",
						onClick: () => setPhase("done"),
						children: [
							"سلّم الامتحان (",
							answered,
							"/",
							questions.length,
							")"
						]
					}) : null,
					phase === "done" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-4xl font-semibold tabular-nums",
							children: [correct, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xl text-muted",
								children: [" / ", questions.length]
							})]
						}),
						questions.map((question, index) => {
							const pick = picks[question.id];
							const right = pick === question.answer;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-3xl border border-border p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "font-medium",
										children: [
											index + 1,
											". ",
											question.prompt
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-sm " + (right ? "text-sage" : "text-danger"),
										children: pick === void 0 ? "بدون إجابة" : right ? "صح" : `إجابتك: ${question.choices[pick] ?? ""}`
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-1 text-sm",
										children: ["الإجابة الصح: ", question.choices[question.answer]]
									}),
									question.why ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-sm text-muted",
										children: question.why
									}) : null
								]
							}, question.id);
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "h-11 rounded-xl border border-border text-sm",
							onClick: () => {
								setPhase("setup");
								setQuestions([]);
								setPicks({});
							},
							children: "امتحان جديد"
						})
					] }) : null,
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-danger",
						children: error
					}) : null
				]
			})
		})]
	});
}
var COURSE_MARKS = [
	{
		id: "auto",
		label: "تلقائي"
	},
	{
		id: "mortar",
		label: "هاون"
	},
	{
		id: "heart",
		label: "قلب"
	},
	{
		id: "lung",
		label: "رئة"
	},
	{
		id: "molecule",
		label: "تركيب"
	}
];
var COURSE_INKS = [
	{
		id: "navy",
		label: "كحلي"
	},
	{
		id: "brown",
		label: "بني"
	},
	{
		id: "blue",
		label: "أزرق"
	},
	{
		id: "red",
		label: "أحمر هادي"
	}
];
function foldName(value) {
	return value.toLowerCase().replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/\s+/g, " ").trim();
}
var FALLBACK = [
	"book",
	"pen",
	"flask",
	"leaf",
	"star",
	"scroll"
];
function has(name, piece) {
	return name.includes(piece);
}
function iconFromName(name) {
	const folded = foldName(name);
	if (has(folded, "صيدل")) return "mortar";
	if (has(folded, "فسيول") && has(folded, "رئ")) return "lung";
	if (has(folded, "فسيول") || has(folded, "قلب")) return "heart";
	if (has(folded, "كيمي")) return "molecule";
	if (has(folded, "تشريح") || has(folded, "عظم") || has(folded, "اناتوم")) return "bone";
	if (has(folded, "انسج") || has(folded, "هستو") || has(folded, "خلي")) return "cell";
	if (has(folded, "ميكرو") || has(folded, "بكتير") || has(folded, "فيروس")) return "germ";
	if (has(folded, "احيا") || has(folded, "بيولو") || has(folded, "نبات") || has(folded, "عقار")) return "leaf";
	if (has(folded, "فيزي")) return "wave";
	if (has(folded, "رياض") || has(folded, "حساب") || has(folded, "هندس")) return "angle";
	if (has(folded, "احص")) return "bars";
	if (has(folded, "عيون") || has(folded, "رمد") || /(^| )عين( |$)/.test(folded)) return "eye";
	if (has(folded, "اسنان") || has(folded, "سن ")) return "tooth";
	if (has(folded, "اعصاب") || has(folded, "مخ") || has(folded, "دماغ")) return "neuron";
	if (has(folded, "جراح")) return "blade";
	if (has(folded, "تمريض") || has(folded, "الطب") || has(folded, "طبي")) return "cross";
	if (has(folded, "لغ") || has(folded, "انجليز") || has(folded, "عربي") || has(folded, "ترجم")) return "pen";
	if (has(folded, "قانون") || has(folded, "حقوق")) return "scales";
	if (has(folded, "حاسب") || has(folded, "برمج") || has(folded, "كمبيوتر")) return "screen";
	if (has(folded, "تغذ") || has(folded, "غذا")) return "bowl";
	if (has(folded, "نفس") || has(folded, "سايك")) return "head";
	if (has(folded, "اقتصاد") || has(folded, "محاسب")) return "coin";
	if (has(folded, "تاريخ") || has(folded, "جغراف")) return "scroll";
	let hash = 0;
	for (const char of folded || "ك") hash = hash * 33 + char.charCodeAt(0) >>> 0;
	return FALLBACK[hash % FALLBACK.length] ?? "book";
}
function resolveGlyph(name, mark) {
	if (mark === "mortar" || mark === "heart" || mark === "lung" || mark === "molecule") return mark;
	return iconFromName(name);
}
function GlyphPath({ kind }) {
	if (kind === "mortar") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M14 8 C16 14, 22 16, 30 26" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "13",
			cy: "8",
			r: "2.2"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M9 27 H39" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M11 27 C13 38, 35 38, 37 27" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M18 38 H30" })
	] });
	if (kind === "heart") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M24 40 C9 28, 7 16, 16 13 C21 11, 24 17, 24 17 C24 17, 27 11, 32 13 C41 16, 39 28, 24 40" });
	if (kind === "lung") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M24 7 V16" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M24 16 C15 16, 9 21, 11 35 C16 28, 20 26, 24 25" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M24 16 C33 16, 39 21, 37 35 C32 28, 28 26, 24 25" })
	] });
	if (kind === "molecule") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M24 22 V8" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M22 22 L10 34" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M26 22 L38 34" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "24",
			cy: "22",
			r: "2.6"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "24",
			cy: "8",
			r: "2.6"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "10",
			cy: "34",
			r: "2.6"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "38",
			cy: "34",
			r: "2.6"
		})
	] });
	if (kind === "bone") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "14",
			cy: "14",
			r: "5"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M17 18 L30 31" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "34",
			cy: "34",
			r: "6"
		})
	] });
	if (kind === "cell") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
		cx: "24",
		cy: "24",
		r: "14"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
		cx: "24",
		cy: "24",
		r: "4.5"
	})] });
	if (kind === "germ") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "24",
			cy: "24",
			r: "7"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M24 10 V14" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M24 34 V38" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M10 24 H14" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M34 24 H38" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M14 14 L17 17" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M31 31 L34 34" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M34 14 L31 17" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M17 31 L14 34" })
	] });
	if (kind === "leaf") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M24 40 C24 40, 10 28, 14 16 C20 8, 36 10, 36 22 C34 32, 24 40, 24 40" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M24 36 C24 26, 26 18, 32 12" })] });
	if (kind === "wave") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M6 28 C12 16, 18 16, 24 28 C30 40, 36 40, 42 28" });
	if (kind === "angle") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8 38 L24 10 L40 38" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M16 38 H26" })] });
	if (kind === "bars") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 36 V22" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M22 36 V14" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M32 36 V24" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8 38 H40" })
	] });
	if (kind === "eye") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M6 24 C14 14, 34 14, 42 24 C34 34, 14 34, 6 24" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
		cx: "24",
		cy: "24",
		r: "4"
	})] });
	if (kind === "tooth") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M16 12 H32 C34 20, 36 24, 33 36 C30 28, 27 26, 24 26 C21 26, 18 28, 15 36 C12 24, 14 20, 16 12" });
	if (kind === "neuron") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "24",
			cy: "18",
			r: "6"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M24 24 V38" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M24 32 L16 38" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M24 32 L32 38" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M19 14 L12 8" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M29 14 L36 8" })
	] });
	if (kind === "blade") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M14 36 L32 12" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M28 10 H38 L34 18" })] });
	if (kind === "cross") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M24 8 V40" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 22 H36" })] });
	if (kind === "pen") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M16 36 L34 14" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M32 10 L38 16 L34 18" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M14 40 L18 34" })
	] });
	if (kind === "scales") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M24 8 V36" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 38 H36" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 16 H36" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 16 L8 26 H16 L12 16" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M36 16 L32 26 H40 L36 16" })
	] });
	if (kind === "screen") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M10 12 H38 V30 H10 Z" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M18 36 H30" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M24 30 V36" })
	] });
	if (kind === "bowl") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 18 H36" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M14 18 C14 32, 34 32, 34 18" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M20 34 H28" })
	] });
	if (kind === "head") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
		cx: "24",
		cy: "16",
		r: "8"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 40 C14 28, 34 28, 36 40" })] });
	if (kind === "coin") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
		cx: "24",
		cy: "24",
		r: "14"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M24 16 V32" })] });
	if (kind === "scroll") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M16 12 H32 C36 12, 36 16, 32 16 H18 C14 16, 14 20, 18 20 H34 V36 H16 C12 36, 12 32, 16 32" }) });
	if (kind === "flask") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M20 8 H28" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M22 8 V18 L12 36 C12 40, 36 40, 36 36 L26 18 V8" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M16 28 H32" })
	] });
	if (kind === "star") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M24 8 L27 18 H38 L29 24 L32 36 L24 29 L16 36 L19 24 L10 18 H21 Z" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 12 H24 V38 H12 C16 34, 16 16, 12 12" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M36 12 H24 V38 H36 C32 34, 32 16, 36 12" })] });
}
function CourseGlyph({ name, mark, color = "navy", className = "" }) {
	const kind = resolveGlyph(name, mark);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `course-glyph glyph-${color} inline-flex items-center justify-center ${className}`,
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
			viewBox: "0 0 48 48",
			className: "h-full w-full",
			fill: "none",
			stroke: "currentColor",
			strokeWidth: "1.6",
			strokeLinecap: "round",
			strokeLinejoin: "round",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GlyphPath, { kind })
		})
	});
}
function lineRects(list, box) {
	const raw = [];
	for (const rect of list) {
		const x = (rect.left - box.left) / box.width;
		const y = (rect.top - box.top) / box.height;
		const w = rect.width / box.width;
		const h = rect.height / box.height;
		if (w < .004 || h < .004 || x > 1.02 || y > 1.02 || x + w < -.02 || y + h < -.02) continue;
		raw.push({
			x: Math.max(0, x),
			y: Math.max(0, y),
			w: Math.min(1 - Math.max(0, x), w),
			h: Math.min(1 - Math.max(0, y), h)
		});
	}
	raw.sort((a, b) => a.y - b.y || a.x - b.x);
	const lines = [];
	for (const rect of raw) {
		const last = lines[lines.length - 1];
		if (last && Math.abs(last.y - rect.y) < .015) {
			const right = Math.max(last.x + last.w, rect.x + rect.w);
			last.x = Math.min(last.x, rect.x);
			last.w = right - last.x;
			last.h = Math.max(last.h, rect.h);
		} else lines.push({ ...rect });
	}
	return lines.slice(0, 10);
}
function PdfSheet({ doc, page, marks, onPage, onTextMenu, onMarkMenu, onSwipe, onLiveText }) {
	const hostRef = (0, import_react.useRef)(null);
	const viewerRef = (0, import_react.useRef)(null);
	const pageRef = (0, import_react.useRef)(page);
	const swipe = (0, import_react.useRef)({
		x: 0,
		y: 0
	});
	const [pageEl, setPageEl] = (0, import_react.useState)(null);
	const [failed, setFailed] = (0, import_react.useState)(false);
	pageRef.current = page;
	(0, import_react.useEffect)(() => {
		const host = hostRef.current;
		const viewerEl = host?.querySelector(".pdfViewer");
		if (!host || !(viewerEl instanceof HTMLDivElement)) return;
		let cancelled = false;
		import("../_libs/pdfjs-dist.mjs").then((n) => n.t).then((lib) => {
			if (cancelled) return;
			const eventBus = new lib.EventBus();
			const linkService = new lib.PDFLinkService({ eventBus });
			const viewer = new lib.PDFViewer({
				container: host,
				viewer: viewerEl,
				eventBus,
				linkService,
				removePageBorders: true,
				textLayerMode: 1
			});
			linkService.setViewer(viewer);
			const syncPage = () => {
				const el = host.querySelector(`.page[data-page-number="${pageRef.current}"]`);
				setPageEl(el);
			};
			eventBus.on("pagesinit", () => {
				viewer.currentScaleValue = "page-width";
				viewer.scrollMode = lib.ScrollMode.PAGE;
				viewer.currentPageNumber = pageRef.current;
				syncPage();
			});
			eventBus.on("pagerendered", syncPage);
			eventBus.on("pagechanging", (evt) => {
				if (evt.pageNumber !== pageRef.current) onPage(evt.pageNumber);
				syncPage();
			});
			viewer.setDocument(doc);
			linkService.setDocument(doc);
			viewerRef.current = viewer;
		}).catch(() => {
			if (!cancelled) setFailed(true);
		});
		return () => {
			cancelled = true;
			try {
				viewerRef.current?.setDocument(null);
				viewerRef.current?.cleanup();
			} catch {}
			viewerRef.current = null;
			setPageEl(null);
		};
	}, [doc, onPage]);
	(0, import_react.useEffect)(() => {
		const viewer = viewerRef.current;
		if (!viewer || viewer.currentPageNumber === page) return;
		viewer.currentPageNumber = page;
	}, [page]);
	(0, import_react.useEffect)(() => {
		const host = hostRef.current;
		if (!host) return;
		const read = () => {
			const sel = window.getSelection();
			const anchor = sel?.anchorNode;
			if (!sel || !anchor || !host.contains(anchor)) return;
			onLiveText(sel.toString().replace(/\s+/g, " ").trim());
		};
		document.addEventListener("selectionchange", read);
		return () => document.removeEventListener("selectionchange", read);
	}, [onLiveText]);
	function onContextMenu(event) {
		const sel = window.getSelection();
		const text = sel?.toString().replace(/\s+/g, " ").trim() ?? "";
		const box = pageEl?.getBoundingClientRect();
		if (!text || !sel || sel.rangeCount === 0 || !box || !pageEl?.contains(sel.anchorNode)) return;
		event.preventDefault();
		const rects = lineRects([...sel.getRangeAt(0).getClientRects()], box);
		if (!rects.length) return;
		onTextMenu({
			text: text.slice(0, 500),
			rects,
			x: event.clientX,
			y: event.clientY
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: hostRef,
		className: "k-pdf-host",
		onContextMenu,
		onPointerDown: (event) => {
			swipe.current = {
				x: event.clientX,
				y: event.clientY
			};
		},
		onPointerUp: (event) => {
			const dx = event.clientX - swipe.current.x;
			const dy = event.clientY - swipe.current.y;
			if ((window.getSelection()?.toString().trim() ?? "") || Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
			onSwipe(dx < 0 ? 1 : -1);
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pdfViewer" }),
			pageEl ? (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pointer-events-none absolute inset-0 z-[4]",
				children: marks.map((mark) => mark.rects.map((rect, index) => mark.kind === "circle" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
					className: "pointer-events-auto absolute text-fg",
					style: {
						left: `${(rect.x - .01) * 100}%`,
						top: `${(rect.y - .01) * 100}%`,
						width: `${(rect.w + .02) * 100}%`,
						height: `${(rect.h + .04) * 100}%`
					},
					viewBox: "0 0 100 40",
					"aria-label": "دايرة",
					onContextMenu: (event) => {
						event.preventDefault();
						event.stopPropagation();
						onMarkMenu({
							id: mark.id,
							x: event.clientX,
							y: event.clientY
						});
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						width: "100",
						height: "40",
						fill: "transparent"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M8 22 C10 6, 90 4, 94 20 C98 36, 12 38, 7 22",
						fill: "none",
						stroke: "currentColor",
						strokeWidth: "1.4"
					})]
				}, `${mark.id}-${index}`) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-label": mark.kind === "marker" ? "ماركر" : "خط",
					className: "pointer-events-auto absolute border-0 p-0 " + (mark.kind === "marker" ? "page-marker" : "page-underline"),
					style: {
						left: `${rect.x * 100}%`,
						top: `${rect.y * 100}%`,
						width: `${rect.w * 100}%`,
						height: `${rect.h * 100}%`
					},
					onContextMenu: (event) => {
						event.preventDefault();
						event.stopPropagation();
						onMarkMenu({
							id: mark.id,
							x: event.clientX,
							y: event.clientY
						});
					}
				}, `${mark.id}-${index}`)))
			}), pageEl) : null,
			failed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "absolute inset-x-0 bottom-2 text-center text-xs text-muted",
				children: "الملف متعطل. جرّب تفتحه تاني."
			}) : null
		]
	});
}
function PdfDesk({ file, data, initialPage = 1 }) {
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
	const docRef = (0, import_react.useRef)(null);
	const [page, setPage] = (0, import_react.useState)(initialPage);
	const [count, setCount] = (0, import_react.useState)(1);
	const [ready, setReady] = (0, import_react.useState)(0);
	const [text, setText] = (0, import_react.useState)("");
	const [markMenu, setMarkMenu] = (0, import_react.useState)(null);
	const [draft, setDraft] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)("");
	const [cardNote, setCardNote] = (0, import_react.useState)("");
	const [toolsOpen, setToolsOpen] = (0, import_react.useState)(false);
	const [selection, setSelection] = (0, import_react.useState)(null);
	const plusRef = (0, import_react.useRef)(null);
	const chatRef = (0, import_react.useRef)(null);
	const pin = pins.find((item) => item.fileId === file.id && item.page === page) ?? null;
	const messages = (fileChats.find((chat) => chat.fileId === file.id)?.messages ?? []).filter((message) => message.page === page);
	const marks = pageMarks.filter((mark) => mark.fileId === file.id && mark.page === page);
	const lastReply = [...messages].reverse().find((message) => message.role === "assistant");
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		openPdf(data).then((doc) => {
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
	(0, import_react.useEffect)(() => {
		setOpenPage({
			fileId: file.id,
			name: file.name,
			page,
			text,
			courseId: file.courseId
		});
	}, [
		file.id,
		file.name,
		file.courseId,
		page,
		text,
		setOpenPage
	]);
	(0, import_react.useEffect)(() => {
		const current = useStudy.getState().settings.lastPdf;
		if (current?.fileId === file.id && current.page === page) return;
		setSettings({ lastPdf: {
			fileId: file.id,
			page,
			name: file.name
		} });
	}, [
		file.id,
		file.name,
		page,
		setSettings
	]);
	(0, import_react.useEffect)(() => {
		return () => setOpenPage(null);
	}, [setOpenPage]);
	(0, import_react.useEffect)(() => {
		chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight });
	}, [messages.length, busy]);
	(0, import_react.useEffect)(() => {
		function onKey(event) {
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
	function turn(dir) {
		setPage((value) => Math.min(count, Math.max(1, value + dir)));
	}
	async function send() {
		const question = draft.trim();
		if (!question || busy) return;
		setDraft("");
		setBusy(true);
		setError("");
		appendFileChat(file.id, {
			id: crypto.randomUUID(),
			role: "user",
			text: question,
			page
		});
		try {
			const source = await pageSource();
			const result = await askStudy({ data: {
				mode: "explain",
				messages: [{
					role: "user",
					text: source ? `${source.prompt}\n\nسؤال الطالب: ${question}` : `دي صفحة ${page} من «${file.name}».\nسؤال الطالب: ${question}`
				}],
				images: source?.images ?? []
			} });
			if (!result.ok) {
				setError(result.error);
				return;
			}
			appendFileChat(file.id, {
				id: crypto.randomUUID(),
				role: "assistant",
				text: result.text,
				page
			});
		} catch {
			setError("الشرح وقف. جرّب تاني.");
		} finally {
			setBusy(false);
		}
	}
	async function pageSource() {
		const body = text.trim();
		if (!body) return {
			prompt: `دي صفحة ${page} من «${file.name}». الطالب سأل من غير ما يحدد كلام في الملف.`,
			images: []
		};
		return {
			prompt: `دي صفحة ${page} من «${file.name}».\nالنص المتحدد من العارض:\n${body}`,
			images: []
		};
	}
	async function fileSource() {
		const doc = docRef.current;
		if (!doc) return null;
		const chunks = [];
		const last = Math.min(doc.numPages, 12);
		for (let index = 1; index <= last; index += 1) {
			const body = plainPdfText((await (await doc.getPage(index)).getTextContent()).items);
			if (body) chunks.push(`صفحة ${index}:\n${body}`);
		}
		const joined = chunks.join("\n\n").slice(0, 12e3);
		if (!joined) return null;
		return {
			prompt: `الملف «${file.name}».\n${joined}`,
			images: []
		};
	}
	async function runScoped(scope, action, visualKind) {
		if (busy) return;
		setBusy(true);
		setError("");
		setCardNote("");
		const where = scope === "file" ? "الملف" : "الصفحة";
		const label = action === "explain" ? `اشرح ${where}` : action === "summary" ? `لخّص ${where}` : action === "cards" ? `اعمل بطاقات من ${where}` : `اعمل ${visualKind === "chart" ? "رسم بياني" : visualKind === "timeline" ? "محاور زمنية" : visualKind === "tree" ? "تفرع شجري" : visualKind === "illustration" ? "رسم توضيحي" : ""} من ${where}`;
		appendFileChat(file.id, {
			id: crypto.randomUUID(),
			role: "user",
			text: label,
			page
		});
		try {
			const source = scope === "file" ? await fileSource() : await pageSource();
			if (!source) {
				const note = scope === "file" ? "الملف مش واضح. افتح صفحات فيها كتابة أو صورة أوضح." : "الصفحة مش واضحة. افتح صفحة فيها كتابة أو صورة أوضح.";
				appendFileChat(file.id, {
					id: crypto.randomUUID(),
					role: "assistant",
					text: note,
					page
				});
				setError(note);
				return;
			}
			if (action === "cards") {
				const result = await askStudy({ data: {
					mode: "cards",
					messages: [{
						role: "user",
						text: `${source.prompt}\n\nاعمل بطاقات سؤال وجواب.`
					}],
					images: source.images
				} });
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
				appendFileChat(file.id, {
					id: crypto.randomUUID(),
					role: "assistant",
					text: note,
					page
				});
				return;
			}
			const ask = action === "explain" ? `${source.prompt}\n\nاشرح شرح مذاكرة واضح.` : action === "summary" ? `${source.prompt}\n\nلخّص في نقاط مذاكرة قصيرة.` : `${source.prompt}\n\nاعمل شكل واحد. kind المطلوب: ${visualKind}. عبّي حقول النوع ده.`;
			const result = await askStudy({ data: {
				mode: action === "visual" ? "visual" : action,
				messages: [{
					role: "user",
					text: ask
				}],
				images: source.images
			} });
			if (!result.ok) {
				setError(result.error);
				return;
			}
			if (action === "visual") {
				if (!result.visual) {
					const note = "مطلعش رسمة.";
					appendFileChat(file.id, {
						id: crypto.randomUUID(),
						role: "assistant",
						text: note,
						page
					});
					setError(note);
					return;
				}
				const visual = {
					...result.visual,
					kind: visualKind ?? result.visual.kind
				};
				const svg = renderVisual(visual);
				addDrawing({
					id: crypto.randomUUID(),
					title: visual.title,
					kind: visual.kind,
					svg,
					courseId: file.courseId,
					fileId: file.id,
					createdAt: Date.now()
				});
				appendFileChat(file.id, {
					id: crypto.randomUUID(),
					role: "assistant",
					text: `${visual.title}\nاتحفظت في رسومات المحاضرة.`,
					page,
					svg
				});
				return;
			}
			appendFileChat(file.id, {
				id: crypto.randomUUID(),
				role: "assistant",
				text: result.text,
				page
			});
		} catch {
			setError("الطلب وقف. جرّب تاني.");
		} finally {
			setBusy(false);
		}
	}
	function fold(value) {
		return value.toLowerCase().replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");
	}
	async function searchFile(phrase) {
		const doc = docRef.current;
		const needle = fold(phrase).replace(/\s+/g, " ").trim();
		if (!doc || needle.length < 2) return "حدد كلمة أوضح.";
		const hits = [];
		const last = Math.min(doc.numPages, 40);
		for (let index = 1; index <= last && hits.length < 8; index += 1) {
			const body = plainPdfText((await (await doc.getPage(index)).getTextContent()).items);
			const at = fold(body).indexOf(needle);
			if (at < 0) continue;
			const start = Math.max(0, at - 28);
			hits.push(`صفحة ${index}: ${body.slice(start, start + needle.length + 56).replace(/\s+/g, " ")}`);
		}
		return hits.length ? hits.join("\n\n") : "ملقتش الكلام ده في الملف.";
	}
	async function runSelection(kind) {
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
				rects: picked.rects
			});
			return;
		}
		const cleaned = picked.text.replace(/\s+/g, " ").trim();
		const label = kind === "translate" ? "ترجم" : kind === "explain" ? "اشرح" : kind === "quiz" ? "اعمل أسئلة" : kind === "draw" ? "اشرح بالرسم" : "ابحث";
		appendFileChat(file.id, {
			id: crypto.randomUUID(),
			role: "user",
			text: `${label}: ${cleaned}`,
			page
		});
		setBusy(true);
		setError("");
		try {
			if (kind === "search") {
				appendFileChat(file.id, {
					id: crypto.randomUUID(),
					role: "assistant",
					text: await searchFile(cleaned),
					page
				});
				return;
			}
			if (kind === "translate") {
				const from = (cleaned.match(/[\u0600-\u06FF]/g) ?? []).length >= (cleaned.match(/[A-Za-z]/g) ?? []).length ? "ar" : "en";
				const result = await translateText({ data: {
					text: cleaned,
					from,
					to: from === "ar" ? "en" : "ar"
				} });
				appendFileChat(file.id, {
					id: crypto.randomUUID(),
					role: "assistant",
					text: result.ok ? result.text : result.error,
					page
				});
				if (!result.ok) setError(result.error);
				return;
			}
			const ask = kind === "explain" ? `اشرح القطعة دي من صفحة ${page} شرح مذاكرة واضح. النص جاي من تحديد العارض زي ما هو:\n${cleaned}` : kind === "quiz" ? `اعمل أسئلة اختيار من متعدد على النص ده زي ما هو:\n${cleaned}` : `اشرح القطعة دي برسمة توضيحية واحدة. kind المطلوب: illustration.\n${cleaned}`;
			const result = await askStudy({ data: {
				mode: kind === "draw" ? "visual" : kind === "quiz" ? "quiz" : "explain",
				messages: [{
					role: "user",
					text: ask
				}],
				images: []
			} });
			if (!result.ok) {
				setError(result.error);
				appendFileChat(file.id, {
					id: crypto.randomUUID(),
					role: "assistant",
					text: result.error,
					page
				});
				return;
			}
			if (kind === "draw" && result.visual) {
				const visual = {
					...result.visual,
					kind: "illustration"
				};
				const svg = renderVisual(visual);
				addDrawing({
					id: crypto.randomUUID(),
					title: visual.title,
					kind: visual.kind,
					svg,
					courseId: file.courseId,
					fileId: file.id,
					createdAt: Date.now()
				});
				appendFileChat(file.id, {
					id: crypto.randomUUID(),
					role: "assistant",
					text: visual.title,
					page,
					svg
				});
				return;
			}
			if (kind === "quiz" && result.quiz?.length) {
				const text = result.quiz.map((question, index) => `${index + 1}. ${question.prompt}\n${question.choices.map((choice, choiceIndex) => `${choiceIndex + 1}) ${choice}`).join("\n")}\nالإجابة: ${question.choices[question.answer] ?? ""}${question.why ? `\n${question.why}` : ""}`).join("\n\n");
				appendFileChat(file.id, {
					id: crypto.randomUUID(),
					role: "assistant",
					text,
					page
				});
				return;
			}
			appendFileChat(file.id, {
				id: crypto.randomUUID(),
				role: "assistant",
				text: result.text || "مفيش نتيجة.",
				page
			});
		} catch {
			setError("الطلب وقف. جرّب تاني.");
		} finally {
			setBusy(false);
		}
	}
	const shownDoc = ready ? docRef.current : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex min-h-0 min-w-0 flex-1 flex-col md:flex-row",
		dir: "ltr",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				dir: "rtl",
				className: "quiet-desk order-2 flex min-h-52 w-full shrink-0 flex-col border-t border-border md:order-1 md:min-h-0 md:w-96 md:border-e md:border-t-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "border-b border-border px-3 py-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "explain-title text-base",
							children: "شات الصفحة"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						ref: chatRef,
						className: "min-h-0 flex-1 overflow-y-auto px-3 py-3",
						children: [
							messages.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted",
								children: "حدد كلام في الصفحة واضغط كليك يمين. أو اسأل من تحت."
							}) : null,
							messages.map((message) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mb-3",
								children: [message.role === "assistant" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "explain-sheet rounded-sm px-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "explain-title",
										children: "شرح"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RichText, {
										text: message.text,
										ruled: true
									})]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "ink-copy px-1 text-sm",
									children: message.text
								}), message.svg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "drawing-slot",
									dangerouslySetInnerHTML: { __html: message.svg }
								}) : null]
							}, message.id)),
							busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "shimmer text-sm",
								children: "بيشتغل على الصفحة…"
							}) : null,
							cardNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "ink-copy text-sm",
								children: cardNote
							}) : null,
							error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-danger",
								children: error
							}) : null
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "border-t border-border p-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mb-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								ref: plusRef,
								type: "button",
								className: "inline-flex h-11 w-11 items-center justify-center rounded-md border border-border",
								"aria-label": "أدوات الصفحة",
								"aria-expanded": toolsOpen,
								disabled: busy,
								onClick: () => setToolsOpen((open) => !open),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
									className: "size-5",
									"aria-hidden": "true"
								})
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								value: draft,
								onChange: (event) => setDraft(event.target.value),
								placeholder: "اسأل على الصفحة",
								"aria-label": "سؤال الصفحة",
								rows: 2,
								className: "min-h-11 flex-1 resize-none rounded-2xl border border-border bg-bg px-3 py-2 text-sm outline-none"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "h-11 rounded-xl bg-paper px-3 text-sm font-medium text-ink disabled:opacity-40",
								disabled: busy || !draft.trim(),
								onClick: () => void send(),
								children: "ابعت"
							})]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				dir: "rtl",
				className: "order-1 flex min-h-0 min-w-0 flex-1 flex-col md:order-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bar-row border-b border-border px-3 py-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "h-11 rounded-xl px-3 text-sm disabled:opacity-40",
								disabled: page <= 1,
								onClick: () => turn(-1),
								children: "السابق"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "flex-1 text-center text-sm tabular-nums",
								children: [
									"صفحة ",
									page,
									" / ",
									count
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "h-11 rounded-xl px-3 text-sm disabled:opacity-40",
								disabled: page >= count,
								onClick: () => turn(1),
								children: "التالي"
							})
						]
					}),
					pin ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "read-plain border-b border-border px-4 py-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-medium",
							children: "شرح مثبت على الصفحة دي"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 whitespace-pre-wrap text-sm",
							children: pin.text
						})]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "relative min-h-0 flex-1 bg-[var(--color-quiet)]",
						children: shownDoc ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PdfSheet, {
							doc: shownDoc,
							page,
							marks,
							onPage: setPage,
							onSwipe: turn,
							onLiveText: setText,
							onTextMenu: (payload) => setSelection(payload),
							onMarkMenu: setMarkMenu
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "py-10 text-center text-sm",
							children: "بيفتح الملف…"
						})
					})
				]
			}),
			toolsOpen && plusRef.current ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KashkoolMenu, {
				anchor: plusRef.current,
				label: "أدوات الصفحة",
				onClose: () => setToolsOpen(false),
				groups: [{
					title: "الصفحة",
					items: [
						{
							id: "explain",
							label: "اشرح",
							Icon: BookOpen,
							onSelect: () => void runScoped("page", "explain")
						},
						{
							id: "summary",
							label: "لخّص",
							Icon: List,
							onSelect: () => void runScoped("page", "summary")
						},
						{
							id: "cards",
							label: "اعمل بطاقات",
							Icon: Layers,
							onSelect: () => void runScoped("page", "cards")
						},
						{
							id: "pin",
							label: "ثبّت الشرح",
							Icon: Pin,
							onSelect: () => {
								if (lastReply) pinPage(file.id, page, lastReply.text);
							}
						},
						{
							id: "chart",
							label: "رسم بياني",
							Icon: ChartColumn,
							onSelect: () => void runScoped("page", "visual", "chart")
						},
						{
							id: "timeline",
							label: "محاور زمنية",
							Icon: Clock3,
							onSelect: () => void runScoped("page", "visual", "timeline")
						},
						{
							id: "tree",
							label: "تفرع شجري",
							Icon: GitBranch,
							onSelect: () => void runScoped("page", "visual", "tree")
						},
						{
							id: "illustration",
							label: "رسم توضيحي",
							Icon: PenLine,
							onSelect: () => void runScoped("page", "visual", "illustration")
						}
					]
				}, {
					title: "الملف",
					items: [
						{
							id: "file-summary",
							label: "لخّص",
							Icon: List,
							onSelect: () => void runScoped("file", "summary")
						},
						{
							id: "file-cards",
							label: "اعمل بطاقات",
							Icon: Layers,
							onSelect: () => void runScoped("file", "cards")
						},
						{
							id: "file-chart",
							label: "رسم بياني",
							Icon: ChartColumn,
							onSelect: () => void runScoped("file", "visual", "chart")
						},
						{
							id: "file-timeline",
							label: "محاور زمنية",
							Icon: Clock3,
							onSelect: () => void runScoped("file", "visual", "timeline")
						},
						{
							id: "file-tree",
							label: "تفرع شجري",
							Icon: GitBranch,
							onSelect: () => void runScoped("file", "visual", "tree")
						},
						{
							id: "file-illustration",
							label: "رسم توضيحي",
							Icon: PenLine,
							onSelect: () => void runScoped("file", "visual", "illustration")
						}
					]
				}]
			}) : null,
			markMenu ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KashkoolMenu, {
				anchor: {
					x: markMenu.x,
					y: markMenu.y
				},
				label: "التحديد",
				onClose: () => setMarkMenu(null),
				groups: [{ items: [{
					id: "remove",
					label: "شيل",
					Icon: Trash2,
					onSelect: () => removePageMark(markMenu.id)
				}] }]
			}) : null,
			selection ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KashkoolMenu, {
				anchor: {
					x: selection.x,
					y: selection.y
				},
				label: "الكلام المحدد",
				onClose: () => setSelection(null),
				groups: [{ items: [
					{
						id: "translate",
						label: "ترجم",
						Icon: Languages,
						onSelect: () => void runSelection("translate")
					},
					{
						id: "explain",
						label: "اشرح",
						Icon: BookOpen,
						onSelect: () => void runSelection("explain")
					},
					{
						id: "quiz",
						label: "اعمل أسئلة",
						Icon: List,
						onSelect: () => void runSelection("quiz")
					},
					{
						id: "draw",
						label: "اشرح بالرسم",
						Icon: PenLine,
						onSelect: () => void runSelection("draw")
					},
					{
						id: "search",
						label: "ابحث",
						Icon: Search,
						onSelect: () => void runSelection("search")
					},
					{
						id: "marker",
						label: "ماركر",
						Icon: Highlighter,
						onSelect: () => void runSelection("marker")
					},
					{
						id: "underline",
						label: "خط تحت",
						Icon: Underline,
						onSelect: () => void runSelection("underline")
					},
					{
						id: "circle",
						label: "دايرة",
						Icon: Circle,
						onSelect: () => void runSelection("circle")
					}
				] }]
			}) : null
		]
	});
}
function sortFiles(list) {
	return [...list].sort((a, b) => {
		const ao = typeof a.order === "number" ? a.order : null;
		const bo = typeof b.order === "number" ? b.order : null;
		if (ao !== null && bo !== null && ao !== bo) return ao - bo;
		if (ao !== null && bo === null) return -1;
		if (ao === null && bo !== null) return 1;
		return a.addedAt - b.addedAt;
	});
}
function FilesPane({ onAskPdf, onAskImage, focusId, jump, homeToken }) {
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
	useStudy((s) => s.settings);
	const setSettings = useStudy((s) => s.setSettings);
	const inputRef = (0, import_react.useRef)(null);
	const plusRef = (0, import_react.useRef)(null);
	const [openId, setOpenId] = (0, import_react.useState)(null);
	const [url, setUrl] = (0, import_react.useState)(null);
	const [pdfData, setPdfData] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [over, setOver] = (0, import_react.useState)(false);
	const [courseId, setCourseId] = (0, import_react.useState)("all");
	const [startPage, setStartPage] = (0, import_react.useState)(1);
	const [prompt, setPrompt] = (0, import_react.useState)(null);
	const [shown, setShown] = (0, import_react.useState)(false);
	const [query, setQuery] = (0, import_react.useState)("");
	const [cardMenu, setCardMenu] = (0, import_react.useState)(null);
	const [confirm, setConfirm] = (0, import_react.useState)(null);
	const [fileMenu, setFileMenu] = (0, import_react.useState)(null);
	const [draft, setDraft] = (0, import_react.useState)(null);
	const [slot, setSlot] = (0, import_react.useState)(null);
	const [openDraw, setOpenDraw] = (0, import_react.useState)(null);
	const [flipId, setFlipId] = (0, import_react.useState)(null);
	const [dragId, setDragId] = (0, import_react.useState)(null);
	const [live, setLive] = (0, import_react.useState)(null);
	const liveRef = (0, import_react.useRef)([]);
	const press = (0, import_react.useRef)(null);
	const pointerKind = (0, import_react.useRef)("mouse");
	const dragged = (0, import_react.useRef)(false);
	const justHeld = (0, import_react.useRef)(false);
	const timer = (0, import_react.useRef)(0);
	const open = files.find((file) => file.id === openId) ?? null;
	const course = courses.find((item) => item.id === courseId) ?? null;
	const loose = files.some((file) => !file.courseId);
	const sorted = (0, import_react.useMemo)(() => {
		return sortFiles(files.filter((file) => {
			if (courseId === "all") return false;
			if (courseId === "loose") return !file.courseId;
			return file.courseId === courseId;
		}));
	}, [files, courseId]);
	const rows = (0, import_react.useMemo)(() => {
		if (!live) return sorted;
		const byId = new Map(sorted.map((file) => [file.id, file]));
		return live.map((id) => byId.get(id)).filter((file) => !!file);
	}, [live, sorted]);
	const folded = foldName(query);
	const shownCourses = courses.filter((item) => !folded || foldName(item.name).includes(folded));
	(0, import_react.useEffect)(() => {
		return () => {
			if (url) URL.revokeObjectURL(url);
		};
	}, [url]);
	async function saveList(list) {
		if (!list?.length) return;
		const target = courseId === "all" || courseId === "loose" ? void 0 : courseId;
		for (const file of [...list]) await addFile(file, target);
		if (inputRef.current) inputRef.current.value = "";
	}
	async function view(file, page = 1) {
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
	(0, import_react.useEffect)(() => {
		if (!focusId) return;
		if (courses.some((item) => item.id === focusId)) {
			setCourseId(focusId);
			return;
		}
		const file = files.find((item) => item.id === focusId);
		if (!file) return;
		if (file.courseId) setCourseId(file.courseId);
		else setCourseId("loose");
		view(file);
	}, [focusId]);
	(0, import_react.useEffect)(() => {
		if (!jump) return;
		if (jump.courseId) setCourseId(jump.courseId);
		if (!jump.fileId) return;
		const file = files.find((item) => item.id === jump.fileId);
		if (!file) return;
		if (file.courseId) setCourseId(file.courseId);
		view(file, jump.page || 1);
	}, [jump]);
	(0, import_react.useEffect)(() => {
		if (!homeToken) return;
		setOpenId(null);
		setUrl((current) => {
			if (current) URL.revokeObjectURL(current);
			return null;
		});
		setPdfData(null);
		setCourseId("all");
	}, [homeToken]);
	(0, import_react.useEffect)(() => {
		if (courseId === "all" || courseId === "loose") {
			setPrompt(null);
			return;
		}
		const current = useStudy.getState().settings;
		setSettings({ courseOpened: {
			...current.courseOpened ?? {},
			[courseId]: Date.now()
		} });
		if (!current.hardPrompt) {
			setPrompt(null);
			return;
		}
		const mine = useStudy.getState().cards.filter((card) => card.courseId === courseId && card.ease !== "easy");
		const hard = mine.find((card) => card.ease === "hard") ?? mine[0];
		setShown(false);
		setPrompt(hard ? {
			front: hard.front,
			back: hard.back
		} : null);
	}, [courseId, setSettings]);
	(0, import_react.useEffect)(() => {
		function onMove(event) {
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
			const nodes = document.querySelectorAll("[data-file-id]");
			let overId = null;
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
				if (dragged.current && courseId !== "all") reorderFiles(courseId === "loose" ? null : courseId, liveRef.current);
				else setFileMenu({
					id: current.id,
					x: current.x,
					y: current.y
				});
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
	function beginPress(event, id) {
		if (event.button !== 0) return;
		window.clearTimeout(timer.current);
		dragged.current = false;
		press.current = {
			id,
			x: event.clientX,
			y: event.clientY,
			held: false,
			mouse: event.pointerType === "mouse",
			ids: sorted.map((file) => file.id)
		};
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
	async function ask(file) {
		const blob = await getBlob(file.id);
		if (!blob) {
			setError("الملف مش موجود على الجهاز.");
			return;
		}
		setBusy(true);
		try {
			if (file.mime.startsWith("image/")) {
				const dataUrl = await compressImage(new File([blob], file.name, { type: file.mime }));
				onAskImage(file.name, [{
					id: crypto.randomUUID(),
					dataUrl
				}]);
				return;
			}
			if (file.mime === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
				const reading = await readPdfForAsk(await blob.arrayBuffer());
				const shots = reading.images.map((dataUrl) => ({
					id: crypto.randomUUID(),
					dataUrl
				}));
				if (!reading.text && shots.length === 0) {
					setError("الملف ده صور من غير نص واضح. صوّر الصفحة وابعتها في الشات.");
					return;
				}
				if (!reading.text) {
					onAskImage(file.name, shots);
					return;
				}
				onAskPdf(file.name, reading.text, shots.length ? shots : void 0);
				return;
			}
			if (file.mime.startsWith("text/") || file.name.endsWith(".txt") || file.name.endsWith(".md")) {
				const text = (await blob.text()).slice(0, 7e3).trim();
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
	function saveDraft(event) {
		event.preventDefault();
		if (!draft) return;
		const name = draft.name.trim();
		if (!name) return;
		if (draft.id) updateCourse(draft.id, {
			name,
			mark: draft.mark,
			color: draft.color
		});
		else addCourse(name, {
			mark: draft.mark,
			color: draft.color
		});
		setDraft(null);
	}
	if (open && url && pdfData) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex min-h-0 min-w-0 w-full flex-1 flex-col bg-bg",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "bar-row safe-top border-b border-border px-3 py-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "h-11 rounded-xl px-3 text-sm",
					onClick: closeFile,
					children: "رجوع"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "min-w-0 flex-1 truncate text-sm font-medium",
					children: courses.find((item) => item.id === open.courseId)?.name ? `${courses.find((item) => item.id === open.courseId)?.name} · ${open.name}` : open.name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					className: "inline-flex h-11 items-center rounded-xl px-3 text-sm text-sage",
					href: url,
					download: open.name,
					children: "تنزيل"
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PdfDesk, {
			file: open,
			data: pdfData,
			initialPage: startPage
		})]
	});
	if (open && url) {
		const isImage = open.mime.startsWith("image/");
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex min-h-0 min-w-0 w-full flex-1 flex-col bg-bg",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "bar-row safe-top border-b border-border px-3 py-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "h-11 rounded-xl px-3 text-sm",
						onClick: closeFile,
						children: "رجوع"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "min-w-0 flex-1 truncate text-sm font-medium",
						children: open.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						className: "inline-flex h-11 items-center rounded-xl px-3 text-sm text-sage",
						href: url,
						download: open.name,
						children: "تنزيل"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "h-11 rounded-xl bg-paper px-3 text-sm font-medium text-ink disabled:opacity-40",
						disabled: busy,
						onClick: () => void ask(open),
						children: busy ? "بيقرأ…" : "اسأل كشكول"
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "min-h-0 flex-1 bg-bg-elevated",
				children: isImage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: url,
					alt: open.name,
					className: "mx-auto max-h-full max-w-full object-contain"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "p-6 text-sm text-muted",
					children: "الملف محفوظ. تقدر تنزّله."
				})
			})]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "reading flex min-h-0 min-w-0 w-full flex-1 flex-col bg-bg",
		children: [
			courseId === "all" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "safe-top shrink-0 overflow-visible px-6 pt-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bar-row",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: query,
						onChange: (event) => setQuery(event.target.value),
						placeholder: "دور في الكورسات",
						"aria-label": "دور في الكورسات",
						className: "h-11 min-w-0 flex-1 basis-48 rounded-md border border-border bg-transparent px-3 text-sm outline-none",
						style: { maxWidth: "28rem" }
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						ref: plusRef,
						type: "button",
						"aria-label": "كورس جديد",
						className: "inline-flex size-11 shrink-0 items-center justify-center rounded-md",
						onClick: () => {
							if (draft && !draft.id) {
								setDraft(null);
								return;
							}
							const anchor = plusRef.current;
							if (!anchor) return;
							setCardMenu(null);
							setDraft({
								id: null,
								name: "",
								mark: "auto",
								color: "navy",
								anchor
							});
						},
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
							className: "size-6",
							"aria-hidden": "true"
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "kashkool-brand",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
						className: "kashkool-word ink-title",
						children: ["كشكول", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
							viewBox: "0 0 140 10",
							className: "kashkool-rule",
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: "M2 6 C 28 2, 70 9, 138 4",
								fill: "none",
								stroke: "currentColor",
								strokeWidth: "1.6",
								strokeLinecap: "round"
							})
						})]
					})
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-h-0 flex-1 overflow-y-auto px-6 py-4",
				children: [courses.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "لسه مفيش كورسات. علامة الزائد تضيف كورس."
				}) : shownCourses.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "مفيش كورس بالاسم ده."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3",
					children: shownCourses.map((item) => {
						const count = files.filter((file) => file.courseId === item.id).length;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "flex min-h-28 items-center gap-4 border border-[var(--color-line)] bg-[var(--color-sheet)] p-4 text-start",
							onClick: () => setCourseId(item.id),
							onContextMenu: (event) => {
								event.preventDefault();
								setDraft(null);
								setCardMenu({
									id: item.id,
									x: event.clientX,
									y: event.clientY
								});
							},
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CourseGlyph, {
								name: item.name,
								mark: item.mark,
								color: item.color,
								className: "size-16 shrink-0 text-[1.8rem]"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ink-sub block text-lg font-medium",
									children: item.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-1 block text-sm",
									children: count === 0 ? "مفيش ملفات لسه" : `${count} ملف`
								})]
							})]
						}, item.id);
					})
				}), loose ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "mt-4 h-11 px-1 text-sm text-muted",
					onClick: () => setCourseId("loose"),
					children: "ملفات من غير كورس"
				}) : null]
			})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "bar-row safe-top border-b border-border px-3 py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "h-11 rounded-xl px-3 text-sm",
							onClick: () => setCourseId("all"),
							children: "رجوع"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "ink-title min-w-0 flex-1 truncate text-lg font-medium",
							children: course ? course.name : "ملفات من غير كورس"
						})]
					}),
					prompt && course ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "border-b border-[var(--color-line)] bg-[var(--color-sheet)] px-4 py-3 text-start",
						onClick: () => setShown(true),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted",
								children: "سؤال سريع"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1",
								children: prompt.front
							}),
							shown ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-[var(--color-text)]",
								children: prompt.back
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-muted",
								children: "دوس عشان تشوف الإجابة"
							})
						]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "course-split",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "lecture-sheet min-h-0 overflow-y-auto px-3 py-3 " + (over ? "bg-[color-mix(in_srgb,var(--color-line)_18%,var(--color-sheet))]" : ""),
							dir: "rtl",
							onDragOver: (event) => {
								event.preventDefault();
								setOver(true);
							},
							onDragLeave: () => setOver(false),
							onDrop: (event) => {
								event.preventDefault();
								setOver(false);
								saveList(event.dataTransfer.files);
							},
							children: [
								rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "px-1 py-6 text-sm text-muted",
									children: "لسه مفيش محاضرات."
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: rows.map((file) => {
									const drawCount = drawings.filter((item) => item.fileId === file.id).length;
									const cardCount = cards.filter((item) => item.fileId === file.id).length;
									const fileDrawings = drawings.filter((item) => item.fileId === file.id);
									const fileCards = cards.filter((item) => item.fileId === file.id);
									const openSlot = slot?.id === file.id ? slot.kind : null;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										"data-file-id": file.id,
										className: "border-b border-[var(--color-line)] py-1 " + (dragId === file.id ? "bg-[var(--color-sheet)]" : ""),
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													className: "flex min-h-12 min-w-0 flex-1 items-center text-start",
													onPointerDown: (event) => {
														pointerKind.current = event.pointerType;
														beginPress(event, file.id);
													},
													onContextMenu: (event) => {
														event.preventDefault();
														window.clearTimeout(timer.current);
														if (pointerKind.current === "touch" || press.current?.held) return;
														press.current = null;
														setFileMenu({
															id: file.id,
															x: event.clientX,
															y: event.clientY
														});
													},
													onClick: () => {
														if (justHeld.current) {
															justHeld.current = false;
															return;
														}
														view(file);
													},
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "min-w-0 flex-1 truncate text-sm " + (file.done ? "line-through" : ""),
														children: file.name
													})
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													"aria-label": file.done ? "اتخلّصت" : "علّم إنها خلّصت",
													"aria-pressed": !!file.done,
													className: "inline-flex size-11 shrink-0 items-center justify-center",
													onPointerDown: (event) => event.stopPropagation(),
													onClick: () => updateFile(file.id, { done: !file.done }),
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
														viewBox: "0 0 24 24",
														className: "size-6",
														"aria-hidden": "true",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
															cx: "12",
															cy: "12",
															r: "8",
															fill: "none",
															stroke: "currentColor",
															strokeWidth: "1.2"
														}), file.done ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
															d: "M8 12.5 l2.5 2.5 l5-5",
															fill: "none",
															stroke: "currentColor",
															strokeWidth: "1.4",
															strokeLinecap: "round"
														}) : null]
													})
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap gap-2 pb-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													className: "h-10 px-1 text-sm " + (openSlot === "draw" ? "font-medium" : "text-muted"),
													onClick: () => setSlot(openSlot === "draw" ? null : {
														id: file.id,
														kind: "draw"
													}),
													children: ["رسوماتها", drawCount ? ` · ${drawCount}` : ""]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													className: "h-10 px-1 text-sm " + (openSlot === "cards" ? "font-medium" : "text-muted"),
													onClick: () => setSlot(openSlot === "cards" ? null : {
														id: file.id,
														kind: "cards"
													}),
													children: ["بطاقاتها", cardCount ? ` · ${cardCount}` : ""]
												})]
											}),
											openSlot === "draw" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mb-2 border border-[var(--color-line)] bg-[var(--color-sheet)] p-3",
												children: [fileDrawings.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm text-muted",
													children: "لسه مفيش رسومات للمحاضرة دي."
												}) : null, fileDrawings.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "border-b border-[var(--color-line)] py-2 last:border-0",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														className: "h-10 w-full truncate text-start text-sm",
														onClick: () => setOpenDraw(openDraw === item.id ? null : item.id),
														children: item.title
													}), openDraw === item.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "drawing-slot",
														dangerouslySetInnerHTML: { __html: item.svg }
													}) : null]
												}, item.id))]
											}) : null,
											openSlot === "cards" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mb-2 border border-[var(--color-line)] bg-[var(--color-sheet)] p-3",
												children: [fileCards.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm text-muted",
													children: "لسه مفيش بطاقات للمحاضرة دي."
												}) : null, fileCards.map((card) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "border-b border-[var(--color-line)] py-2 last:border-0",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														className: "w-full text-start",
														onClick: () => setFlipId(flipId === card.id ? null : card.id),
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-xs text-muted",
															children: flipId === card.id ? "الإجابة" : "السؤال"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "mt-1 block whitespace-pre-wrap text-sm",
															children: flipId === card.id ? card.back : card.front
														})]
													}), flipId === card.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "mt-2 flex flex-wrap gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															className: "h-10 px-2 text-sm",
															onClick: () => setCardEase(card.id, "hard"),
															children: "صعبة"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															className: "h-10 px-2 text-sm",
															onClick: () => setCardEase(card.id, "easy"),
															children: "سهلة"
														})]
													}) : null]
												}, card.id))]
											}) : null
										]
									}, file.id);
								}) }),
								error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-3 text-sm text-danger",
									children: error
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "mt-4 inline-flex h-11 items-center gap-2 border border-[var(--color-line)] bg-[var(--color-sheet)] px-4 text-sm",
									onClick: () => inputRef.current?.click(),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
										className: "size-4",
										"aria-hidden": "true"
									}), "أضف ملف"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									ref: inputRef,
									type: "file",
									multiple: true,
									className: "sr-only",
									onChange: (event) => void saveList(event.target.files)
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
							"aria-label": "الفهرس",
							dir: "rtl",
							className: "course-index",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "px-3 pb-1 pt-3 text-xs",
									children: "الفهرس"
								}),
								courses.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "px-3 py-2 text-xs",
									children: "فاضي"
								}) : null,
								courses.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "block w-full truncate px-3 py-2 text-start text-sm " + (courseId === item.id ? "ink-title font-semibold" : "ink-sub"),
									onClick: () => {
										setLive(null);
										setCourseId(item.id);
									},
									children: item.name
								}, item.id)),
								loose ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "block w-full truncate px-3 py-2 text-start text-sm " + (courseId === "loose" ? "ink-title font-semibold" : ""),
									onClick: () => setCourseId("loose"),
									children: "من غير كورس"
								}) : null
							]
						})]
					})
				]
			}),
			cardMenu ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KashkoolMenu, {
				anchor: {
					x: cardMenu.x,
					y: cardMenu.y
				},
				label: "الكورس",
				onClose: () => setCardMenu(null),
				groups: [{ items: [
					{
						id: "open",
						label: "فتح",
						Icon: FolderOpen,
						onSelect: () => setCourseId(cardMenu.id)
					},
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
								anchor: {
									x: cardMenu.x,
									y: cardMenu.y
								}
							});
						}
					},
					{
						id: "delete",
						label: "حذف",
						Icon: Trash2,
						onSelect: () => setConfirm({
							kind: "course",
							id: cardMenu.id,
							x: cardMenu.x,
							y: cardMenu.y
						})
					}
				] }]
			}) : null,
			fileMenu ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KashkoolMenu, {
				anchor: {
					x: fileMenu.x,
					y: fileMenu.y
				},
				label: "الملف",
				onClose: () => setFileMenu(null),
				groups: [{ items: [{
					id: "open",
					label: "فتح",
					Icon: FolderOpen,
					onSelect: () => {
						const file = files.find((item) => item.id === fileMenu.id);
						if (file) view(file);
					}
				}, {
					id: "delete",
					label: "حذف",
					Icon: Trash2,
					onSelect: () => setConfirm({
						kind: "file",
						id: fileMenu.id,
						x: fileMenu.x,
						y: fileMenu.y
					})
				}] }]
			}) : null,
			confirm ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KashkoolMenu, {
				anchor: {
					x: confirm.x,
					y: confirm.y
				},
				label: "تأكيد المسح",
				onClose: () => setConfirm(null),
				groups: [{ items: [{
					id: "yes",
					label: "أيوه، امسح",
					Icon: Trash2,
					onSelect: () => {
						if (confirm.kind === "course") {
							deleteCourse(confirm.id);
							if (courseId === confirm.id) setCourseId("all");
						} else deleteFile(confirm.id);
					}
				}, {
					id: "no",
					label: "لأ",
					Icon: X,
					onSelect: () => void 0
				}] }]
			}) : null,
			draft ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KashkoolMenu, {
				anchor: draft.anchor,
				groups: [],
				onClose: () => setDraft(null),
				label: draft.id ? "تعديل الكورس" : "كورس جديد",
				className: "w-72",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "flex flex-col gap-3 px-3 py-2",
					onSubmit: saveDraft,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium",
							children: draft.id ? "تعديل الكورس" : "كورس جديد"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex justify-center py-1",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CourseGlyph, {
								name: draft.name || "ك",
								mark: draft.mark,
								color: draft.color,
								className: "size-16 text-[2rem]"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: draft.name,
							onChange: (event) => setDraft({
								...draft,
								name: event.target.value
							}),
							placeholder: "اسم الكورس",
							"aria-label": "اسم الكورس",
							className: "h-11 w-full rounded-md border border-border bg-transparent px-3 text-sm outline-none",
							autoFocus: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "pb-1 text-xs text-muted",
							children: "الشكل"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-1",
							children: COURSE_MARKS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "h-10 px-2 text-sm " + (draft.mark === item.id ? "font-medium underline decoration-1 underline-offset-4" : "text-muted"),
								onClick: () => setDraft({
									...draft,
									mark: item.id
								}),
								children: item.label
							}, item.id))
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "pb-1 text-xs text-muted",
							children: "اللون"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-col",
							children: COURSE_INKS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "flex h-10 items-center gap-2 text-start text-sm " + (draft.color === item.id ? "font-medium" : "text-muted"),
								onClick: () => setDraft({
									...draft,
									color: item.id
								}),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
									viewBox: "0 0 28 10",
									className: `h-3 w-7 glyph-${item.id}`,
									"aria-hidden": "true",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										d: "M1 6 C 8 2, 16 9, 27 4",
										fill: "none",
										stroke: "currentColor",
										strokeWidth: "1.6",
										strokeLinecap: "round"
									})
								}), item.label]
							}, item.id))
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: "h-11 rounded-md bg-paper px-3 text-sm text-ink disabled:opacity-40",
							disabled: !draft.name.trim(),
							children: "حفظ"
						})
					]
				})
			}) : null
		]
	});
}
var WEEK_DAYS = [
	{
		id: 0,
		short: "سبت",
		name: "السبت"
	},
	{
		id: 1,
		short: "أحد",
		name: "الأحد"
	},
	{
		id: 2,
		short: "إثنين",
		name: "الإثنين"
	},
	{
		id: 3,
		short: "ثلاث",
		name: "الثلاثاء"
	},
	{
		id: 4,
		short: "أربع",
		name: "الأربعاء"
	},
	{
		id: 5,
		short: "خميس",
		name: "الخميس"
	},
	{
		id: 6,
		short: "جمع",
		name: "الجمعة"
	}
];
function hourLabel(hour) {
	const suffix = hour < 12 ? "ص" : "م";
	return `${hour % 12 || 12} ${suffix}`;
}
function taskSpan(task) {
	const span = Number(task.duration ?? 1);
	if (!Number.isFinite(span) || span < .5) return 1;
	return Math.min(24, Math.round(span * 2) / 2);
}
function rangesOverlap(start, span, otherStart, otherSpan) {
	return start < otherStart + otherSpan && otherStart < start + span;
}
function todayIndex() {
	return ((/* @__PURE__ */ new Date()).getDay() + 1) % 7;
}
function Mark({ className = "size-16" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 64 64",
		className,
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "14",
				y: "8",
				width: "36",
				height: "48",
				rx: "2",
				fill: "#fffdf8",
				stroke: "currentColor",
				strokeWidth: "1.4"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M22 20h22M22 28h22M22 36h22M22 44h14",
				stroke: "#c5d4ea",
				strokeWidth: "1"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M22 24h16",
				stroke: "currentColor",
				strokeWidth: "1.4",
				strokeLinecap: "round"
			})
		]
	});
}
function activeTask(tasks) {
	const today = todayIndex();
	const now = /* @__PURE__ */ new Date();
	const current = now.getHours() + now.getMinutes() / 60;
	return tasks.find((task) => task.day === today && !task.done && task.hour <= current && current < task.hour + taskSpan(task)) ?? null;
}
function SessionClock({ task }) {
	const enabled = useStudy((s) => s.settings.sessionTimer);
	const updateTask = useStudy((s) => s.updateTask);
	const [left, setLeft] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!enabled || !task || task.done) {
			setLeft(null);
			return;
		}
		function tick() {
			if (!task || task.day !== todayIndex()) {
				setLeft(null);
				return;
			}
			const now = /* @__PURE__ */ new Date();
			const current = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
			const start = task.hour * 3600;
			const end = start + taskSpan(task) * 3600;
			if (current < start || current >= end) {
				setLeft(null);
				return;
			}
			const remain = Math.max(0, Math.ceil(end - current));
			setLeft(remain);
			if (remain <= 1) updateTask(task.id, { done: true });
		}
		tick();
		const timer = window.setInterval(tick, 1e3);
		return () => window.clearInterval(timer);
	}, [
		enabled,
		task,
		updateTask
	]);
	if (left == null) return null;
	const minutes = Math.floor(left / 60);
	const seconds = left % 60;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "text-sm text-fg",
		children: [
			"باقي ",
			minutes,
			":",
			String(seconds).padStart(2, "0"),
			"، وبعدين الحصة تتعلم خلّصت"
		]
	});
}
function nextTwo(tasks) {
	if (!tasks.length) return [];
	const today = todayIndex();
	const now = /* @__PURE__ */ new Date();
	const current = now.getHours() + now.getMinutes() / 60;
	const rank = (list) => list.map((task) => {
		const day = Number(task.day);
		const hour = Number(task.hour);
		let distance = day - today;
		if (distance < 0 || distance === 0 && hour + taskSpan(task) <= current) distance += 7;
		return {
			task,
			distance,
			hour
		};
	}).sort((a, b) => a.distance - b.distance || a.hour - b.hour);
	const open = tasks.filter((task) => !task.done);
	return rank(open.length ? open : tasks).slice(0, 2).map((item) => item.task);
}
function TodayPane({ onGo, onCourse, onResume }) {
	const tasks = useStudy((s) => s.tasks);
	const notes = useStudy((s) => s.notes);
	const cards = useStudy((s) => s.cards);
	const courses = useStudy((s) => s.courses);
	const settings = useStudy((s) => s.settings);
	const today = todayIndex();
	const upcoming = nextTwo(tasks);
	const classNames = [...new Set(tasks.map((task) => task.title.trim()).filter(Boolean))];
	const focusTitle = upcoming[0]?.title.trim() || classNames[0] || "";
	const matched = courses.find((course) => focusTitle && (course.name.includes(focusTitle) || focusTitle.includes(course.name)));
	const courseLabel = matched?.name || focusTitle;
	const openLeft = tasks.filter((task) => !task.done && !upcoming.some((item) => item.id === task.id)).slice(0, 3);
	const weekAgo = Date.now() - 6048e5;
	const studied = notes.filter((note) => note.updatedAt >= weekAgo).map((note) => note.title || "نوت");
	const done = tasks.filter((task) => task.done).length;
	const hard = cards.filter((card) => card.ease === "hard").length;
	const hardCards = cards.filter((card) => card.ease === "hard").slice(0, 4);
	const live = activeTask(tasks);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "reading w-full px-4 pb-8 md:px-6",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid w-full gap-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm",
						children: [WEEK_DAYS[today].name, live ? ` · دلوقتي ${live.title}` : ""]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SessionClock, { task: live }),
					settings.resumePdf && settings.lastPdf ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "h-11 rounded-md border border-border bg-[var(--color-sheet)] px-4 text-sm font-medium",
						onClick: onResume,
						children: [
							"كمّل ",
							settings.lastPdf.name,
							" · صفحة ",
							settings.lastPdf.page
						]
					}) : null
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 md:grid-cols-2 xl:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "relative flex min-h-72 flex-col rounded-md border border-border bg-[var(--color-sheet)] p-6 text-start",
						onClick: () => onGo("week"),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, {
								className: "size-6",
								"aria-hidden": "true"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "ink-title mt-4 text-2xl font-medium",
								children: "أقرب حصتين"
							}),
							upcoming.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-4 text-sm",
								children: "مفيش حصص جاية."
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-4 flex flex-col gap-3",
								children: upcoming.map((task) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "text-base",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "ink-sub font-medium",
										children: task.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										" ",
										"· ",
										WEEK_DAYS[task.day].name,
										" · ",
										hourLabel(task.hour)
									] })]
								}, task.id))
							}),
							openLeft.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-auto pt-4 text-sm",
								children: ["لسه مخلصتهاش: ", openLeft.map((task) => task.title).join("، ")]
							}) : null
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "relative flex min-h-72 flex-col rounded-md border border-border bg-[var(--color-sheet)] p-6 text-start",
						onClick: () => matched ? onCourse(matched.id) : tasks.length ? onGo("week") : onGo("files"),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
								viewBox: "0 0 24 24",
								className: "absolute top-3 start-3 size-5",
								"aria-hidden": "true",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
									d: "M8 11V7.5a4 4 0 0 1 8 0V16a3 3 0 0 1-6 0V9",
									fill: "none",
									stroke: "currentColor",
									strokeWidth: "1.2"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Folder, {
								className: "size-6",
								"aria-hidden": "true"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "ink-title mt-4 text-2xl font-medium",
								children: "الكورس"
							}),
							courseLabel ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-4 text-base",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ink-sub font-medium",
									children: courseLabel
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-2 block text-sm",
									children: classNames.length ? classNames.slice(0, 4).join("، ") : "من حصص الجدول."
								})]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-4 text-sm",
								children: "لسه مفيش حصص."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "relative flex min-h-72 flex-col rounded-md border border-border bg-[var(--color-sheet)] p-6 text-start",
						onClick: () => onGo("cards"),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, {
								className: "size-6",
								"aria-hidden": "true"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "ink-title mt-4 text-2xl font-medium",
								children: "البطاقات"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-4 text-sm",
								children: hard ? `${hard} بطاقة لسه صعبة.` : "مفيش بطاقة صعبة."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-3 flex flex-col gap-2",
								children: hardCards.map((card) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
									className: "text-sm",
									children: card.front
								}, card.id))
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "relative flex min-h-72 flex-col rounded-md border border-border bg-[var(--color-sheet)] p-6 text-start",
						onClick: () => onGo("notes"),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute inset-y-4 start-3 w-px bg-[var(--color-margin)]" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
								className: "size-6",
								"aria-hidden": "true"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "ink-title mt-4 text-2xl font-medium",
								children: "الملخص"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-4 text-sm",
								children: [
									studied.length ? `اتذاكر: ${studied.slice(0, 4).join("، ")}.` : "مفيش نوت جديد الأسبوع ده.",
									" خلّصت ",
									done,
									" حصة."
								]
							})
						]
					})
				]
			})]
		})
	});
}
var BYDAY = [
	"SA",
	"SU",
	"MO",
	"TU",
	"WE",
	"TH",
	"FR"
];
function pad(value) {
	return String(value).padStart(2, "0");
}
function nextDate(day) {
	const js = day === 0 ? 6 : day - 1;
	const now = /* @__PURE__ */ new Date();
	const delta = (js - now.getDay() + 7) % 7;
	return new Date(now.getFullYear(), now.getMonth(), now.getDate() + delta);
}
function stamp(date, hour, minute = 0) {
	return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(hour)}${pad(minute)}00`;
}
function endStamp(date, startHour, duration) {
	const total = Math.round((startHour + Math.max(.5, duration)) * 60);
	const extraDays = Math.floor(total / 1440);
	const minutes = total % 1440;
	const next = new Date(date);
	next.setDate(next.getDate() + extraDays);
	return stamp(next, Math.floor(minutes / 60), minutes % 60);
}
function escapeIcs(value) {
	return value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}
function tasksToIcs(tasks) {
	return [
		"BEGIN:VCALENDAR",
		"VERSION:2.0",
		"PRODID:-//Kashkool//AR",
		"CALSCALE:GREGORIAN",
		...tasks.map((task) => {
			const date = nextDate(task.day);
			const summary = escapeIcs(task.title);
			const detail = task.detail ? escapeIcs(task.detail) : "";
			return [
				"BEGIN:VEVENT",
				`UID:${task.id}@kashkool`,
				`DTSTART:${stamp(date, task.hour)}`,
				`DTEND:${endStamp(date, task.hour, task.duration ?? 1)}`,
				`RRULE:FREQ=WEEKLY;BYDAY=${BYDAY[task.day]}`,
				`SUMMARY:${summary}`,
				detail ? `DESCRIPTION:${detail}` : "",
				"END:VEVENT"
			].filter(Boolean).join("\r\n");
		}),
		"END:VCALENDAR",
		""
	].join("\r\n");
}
function downloadText(filename, text, mime) {
	const blob = new Blob([text], { type: mime });
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = filename;
	link.click();
	URL.revokeObjectURL(url);
}
var MARGIN = 56;
function wrapLines(ctx, text, maxWidth) {
	const lines = [];
	for (const para of text.split("\n")) {
		if (!para.trim()) {
			lines.push("");
			continue;
		}
		let line = "";
		for (const word of para.split(/\s+/)) {
			const trial = line ? `${line} ${word}` : word;
			if (ctx.measureText(trial).width > maxWidth && line) {
				lines.push(line);
				line = word;
			} else line = trial;
		}
		if (line) lines.push(line);
	}
	return lines;
}
function loadImage(src) {
	return new Promise((resolve, reject) => {
		const image = new Image();
		image.onload = () => resolve(image);
		image.onerror = () => reject(/* @__PURE__ */ new Error("تعذر رسم الصورة"));
		image.src = src;
	});
}
function pageSize(direction) {
	return direction === "landscape" ? {
		width: 1123,
		height: 794
	} : {
		width: 794,
		height: 1123
	};
}
function fontPx(size) {
	if (size === "sm") return 18;
	if (size === "lg") return 26;
	return 22;
}
function paintPaper(ctx, width, height, paper) {
	const theme = THEME_COLORS[normalizePaper(paper)];
	ctx.fillStyle = theme.page;
	ctx.fillRect(0, 0, width, height);
	ctx.lineWidth = 1;
	ctx.strokeStyle = theme.line;
	for (let y = 40; y < height; y += 32) {
		ctx.beginPath();
		ctx.moveTo(0, y);
		ctx.lineTo(width, y);
		ctx.stroke();
	}
	if (normalizePaper(paper) === "margin") {
		ctx.strokeStyle = "#e7b4b0";
		ctx.beginPath();
		ctx.moveTo(width - 48, 0);
		ctx.lineTo(width - 48, height);
		ctx.stroke();
	}
}
async function canvasJpeg(width, height, paper, draw) {
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("تعذر تجهيز الصفحة");
	paintPaper(ctx, width, height, paper);
	ctx.direction = "rtl";
	ctx.textAlign = "right";
	draw(ctx);
	const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", .84));
	if (!blob) throw new Error("تعذر حفظ الصفحة");
	return {
		jpeg: new Uint8Array(await blob.arrayBuffer()),
		width,
		height
	};
}
async function noteToPdf(note, look = {}) {
	await document.fonts.ready;
	const paper = look.paper ?? "lines";
	const theme = THEME_COLORS[normalizePaper(paper)];
	const direction = look.direction ?? "portrait";
	const bodySize = fontPx(look.font ?? "md");
	const { width, height } = pageSize(direction);
	const images = [];
	for (const item of note.images?.slice(0, 4) ?? []) try {
		images.push(await loadImage(item.dataUrl));
	} catch {}
	const measure = document.createElement("canvas").getContext("2d");
	if (!measure) throw new Error("تعذر تجهيز الصفحة");
	measure.font = `400 ${bodySize}px IBM Plex Sans Arabic, sans-serif`;
	const bodyLines = wrapLines(measure, note.body || "", width - 112);
	const pages = [];
	let cursor = 0;
	let imageCursor = 0;
	let first = true;
	while (first || cursor < bodyLines.length || imageCursor < images.length) {
		first = false;
		const start = cursor;
		const startImage = imageCursor;
		pages.push(await canvasJpeg(width, height, paper, (ctx) => {
			let y = MARGIN;
			ctx.fillStyle = theme.title;
			if (pages.length === 0) {
				ctx.font = `600 ${bodySize + 8}px IBM Plex Sans Arabic, sans-serif`;
				ctx.fillText(note.title || "نوت", width - MARGIN, y + bodySize + 8, width - 112);
				y += bodySize + 28;
				ctx.fillStyle = theme.subtitle;
				ctx.font = "400 16px IBM Plex Sans Arabic, sans-serif";
				const when = new Intl.DateTimeFormat("ar-EG", {
					dateStyle: "medium",
					timeStyle: "short"
				}).format(note.updatedAt);
				ctx.fillText(when, width - MARGIN, y);
				y += 36;
			}
			ctx.fillStyle = theme.text;
			ctx.font = `400 ${bodySize}px IBM Plex Sans Arabic, sans-serif`;
			const lineH = bodySize + 12;
			while (cursor < bodyLines.length && y < height - MARGIN - lineH) {
				ctx.fillText(bodyLines[cursor] || " ", width - MARGIN, y, width - 112);
				y += bodyLines[cursor] ? lineH : Math.round(lineH / 2);
				cursor += 1;
			}
			while (imageCursor < images.length && y < height - MARGIN - 180) {
				const image = images[imageCursor];
				const maxW = width - 112;
				const scale = Math.min(maxW / image.width, 220 / image.height, 1);
				const w = image.width * scale;
				const h = image.height * scale;
				ctx.drawImage(image, width - MARGIN - w, y, w, h);
				y += h + 16;
				imageCursor += 1;
			}
		}));
		if (cursor === start && imageCursor === startImage) break;
	}
	return imagesToPdf(pages);
}
function imagesToPdf(pages) {
	const enc = new TextEncoder();
	const objects = [];
	const add = (value) => objects.push(enc.encode(value));
	const kids = pages.map((_, index) => `${3 + index * 3} 0 R`).join(" ");
	add("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
	add(`2 0 obj\n<< /Type /Pages /Count ${pages.length} /Kids [${kids}] >>\nendobj\n`);
	pages.forEach((page, index) => {
		const pageId = 3 + index * 3;
		const pdfW = page.width >= page.height ? 842 : 595;
		const pdfH = page.width >= page.height ? 595 : 842;
		const content = `q\n${pdfW} 0 0 ${pdfH} 0 0 cm\n/Im0 Do\nQ\n`;
		add(`${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pdfW} ${pdfH}] /Contents ${pageId + 1} 0 R /Resources << /XObject << /Im0 ${pageId + 2} 0 R >> >> >>\nendobj\n`);
		add(`${pageId + 1} 0 obj\n<< /Length ${content.length} >>\nstream\n${content}endstream\nendobj\n`);
		const head = enc.encode(`${pageId + 2} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${page.width} /Height ${page.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.jpeg.length} >>\nstream\n`);
		const tail = enc.encode("\nendstream\nendobj\n");
		const bin = new Uint8Array(head.length + page.jpeg.length + tail.length);
		bin.set(head, 0);
		bin.set(page.jpeg, head.length);
		bin.set(tail, head.length + page.jpeg.length);
		objects.push(bin);
	});
	const header = enc.encode("%PDF-1.4\n");
	let offset = header.length;
	const xrefOffsets = objects.map((object) => {
		const at = offset;
		offset += object.length;
		return at;
	});
	let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
	for (const at of xrefOffsets) xref += `${String(at).padStart(10, "0")} 00000 n \n`;
	const trailer = enc.encode(`trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${offset}\n%%EOF`);
	const xrefBytes = enc.encode(xref);
	const out = new Uint8Array(offset + xrefBytes.length + trailer.length);
	out.set(header, 0);
	let cursor = header.length;
	for (const object of objects) {
		out.set(object, cursor);
		cursor += object.length;
	}
	out.set(xrefBytes, cursor);
	out.set(trailer, cursor + xrefBytes.length);
	return out;
}
function downloadBytes(filename, bytes, mime) {
	const blob = new Blob([Uint8Array.from(bytes)], { type: mime });
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = filename;
	link.click();
	URL.revokeObjectURL(url);
}
function safeName(name) {
	return name.replace(/[\\/:*?"<>|]/g, "").trim().slice(0, 40) || "نوت";
}
function NotesPane({ focusId }) {
	const ready = useStudy((s) => s.ready);
	const notes = useStudy((s) => s.notes);
	const updateNote = useStudy((s) => s.updateNote);
	const deleteNote = useStudy((s) => s.deleteNote);
	const addNote = useStudy((s) => s.addNote);
	const [openId, setOpenId] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)("");
	const [afterSheet, setAfterSheet] = (0, import_react.useState)(null);
	const note = notes.find((item) => item.id === openId) ?? null;
	const sorted = [...notes].sort((a, b) => b.updatedAt - a.updatedAt);
	(0, import_react.useEffect)(() => {
		if (focusId) setOpenId(focusId);
	}, [focusId]);
	async function exportPdf() {
		if (!note) return;
		setError("");
		try {
			const settings = useStudy.getState().settings;
			const bytes = await noteToPdf(note, {
				paper: settings.paperStyle,
				ink: settings.ink,
				direction: settings.sheetDirection,
				font: settings.font
			});
			downloadBytes(`${safeName(note.title)}.pdf`, bytes, "application/pdf");
		} catch (err) {
			setError(err instanceof Error ? err.message : "تعذر تصدير PDF.");
		}
	}
	async function addImage(file) {
		if (!note || !file) return;
		try {
			const dataUrl = await compressImage(file);
			const images = [...note.images ?? [], {
				id: crypto.randomUUID(),
				dataUrl
			}].slice(0, 4);
			updateNote(note.id, { images });
		} catch (err) {
			setError(err instanceof Error ? err.message : "تعذر إضافة الصورة.");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "reading flex min-h-0 min-w-0 flex-1 flex-col lg:flex-row",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "flex min-h-0 w-full flex-col border-border lg:w-80 lg:border-e " + (note ? "hidden lg:flex" : "flex"),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "bar-row safe-top border-b border-border px-4 py-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm",
						children: "نوتس"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "ink-title text-2xl font-semibold",
						children: "مذكراتي"
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "h-11 rounded-xl bg-paper px-4 text-sm font-medium text-ink",
						onClick: () => setAfterSheet("new"),
						children: "نوت جديد"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-h-0 flex-1 overflow-y-auto p-3",
					children: [sorted.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "px-2 py-8 text-sm text-muted",
						children: "لسه مفيش نوتس. احفظ شرح من الشات، أو ابدأ نوت من هنا."
					}) : null, sorted.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "mb-2 w-full rounded-sm border px-3 py-3 text-start " + (item.id === openId ? "border-fg bg-[var(--color-sheet)]" : "border-border"),
						onClick: () => setOpenId(item.id),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ink-sub block truncate font-medium",
							children: item.title || "بدون عنوان"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-1 block text-xs",
							children: ready ? new Intl.DateTimeFormat("ar-EG", {
								day: "numeric",
								month: "short",
								hour: "2-digit",
								minute: "2-digit"
							}).format(item.updatedAt) : ""
						})]
					}, item.id))]
				})]
			}),
			note ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "flex min-h-0 min-w-0 flex-1 flex-col",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "bar-row border-b border-border px-3 py-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "h-11 px-2 text-sm lg:hidden",
							onClick: () => setOpenId(null),
							children: "رجوع"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted",
							children: ready ? new Intl.DateTimeFormat("ar-EG", {
								dateStyle: "medium",
								timeStyle: "short"
							}).format(note.updatedAt) : ""
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "h-11 rounded-xl border border-border px-3 text-sm",
							onClick: () => downloadText(`${safeName(note.title)}.txt`, `${note.title}\n\n${note.body}`, "text/plain"),
							children: "تصدير نص"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "h-11 rounded-md border border-border px-3 text-sm",
							onClick: () => setAfterSheet("pdf"),
							children: "تصدير PDF"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDelete, {
							label: "امسح النوت",
							onDelete: () => {
								deleteNote(note.id);
								setOpenId(null);
							}
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "note-sheet min-h-0 flex-1 overflow-y-auto px-4 py-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: note.title,
							onChange: (event) => updateNote(note.id, { title: event.target.value }),
							"aria-label": "عنوان النوت",
							className: "ink-title w-full bg-transparent text-3xl outline-none"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							value: note.body,
							onChange: (event) => updateNote(note.id, { body: event.target.value }),
							"aria-label": "نص النوت",
							placeholder: "اكتب المذاكرة هنا",
							className: "ink-copy mt-4 min-h-64 w-full resize-y bg-transparent text-base outline-none"
						}),
						note.images?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4 flex flex-wrap gap-3",
							children: note.images.map((image) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: image.dataUrl,
									alt: "",
									className: "h-36 rounded-2xl object-cover"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "absolute top-1 start-1 inline-flex h-8 w-8 items-center justify-center rounded-full bg-paper text-ink",
									"aria-label": "شيل الصورة",
									onClick: () => updateNote(note.id, { images: note.images?.filter((item) => item.id !== image.id) }),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3.5" })
								})]
							}, image.id))
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "mt-4 inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-border px-3 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, {
									className: "size-4",
									"aria-hidden": "true"
								}),
								"أضف صورة",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "file",
									accept: "image/*",
									className: "sr-only",
									onChange: (event) => {
										addImage(event.target.files?.[0]);
										event.target.value = "";
									}
								})
							]
						}),
						error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm text-danger",
							children: error
						}) : null
					]
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "hidden flex-1 items-center justify-center text-muted lg:flex",
				children: "اختار نوت من القائمة."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetGate, {
				open: afterSheet !== null,
				confirmLabel: afterSheet === "pdf" ? "نزّل" : "احفظ",
				onClose: () => setAfterSheet(null),
				onConfirm: () => {
					const kind = afterSheet;
					setAfterSheet(null);
					if (kind === "new") {
						const id = addNote("نوت جديد", "");
						if (id) setOpenId(id);
						return;
					}
					if (kind === "pdf") exportPdf();
				}
			})
		]
	});
}
function SummaryPane() {
	const notes = useStudy((s) => s.notes);
	const tasks = useStudy((s) => s.tasks);
	const cards = useStudy((s) => s.cards);
	const weekAgo = Date.now() - 6048e5;
	const studied = [...notes.filter((note) => note.updatedAt >= weekAgo).map((note) => note.title || "نوت"), ...tasks.filter((task) => task.done).map((task) => task.title)];
	const postponed = tasks.filter((task) => !task.done);
	const hard = cards.filter((card) => card.ease === "hard");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "reading h-full min-h-0 w-full flex-1 overflow-y-auto bg-bg px-4 py-5 md:px-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "flex items-center gap-2 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, {
					className: "size-4",
					"aria-hidden": "true"
				}), "ورقة الأسبوع"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "ink-title mt-1 text-3xl font-semibold",
				children: "ملخص الأسبوع"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm",
				children: "اللي اتذاكر، واللي اتأجل، والبطاقات الصعبة. الجدول نفسه للبلوكات بس."
			})
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-5 grid w-full gap-4 md:grid-cols-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "flex min-h-72 flex-col rounded-md border border-border bg-[var(--color-sheet)] p-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "ink-title text-2xl font-medium",
							children: "اتذاكر"
						}),
						studied.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-4 text-sm",
							children: "لسه مفيش حاجة متسجلة الأسبوع ده."
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-4 flex flex-col gap-2",
							children: studied.slice(0, 12).map((title, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "text-sm",
								children: title
							}, `${title}-${index}`))
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "flex min-h-72 flex-col rounded-md border border-border bg-[var(--color-sheet)] p-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "ink-title text-2xl font-medium",
							children: "اتأجل"
						}),
						postponed.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-4 text-sm",
							children: "مفيش حاجة متأجلة في الجدول."
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-4 flex flex-col gap-2",
							children: postponed.slice(0, 12).map((task) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ink-sub",
									children: task.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									" · ",
									WEEK_DAYS[task.day].name,
									" · ",
									hourLabel(task.hour)
								] })]
							}, task.id))
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "relative flex min-h-72 flex-col rounded-md border border-border bg-[var(--color-sheet)] p-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute inset-y-4 start-3 w-px bg-[var(--color-margin)]" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "ink-title text-2xl font-medium",
							children: "بطاقات صعبة"
						}),
						hard.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-4 text-sm",
							children: "مفيش بطاقة متعلمة صعبة."
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-4 flex flex-col gap-3",
							children: hard.slice(0, 8).map((card) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ink-sub font-medium",
									children: card.front
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-1 block",
									children: card.back
								})]
							}, card.id))
						})
					]
				})
			]
		})]
	});
}
function asNote(value) {
	if (!value || typeof value !== "object") return null;
	const note = value;
	if (typeof note.title !== "string" || typeof note.body !== "string") return null;
	return {
		id: typeof note.id === "string" ? note.id : crypto.randomUUID(),
		title: note.title.slice(0, 200),
		body: note.body.slice(0, 2e4),
		images: Array.isArray(note.images) ? note.images.slice(0, 4) : [],
		createdAt: Number(note.createdAt) || Date.now(),
		updatedAt: Number(note.updatedAt) || Date.now()
	};
}
function asTask(value) {
	if (!value || typeof value !== "object") return null;
	const task = value;
	if (typeof task.title !== "string" || task.day < 0 || task.day > 6) return null;
	return {
		id: typeof task.id === "string" ? task.id : crypto.randomUUID(),
		day: task.day,
		hour: Math.max(0, Math.min(23, Number(task.hour) || 0)),
		duration: Math.max(.5, Math.min(24, Number(task.duration) || 1)),
		title: task.title.slice(0, 80),
		detail: typeof task.detail === "string" ? task.detail.slice(0, 200) : "",
		color: task.color || "sage",
		icon: task.icon || "book",
		done: !!task.done
	};
}
function asCard(value) {
	if (!value || typeof value !== "object") return null;
	const card = value;
	if (typeof card.front !== "string" || typeof card.back !== "string") return null;
	return {
		id: typeof card.id === "string" ? card.id : crypto.randomUUID(),
		front: card.front.slice(0, 500),
		back: card.back.slice(0, 1e3),
		ease: card.ease === "easy" || card.ease === "hard" ? card.ease : "new",
		createdAt: Number(card.createdAt) || Date.now(),
		courseId: typeof card.courseId === "string" ? card.courseId : void 0,
		fileId: typeof card.fileId === "string" ? card.fileId : void 0
	};
}
var DRAWING_KINDS = /* @__PURE__ */ new Set([
	"table",
	"chart",
	"diagram",
	"timeline",
	"tree",
	"illustration"
]);
function asImage(value) {
	if (!value || typeof value !== "object") return null;
	const image = value;
	if (typeof image.dataUrl !== "string" || image.dataUrl.length > 9e5) return null;
	return {
		id: typeof image.id === "string" ? image.id : crypto.randomUUID(),
		dataUrl: image.dataUrl
	};
}
function asMessage(value) {
	if (!value || typeof value !== "object") return null;
	const message = value;
	if (message.role !== "user" && message.role !== "assistant" || typeof message.text !== "string") return null;
	const images = Array.isArray(message.images) ? message.images.map(asImage).filter((item) => item !== null).slice(0, 4) : void 0;
	return {
		id: typeof message.id === "string" ? message.id : crypto.randomUUID(),
		role: message.role,
		text: message.text.slice(0, 2e4),
		createdAt: Number(message.createdAt) || Date.now(),
		images: images?.length ? images : void 0,
		fileName: typeof message.fileName === "string" ? message.fileName.slice(0, 180) : void 0,
		extracted: typeof message.extracted === "string" ? message.extracted.slice(0, 2e4) : void 0,
		translation: typeof message.translation === "string" ? message.translation.slice(0, 2e4) : void 0,
		unclear: message.unclear ? true : void 0
	};
}
function asConversation(value) {
	if (!value || typeof value !== "object") return null;
	const chat = value;
	if (!Array.isArray(chat.messages)) return null;
	return {
		id: typeof chat.id === "string" ? chat.id : crypto.randomUUID(),
		title: typeof chat.title === "string" ? chat.title.slice(0, 120) : "محادثة",
		updatedAt: Number(chat.updatedAt) || Date.now(),
		messages: chat.messages.slice(0, 80).map(asMessage).filter((item) => item !== null)
	};
}
function asCourse(value) {
	if (!value || typeof value !== "object") return null;
	const course = value;
	if (typeof course.name !== "string") return null;
	const marks = /* @__PURE__ */ new Set([
		"auto",
		"mortar",
		"heart",
		"lung",
		"molecule",
		"letter"
	]);
	const inks = /* @__PURE__ */ new Set([
		"navy",
		"brown",
		"blue",
		"red"
	]);
	const mark = typeof course.mark === "string" && marks.has(course.mark) && course.mark !== "auto" ? course.mark : void 0;
	const color = typeof course.color === "string" && inks.has(course.color) ? course.color : void 0;
	return {
		id: typeof course.id === "string" ? course.id : crypto.randomUUID(),
		name: course.name.slice(0, 40),
		createdAt: Number(course.createdAt) || Date.now(),
		mark,
		color
	};
}
function asDrawing(value) {
	if (!value || typeof value !== "object") return null;
	const drawing = value;
	if (typeof drawing.title !== "string" || typeof drawing.svg !== "string" || !DRAWING_KINDS.has(drawing.kind)) return null;
	return {
		id: typeof drawing.id === "string" ? drawing.id : crypto.randomUUID(),
		title: drawing.title.slice(0, 120),
		kind: drawing.kind,
		svg: drawing.svg.slice(0, 2e5),
		courseId: typeof drawing.courseId === "string" ? drawing.courseId : void 0,
		fileId: typeof drawing.fileId === "string" ? drawing.fileId : void 0,
		createdAt: Number(drawing.createdAt) || Date.now()
	};
}
var TOGGLES = [
	[
		"sessionTimer",
		"مؤقت الحصة",
		Timer
	],
	[
		"hardPrompt",
		"سؤال من البطاقات الصعبة",
		Layers
	],
	[
		"pinCourse",
		"تثبيت كورس",
		Pin
	],
	[
		"autoNight",
		"ليلي تلقائي",
		Moon
	],
	[
		"resumePdf",
		"اختصار كمّل",
		Bookmark
	]
];
function SettingsDialog({ onClose }) {
	const settings = useStudy((s) => s.settings);
	const setSettings = useStudy((s) => s.setSettings);
	const importBackup = useStudy((s) => s.importBackup);
	const fileRef = (0, import_react.useRef)(null);
	const [backupNote, setBackupNote] = (0, import_react.useState)("");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-[60] overflow-y-auto bg-fg/20 p-4",
		onClick: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "read-plain mx-auto flex min-h-full max-w-5xl flex-col items-center gap-6 rounded-sm border border-border px-4 py-6",
			role: "dialog",
			"aria-label": "تخصيص",
			onClick: (event) => event.stopPropagation(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex w-full items-center justify-end",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "inline-flex size-11 items-center justify-center",
						"aria-label": "اقفل",
						onClick: onClose,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
							className: "size-5",
							"aria-hidden": "true"
						})
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaperSamples, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-center gap-2",
					children: [
						TOGGLES.map(([key, label, Icon]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": label,
							"aria-pressed": settings[key],
							className: "inline-flex size-11 items-center justify-center rounded-sm border " + (settings[key] ? "border-fg text-fg" : "border-border text-muted"),
							onClick: () => setSettings({ [key]: !settings[key] }),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
								className: "size-5",
								"aria-hidden": "true"
							})
						}, key)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": "نزّل النسخة",
							className: "inline-flex size-11 items-center justify-center rounded-sm border border-border",
							onClick: () => {
								const state = useStudy.getState();
								downloadText("kashkool-backup.json", JSON.stringify({
									kind: "kashkool-backup",
									version: 2,
									notes: state.notes,
									tasks: state.tasks,
									cards: state.cards,
									conversations: state.conversations,
									courses: state.courses,
									drawings: state.drawings,
									weekNote: state.settings.weekNote ?? ""
								}), "application/json");
								setBackupNote("اتحمّلت النسخة الاحتياطية.");
							},
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
								className: "size-5",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": "رجّع النسخة",
							className: "inline-flex size-11 items-center justify-center rounded-sm border border-border",
							onClick: () => fileRef.current?.click(),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, {
								className: "size-5",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							ref: fileRef,
							type: "file",
							accept: "application/json,.json",
							className: "sr-only",
							onChange: (event) => {
								const file = event.target.files?.[0];
								event.target.value = "";
								if (!file) return;
								file.text().then((text) => {
									try {
										const data = JSON.parse(text);
										if (data.kind !== "kashkool-backup" || !Array.isArray(data.notes) || !Array.isArray(data.tasks) || !Array.isArray(data.cards)) {
											setBackupNote("الملف مش نسخة كشكول.");
											return;
										}
										importBackup({
											notes: data.notes.map(asNote).filter((item) => item !== null),
											tasks: data.tasks.map(asTask).filter((item) => item !== null),
											cards: data.cards.map(asCard).filter((item) => item !== null),
											conversations: Array.isArray(data.conversations) ? data.conversations.map(asConversation).filter((item) => item !== null) : void 0,
											courses: Array.isArray(data.courses) ? data.courses.map(asCourse).filter((item) => item !== null) : void 0,
											drawings: Array.isArray(data.drawings) ? data.drawings.map(asDrawing).filter((item) => item !== null) : void 0
										});
										if (typeof data.weekNote === "string") setSettings({ weekNote: data.weekNote.slice(0, 2e3) });
										setBackupNote("رجّعت النسخة الاحتياطية.");
									} catch {
										setBackupNote("الملف مش سليم.");
									}
								});
							}
						})
					]
				}),
				backupNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: backupNote
				}) : null
			]
		})
	});
}
var DIGITS = "٠١٢٣٤٥٦٧٨٩";
var COLORS = [
	"sage",
	"clay",
	"slate",
	"honey",
	"dusk"
];
function digits(text) {
	return text.replace(/[٠-٩]/g, (digit) => String(DIGITS.indexOf(digit)));
}
function nextDay(day) {
	return (day + 1) % 7;
}
function iconOf(title) {
	if (/نوم/.test(title)) return "coffee";
	if (/رياض/.test(title)) return "sport";
	if (/كيم/.test(title)) return "lab";
	if (/فيز|أحيا|احيا/.test(title)) return "atom";
	if (/ريض/.test(title)) return "calc";
	return "book";
}
function slotsFrom(tasks, moves) {
	return tasks.map((task) => {
		const move = moves.find((item) => item.id === task.id);
		return {
			id: task.id,
			day: move?.day ?? task.day,
			hour: move?.hour ?? task.hour,
			duration: taskSpan(task),
			title: task.title
		};
	});
}
function hits(day, hour, duration, busy, ignore) {
	return busy.some((item) => item.id !== ignore && item.day === day && rangesOverlap(hour, duration, item.hour, item.duration));
}
function freeHour(day, duration, from, busy, ignore) {
	const start = Math.max(0, Math.floor(from));
	for (let hour = start; hour + duration <= 24; hour += 1) if (!hits(day, hour, duration, busy, ignore)) return hour;
	return null;
}
function pushAdd(adds, busy, task) {
	adds.push(task);
	busy.push({
		id: `new-${busy.length}`,
		day: task.day,
		hour: task.hour,
		duration: taskSpan(task),
		title: task.title
	});
}
function talkSchedule(text, tasks, now = /* @__PURE__ */ new Date()) {
	const raw = digits(text).replace(/\s+/g, " ").trim();
	const today = todayIndexFrom(now);
	const assumptions = [];
	const adds = [];
	const moves = [];
	const busy = slotsFrom(tasks, moves);
	let color = 0;
	const postpone = raw.match(/(?:أجّ?ل|اجل|أخر|اخر)\s+(?:ال)?(\S+?)(?:\s|$)(?:ل\s*)?(?:بكرة|بكره|الغد|غد)/);
	const extra = raw.match(/(?:زوّ?د|زود|ضيف|أضف|اضف)\s+(.+?)\s+(?:الساعة|الساعه|ساعة)\s*(\d{1,2})/);
	const counted = [...raw.matchAll(/(\d+)\s*(كيمياء|كيميا|فيزياء|أحياء|احياء|رياضيات|رياضة)(\s*باب\s*[^\s،,.]*)?/g)];
	const bare = counted.length ? [] : [
		"كيمياء",
		"فيزياء",
		"أحياء",
		"احياء",
		"رياضيات",
		"رياضة"
	].filter((name) => raw.includes(name) && !(name === "احياء" && raw.includes("أحياء")));
	const planning = counted.length > 0 || bare.length > 0 || /نوم|هنام|أنام|انام|أظبط نوم|اظبط نوم/.test(raw);
	if ((postpone || extra) && !planning) {
		if (postpone) {
			const stem = postpone[1].replace(/^ال/, "");
			const found = tasks.filter((task) => task.title.includes(stem) || stem.includes(task.title.replace(/^ال/, "")));
			if (!found.length) return {
				adds,
				moves,
				assumptions,
				sentence: `مش لاقي ${stem} في الجدول.`
			};
			for (const task of found) {
				const day = nextDay(task.day);
				const duration = taskSpan(task);
				const hour = freeHour(day, duration, task.hour, busy, task.id) ?? freeHour(day, duration, 8, busy, task.id);
				if (hour == null) {
					assumptions.push(`${task.title}: بكرة مليان`);
					continue;
				}
				moves.push({
					id: task.id,
					day,
					hour
				});
				const slot = busy.find((item) => item.id === task.id);
				if (slot) {
					slot.day = day;
					slot.hour = hour;
				}
			}
		}
		if (extra) {
			let hour = Number(extra[2]);
			const title = extra[1].replace(/^ال/, "").trim();
			if (!/صبح|صباح|مساء|عصر|ليل|\sص\s|\sم\s/.test(raw) && hour > 0 && hour < 8) {
				assumptions.push(`افترضت ${hour} العصر`);
				hour += 12;
			}
			if (hour === 12 && /ليل/.test(raw)) hour = 0;
			hour = Math.min(23, Math.max(0, hour));
			const duration = 1;
			const day = today;
			const spot = hits(day, hour, duration, busy) ? freeHour(day, duration, hour, busy) : hour;
			if (spot == null) assumptions.push(`${title}: النهاردة مليانة`);
			else {
				if (spot !== hour) assumptions.push(`${title}: اتزحزحت عشان مفيش تعارض`);
				pushAdd(adds, busy, {
					day,
					hour: spot,
					duration,
					title,
					detail: assumptions.at(-1) ?? "",
					color: /رياض/.test(title) ? "honey" : COLORS[color++ % COLORS.length],
					icon: iconOf(title),
					done: false
				});
			}
		}
		return {
			adds,
			moves,
			assumptions,
			sentence: [postpone ? `أجلت ${postpone[1].replace(/^ال/, "")} لبكرة` : "", extra ? `زودت ${extra[1].trim()}` : ""].filter(Boolean).join("، ") || "اتعدل الجدول."
		};
	}
	if (!planning) return {
		adds,
		moves,
		assumptions,
		sentence: "مقدرتش أحط بلوكات من الكلام ده. كمّل وقول المواد أو عدّل بلوك موجود."
	};
	const subjects = counted.length ? counted.map((match) => ({
		title: `${match[2]}${match[3] ?? ""}`.replace(/\s+/g, " ").trim(),
		duration: Math.min(8, Math.max(1, Number(match[1])))
	})) : bare.map((name) => ({
		title: name === "كيمياء" ? "كيميا" : name === "احياء" ? "أحياء" : name,
		duration: 2
	}));
	if (!counted.length && subjects.length) assumptions.push("افترضت ساعتين لكل مادة");
	const wakeMatch = raw.match(/(?:لـ|ل|حتى)\s*(\d{1,2})\s*(?:الصبح|صباح)/);
	const wake = wakeMatch ? Math.min(11, Math.max(5, Number(wakeMatch[1]))) : 8;
	if (!wakeMatch && /نوم|هنام|أنام|انام|أظبط نوم|اظبط نوم/.test(raw)) assumptions.push("افترضت النوم لحد 8 الصبح");
	const bedMatch = raw.match(/(?:هنام|أنام|انام)(?:\s+الساعة|\s+ساعة)?\s*(\d{1,2})/);
	let bed = 0;
	if (bedMatch) {
		const face = Number(bedMatch[1]);
		bed = face === 12 || face === 0 ? 0 : face >= 8 ? face : face + 12;
		if (face === 12) bed = 0;
	} else if (/(?:هنام|أنام|انام|أظبط نوم|اظبط نوم|النوم)/.test(raw)) {
		bed = 0;
		assumptions.push("افترضت النوم من 12 بالليل");
	}
	const nowHour = now.getHours();
	const sleepDay = bed === 0 && nowHour >= wake ? nextDay(today) : today;
	const studyDay = sleepDay;
	const open = subjects[0];
	if (open && nowHour >= wake && nowHour < 23) {
		const duration = Math.min(2, open.duration, 24 - nowHour);
		const spot = freeHour(today, duration, nowHour, busy);
		if (spot != null) {
			assumptions.push("بلوك دلوقتي ساعتين للمادة المفتوحة");
			pushAdd(adds, busy, {
				day: today,
				hour: spot,
				duration,
				title: open.title,
				detail: "دلوقتي",
				color: "honey",
				icon: iconOf(open.title),
				done: false
			});
		}
	}
	if (/نوم|هنام|أنام|انام/.test(raw)) {
		const duration = bed === 0 ? wake : Math.min(10, (wake + 24 - bed) % 24 || wake);
		const hour = bed === 0 ? 0 : bed;
		const day = bed === 0 ? sleepDay : today;
		const span = bed === 0 ? wake : Math.min(duration, 24 - hour);
		if (!hits(day, hour, span, busy)) pushAdd(adds, busy, {
			day,
			hour,
			duration: span,
			title: "نوم",
			detail: `لحد ${wake} الصبح`,
			color: "dusk",
			icon: "coffee",
			done: false
		});
		if (bed !== 0 && hour + span < 24 && wake > 0) {
			const morning = wake;
			if (!hits(sleepDay, 0, morning, busy)) pushAdd(adds, busy, {
				day: nextDay(today),
				hour: 0,
				duration: morning,
				title: "نوم",
				detail: "تكملة النوم",
				color: "dusk",
				icon: "coffee",
				done: false
			});
		}
	}
	let cursor = wake;
	let day = studyDay;
	for (const subject of subjects) {
		let left = subject.duration;
		let hops = 0;
		while (left > 0 && hops < 8) {
			if (cursor >= 22) {
				day = nextDay(day);
				cursor = wake;
				hops += 1;
				assumptions.push(`${subject.title}: كملت في اليوم اللي بعده`);
			}
			const duration = Math.min(left, 22 - cursor);
			if (duration <= 0) {
				day = nextDay(day);
				cursor = wake;
				hops += 1;
				continue;
			}
			const spot = freeHour(day, duration, cursor, busy);
			if (spot == null) {
				day = nextDay(day);
				cursor = wake;
				hops += 1;
				assumptions.push(`${subject.title}: اليوم مليان، نقلتها لليوم اللي بعده`);
				continue;
			}
			if (spot !== cursor) assumptions.push(`${subject.title}: اتزحزحت عشان مفيش تعارض`);
			pushAdd(adds, busy, {
				day,
				hour: spot,
				duration,
				title: subject.title,
				detail: "بعد الصحيان",
				color: COLORS[color++ % COLORS.length],
				icon: iconOf(subject.title),
				done: false
			});
			left -= duration;
			cursor = spot + duration;
		}
	}
	const names = subjects.map((subject) => subject.title).join(" و");
	return {
		adds,
		moves,
		assumptions,
		sentence: open ? `دلوقتي ${open.title}، بعدين نام، وبعد الصحيان ${names}.` : "حطيت بلوك النوم."
	};
}
function todayIndexFrom(now) {
	return (now.getDay() + 1) % 7;
}
var ICONS = /* @__PURE__ */ new Set([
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
	"law"
]);
function applySpokenPlan(plan, tasks) {
	const assumptions = [...plan.assumptions];
	const adds = [];
	const moves = [];
	const removes = [];
	const busy = slotsFrom(tasks, moves);
	let color = 0;
	for (const name of plan.removes) {
		const stem = name.replace(/^ال/, "");
		for (const task of tasks) if (task.title.includes(stem) || stem.includes(task.title)) removes.push(task.id);
	}
	for (const move of plan.moves) {
		const stem = move.match.replace(/^ال/, "");
		const found = tasks.filter((task) => !removes.includes(task.id) && (task.title.includes(stem) || stem.includes(task.title)));
		for (const task of found) {
			const duration = taskSpan(task);
			const day = move.day;
			const spot = hits(day, move.hour, duration, busy, task.id) ? freeHour(day, duration, move.hour, busy, task.id) : move.hour;
			if (spot == null) {
				assumptions.push(`${task.title}: اليوم ده مليان`);
				continue;
			}
			if (spot !== move.hour) assumptions.push(`${task.title}: اتزحزحت عشان مفيش تعارض`);
			moves.push({
				id: task.id,
				day,
				hour: spot
			});
			const slot = busy.find((item) => item.id === task.id);
			if (slot) {
				slot.day = day;
				slot.hour = spot;
			}
		}
	}
	for (const add of plan.adds) {
		const title = add.title.trim();
		if (!title) continue;
		if (tasks.some((task) => task.title === title && task.day === add.day && task.hour === add.hour)) continue;
		const duration = Math.min(8, Math.max(1, add.duration));
		const day = add.day;
		const spot = hits(day, add.hour, duration, busy) ? freeHour(day, duration, add.hour, busy) : add.hour;
		if (spot == null) {
			assumptions.push(`${title}: مفيش مكان من غير تعارض`);
			continue;
		}
		if (spot !== add.hour) assumptions.push(`${title}: اتزحزحت عشان مفيش تعارض`);
		const icon = ICONS.has(add.icon) ? add.icon : iconOf(title);
		pushAdd(adds, busy, {
			day,
			hour: spot,
			duration,
			title,
			detail: add.detail,
			color: /نوم/.test(title) ? "dusk" : add.detail === "دلوقتي" ? "honey" : COLORS[color++ % COLORS.length],
			icon,
			done: false
		});
	}
	return {
		adds,
		moves,
		removes,
		assumptions,
		sentence: plan.sentence
	};
}
var transcribeStudy = createServerFn({ method: "POST" }).validator((input) => {
	if (!input || typeof input !== "object") throw new Error("التسجيل مش واضح.");
	const raw = input;
	if (typeof raw.audio !== "string" || raw.audio.length < 80 || raw.audio.length > 6e6) throw new Error("التسجيل قصير أو طويل أوي.");
	const mime = typeof raw.mime === "string" && raw.mime.startsWith("audio/") ? raw.mime : "audio/webm";
	return {
		audio: raw.audio,
		mime
	};
}).handler(createSsrRpc("4ad8932516da55ff7a60b57e769b191efd3cdcd7ead3dd0023509362d931b1d1"));
var HOURS = Array.from({ length: 24 }, (_, hour) => hour);
function hourTick(hour) {
	if (hour === 0) return "12ص";
	if (hour < 12) return String(hour);
	if (hour === 12) return "12م";
	if (hour === 23) return "11م";
	return String(hour - 12);
}
function columnOf(hour) {
	return 24 - hour;
}
function lanesFor(dayTasks) {
	const sorted = [...dayTasks].sort((a, b) => a.hour - b.hour || a.title.localeCompare(b.title, "ar"));
	const ends = [];
	return {
		placed: sorted.map((task) => {
			const start = task.hour;
			const end = start + taskSpan(task);
			let lane = ends.findIndex((until) => until <= start + .001);
			if (lane < 0) {
				lane = ends.length;
				ends.push(end);
			} else ends[lane] = end;
			return {
				task,
				lane
			};
		}),
		count: Math.max(1, ends.length)
	};
}
function overlapNote(list) {
	for (const day of WEEK_DAYS) {
		const tasks = list.filter((task) => task.day === day.id);
		for (let index = 0; index < tasks.length; index += 1) for (let other = index + 1; other < tasks.length; other += 1) if (rangesOverlap(tasks[index].hour, taskSpan(tasks[index]), tasks[other].hour, taskSpan(tasks[other]))) return `في تعارض: «${tasks[index].title}» و«${tasks[other].title}» · ${day.name}`;
	}
	return "";
}
function WeekBoard({ focusTaskId, onOpenSummary }) {
	const tasks = useStudy((s) => s.tasks);
	const addTask = useStudy((s) => s.addTask);
	const updateTask = useStudy((s) => s.updateTask);
	const deleteTask = useStudy((s) => s.deleteTask);
	const savedNote = useStudy((s) => s.settings.weekNote ?? "");
	const setSettings = useStudy((s) => s.setSettings);
	const [day, setDay] = (0, import_react.useState)(0);
	const [today, setToday] = (0, import_react.useState)(null);
	const [editor, setEditor] = (0, import_react.useState)(null);
	const [picked, setPicked] = (0, import_react.useState)(null);
	const [menuAt, setMenuAt] = (0, import_react.useState)(null);
	const [planOpen, setPlanOpen] = (0, import_react.useState)(false);
	const [toolsOpen, setToolsOpen] = (0, import_react.useState)(false);
	const [afterSheet, setAfterSheet] = (0, import_react.useState)(null);
	const sheetRef = (0, import_react.useRef)(null);
	const plusRef = (0, import_react.useRef)(null);
	const [drag, setDrag] = (0, import_react.useState)(null);
	const [nudge, setNudge] = (0, import_react.useState)(null);
	const [copyDay, setCopyDay] = (0, import_react.useState)(1);
	const [note, setNote] = (0, import_react.useState)(savedNote);
	const [lines, setLines] = (0, import_react.useState)([]);
	const [draft, setDraft] = (0, import_react.useState)("");
	const [listening, setListening] = (0, import_react.useState)(false);
	const [arranging, setArranging] = (0, import_react.useState)(false);
	const [hearing, setHearing] = (0, import_react.useState)("");
	const scroller = (0, import_react.useRef)(null);
	const heard = (0, import_react.useRef)("");
	const recorder = (0, import_react.useRef)(null);
	const chunks = (0, import_react.useRef)([]);
	const arrangingRef = (0, import_react.useRef)(false);
	const hearer = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		setNote(savedNote);
	}, [savedNote]);
	(0, import_react.useEffect)(() => {
		const now = todayIndex();
		setToday(now);
		setDay(now);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!focusTaskId) return;
		const task = tasks.find((item) => item.id === focusTaskId);
		if (!task) return;
		setDay(task.day);
		scroller.current?.querySelector(`[data-day-row="${task.day}"]`)?.scrollIntoView({
			block: "nearest",
			inline: "nearest"
		});
	}, [focusTaskId, tasks]);
	const editing = tasks.find((task) => task.id === editor?.id) ?? null;
	function slotWidth() {
		return (scroller.current?.querySelector("[data-hour='0']"))?.getBoundingClientRect().width || 40;
	}
	function finishDrag(next) {
		const hour = Math.min(next.anchor, next.current);
		const duration = Math.abs(next.current - next.anchor) + 1;
		const id = crypto.randomUUID();
		const color = [
			"ink",
			"clay",
			"slate"
		][tasks.length % 3];
		addTask({
			id,
			day: next.day,
			hour,
			duration,
			title: "حصة جديدة",
			detail: "",
			color,
			icon: "book",
			done: false
		});
		setPicked(id);
	}
	function saveEditor() {
		if (!editor) return;
		const title = editor.title.trim();
		if (!title) return;
		updateTask(editor.id, {
			title,
			detail: editor.detail.trim(),
			color: editor.color,
			icon: editor.icon,
			done: editor.done
		});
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
			done: false
		});
		setDay(copyDay);
	}
	async function arrange(text) {
		const clean = text.trim();
		if (!clean || arrangingRef.current) return;
		arrangingRef.current = true;
		setArranging(true);
		setDraft("");
		const history = [...lines.slice(-5), {
			role: "user",
			text: clean
		}];
		setLines(history);
		const now = /* @__PURE__ */ new Date();
		const tasksNow = useStudy.getState().tasks;
		const todayNow = todayIndex();
		const context = `النهاردة ${WEEK_DAYS[todayNow].name} ورقمه ${todayNow}. الساعة الآن ${now.getHours()}.
المهام الحالية:
${tasksNow.map((task) => `- ${task.title} | يوم ${task.day} | ساعة ${task.hour} | مدة ${taskSpan(task)}`).join("\n") || "مفيش"}
كلام الطالب: ${clean}`;
		let result = talkSchedule(clean, tasksNow, now);
		try {
			const answer = await askStudy({ data: {
				mode: "plan",
				messages: [...history.slice(0, -1), {
					role: "user",
					text: context
				}],
				images: []
			} });
			if (answer.ok && answer.plan) result = applySpokenPlan(answer.plan, tasksNow);
			else if (answer.ok && answer.text && !result.adds.length && !result.moves.length && !result.removes?.length) result = {
				...result,
				sentence: answer.text,
				assumptions: []
			};
		} catch {}
		result.removes?.forEach((id) => deleteTask(id));
		result.moves.forEach((item) => updateTask(item.id, {
			day: item.day,
			hour: item.hour
		}));
		result.adds.forEach((item) => addTask({
			...item,
			id: crypto.randomUUID()
		}));
		const reply = [result.sentence, result.assumptions.length ? result.assumptions.join(" ") : ""].filter(Boolean).join(" ");
		setLines((current) => [...current, {
			role: "assistant",
			text: reply
		}]);
		arrangingRef.current = false;
		setArranging(false);
		if (result.moves[0]) setDay(result.moves[0].day);
		else if (result.adds.length) setDay(todayNow);
	}
	function blobToBase64(blob) {
		return new Promise((resolve, reject) => {
			const reader = new FileReader();
			reader.onload = () => resolve(String(reader.result || "").split(",")[1] || "");
			reader.onerror = () => reject(reader.error);
			reader.readAsDataURL(blob);
		});
	}
	function speechHost() {
		const host = window;
		return host.SpeechRecognition ?? host.webkitSpeechRecognition ?? null;
	}
	async function finishRecording(blob) {
		setHearing("بسمع التسجيل…");
		let said = "";
		try {
			if (blob.size > 0) {
				const audio = await blobToBase64(blob);
				if (audio) {
					const transcript = await transcribeStudy({ data: {
						audio,
						mime: blob.type || "audio/webm"
					} });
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
			setLines((current) => [...current, {
				role: "assistant",
				text: "التسجيل مش واضح. سجّل تاني أو اكتب الخطة."
			}]);
			return;
		}
		await arrange(said);
	}
	function stopHearer() {
		try {
			hearer.current?.stop();
		} catch {}
		hearer.current = null;
	}
	function listenWithSpeech() {
		const Host = speechHost();
		if (!Host) {
			setLines((current) => [...current, {
				role: "assistant",
				text: "الميكروفون مش متاح. اسمح بالصوت من المتصفح أو اكتب الخطة."
			}]);
			return;
		}
		const hear = new Host();
		heard.current = "";
		hear.lang = "ar";
		hear.continuous = true;
		hear.interimResults = true;
		hear.onresult = (event) => {
			heard.current = Array.from(event.results).map((item) => item[0]?.transcript ?? "").join(" ").trim();
			setHearing(heard.current ? `بتقول: ${heard.current}` : "بيسجّل…");
		};
		hear.onend = () => {
			setListening(false);
			const said = heard.current.trim();
			hearer.current = null;
			setHearing("");
			if (said) arrange(said);
		};
		try {
			hear.start();
			hearer.current = hear;
			setListening(true);
			setHearing("بيسجّل… اضغط ابعت لما تخلّص");
		} catch {
			setLines((current) => [...current, {
				role: "assistant",
				text: "الميكروفون مش متاح. اسمح بالصوت من المتصفح أو اكتب الخطة."
			}]);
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
			const mime = MediaRecorder.isTypeSupported("audio/mp4") ? "audio/mp4" : MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : MediaRecorder.isTypeSupported("audio/ogg") ? "audio/ogg" : "";
			let rec;
			try {
				rec = new MediaRecorder(stream, mime ? { mimeType: mime } : void 0);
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
				finishRecording(new Blob(chunks.current, { type: rec.mimeType || mime || "audio/webm" }));
			};
			const Host = speechHost();
			if (Host) {
				const hear = new Host();
				hear.lang = "ar";
				hear.continuous = true;
				hear.interimResults = true;
				hear.onresult = (event) => {
					heard.current = Array.from(event.results).map((item) => item[0]?.transcript ?? "").join(" ").trim();
					if (heard.current) setHearing(`بتقول: ${heard.current}`);
				};
				hear.onend = () => void 0;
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
	async function readSheet(file) {
		if (arrangingRef.current) return;
		arrangingRef.current = true;
		setArranging(true);
		setLines((current) => [...current, {
			role: "user",
			text: "صورة الجدول"
		}]);
		try {
			const answer = await askStudy({ data: {
				mode: "timetable",
				messages: [{
					role: "user",
					text: "اقرأ جدول الجامعة من الصورة. كل حصة: اسم المادة، اليوم، وقت البداية ووقت النهاية."
				}],
				images: [await compressImage(file)]
			} });
			if (!answer.ok) {
				setLines((current) => [...current, {
					role: "assistant",
					text: answer.error
				}]);
				return;
			}
			const table = answer.timetable;
			if (!table || table.unclear || !table.blocks.length) {
				const said = table?.sentence && !table.sentence.startsWith("{") ? table.sentence : "الصورة مش واضحة. ابعت صورة أقرب للجدول.";
				setLines((current) => [...current, {
					role: "assistant",
					text: answer.text && !answer.text.includes("{") && !table ? answer.text : said
				}]);
				return;
			}
			const seen = new Set(useStudy.getState().tasks.map((task) => `${task.day}|${task.hour}|${task.title}`));
			const colors = [
				"ink",
				"clay",
				"slate"
			];
			let added = 0;
			table.blocks.forEach((block) => {
				const key = `${block.day}|${block.start}|${block.title}`;
				if (seen.has(key)) return;
				seen.add(key);
				const duration = Math.min(8, block.end - block.start);
				addTask({
					id: crypto.randomUUID(),
					day: block.day,
					hour: block.start,
					duration,
					title: block.title,
					detail: `${hourLabel(block.start)} – ${hourLabel(block.end === 24 ? 0 : block.end)}`,
					color: colors[added % colors.length],
					icon: /كيم/.test(block.title) ? "lab" : /فيز|أحيا|احيا/.test(block.title) ? "atom" : /ريض/.test(block.title) ? "calc" : "book",
					done: false
				});
				added += 1;
			});
			setLines((current) => [...current, {
				role: "assistant",
				text: added ? table.sentence : "الحصص دي موجودة في الجدول."
			}]);
		} catch (error) {
			const message = error instanceof Error && error.message ? error.message : "متعذر قراءة الصورة.";
			setLines((current) => [...current, {
				role: "assistant",
				text: message
			}]);
		} finally {
			arrangingRef.current = false;
			setArranging(false);
		}
	}
	function openEditor(task) {
		setEditor({
			id: task.id,
			title: task.title,
			detail: task.detail,
			color: task.color,
			icon: task.icon,
			done: !!task.done
		});
		setCopyDay((task.day + 1) % 7);
	}
	function beginNudge(event, task, mode) {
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
			moved: false
		});
	}
	function moveNudge(event) {
		if (!nudge) return;
		const steps = Math.round((nudge.startX - event.clientX) / slotWidth());
		const previewHour = nudge.mode === "move" ? Math.max(0, Math.min(23, nudge.hour + steps)) : nudge.hour;
		const previewDuration = nudge.mode === "resize" ? Math.max(1, Math.min(24 - nudge.hour, nudge.duration + steps)) : nudge.duration;
		setNudge({
			...nudge,
			previewHour,
			previewDuration,
			moved: nudge.moved || steps !== 0
		});
	}
	function endNudge(task) {
		if (!nudge || nudge.id !== task.id) return;
		const next = nudge;
		setNudge(null);
		if (!next.moved) {
			setPicked(task.id);
			return;
		}
		updateTask(task.id, {
			hour: next.previewHour,
			duration: next.previewDuration
		});
	}
	async function downloadWeekPdf() {
		const settings = useStudy.getState().settings;
		downloadBytes("جدول-كشكول.pdf", await noteToPdf({
			id: "week",
			title: "جدول الأسبوع",
			body: WEEK_DAYS.map((day) => {
				const rows = tasks.filter((task) => task.day === day.id).map((task) => `${hourLabel(task.hour)} ${task.title}`);
				return `${day.name}\n${rows.join("\n") || "—"}`;
			}).join("\n\n") + (note.trim() ? `\n\nملاحظة\n${note.trim()}` : ""),
			createdAt: Date.now(),
			updatedAt: Date.now()
		}, {
			paper: settings.paperStyle,
			ink: settings.ink,
			direction: settings.sheetDirection,
			font: settings.font
		}), "application/pdf");
	}
	const clash = overlapNote(tasks);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "reading flex min-h-0 min-w-0 w-full flex-1 flex-col",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "bar-row safe-top px-4 py-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
					className: "ink-title flex items-center gap-2 text-xl font-semibold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, {
						className: "size-5 shrink-0",
						"aria-hidden": "true"
					}), "جدولي"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SessionClock, { task: activeTask(tasks) })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				ref: scroller,
				className: "min-h-0 w-full flex-1 overflow-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sticky top-0 z-20 flex bg-[var(--color-sheet)]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sticky start-0 z-30 w-24 shrink-0 bg-[var(--color-sheet)]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							dir: "ltr",
							className: "week-hours grid flex-1",
							style: { gridTemplateColumns: "repeat(24, minmax(0, 1fr))" },
							children: HOURS.map((hour) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "truncate py-1 text-center text-[10px] leading-none text-muted",
								style: {
									gridColumn: `${columnOf(hour)} / span 1`,
									gridRow: 1
								},
								title: hourLabel(hour),
								children: hourTick(hour)
							}, hour))
						})]
					}), WEEK_DAYS.map((item) => {
						const columnDay = item.id;
						const isToday = today === columnDay;
						const { placed, count } = lanesFor(tasks.filter((task) => task.day === columnDay));
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex border-b border-[var(--color-line)]",
							"data-day-row": columnDay,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "sticky start-0 z-10 flex w-24 shrink-0 items-center justify-center overflow-hidden bg-[var(--color-sheet)] px-1",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "relative inline-block px-1 py-1 text-center text-sm font-medium leading-tight",
									children: [isToday ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
										viewBox: "0 0 72 32",
										className: "pointer-events-none absolute inset-[-4px] h-[calc(100%+8px)] w-[calc(100%+8px)]",
										"aria-hidden": "true",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
											d: "M6 17 C8 5, 64 4, 67 16 C70 28, 10 30, 6 17",
											fill: "none",
											stroke: "currentColor",
											strokeWidth: "1.15"
										})
									}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "relative",
										children: item.name
									})]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative min-w-0 flex-1",
								style: { minHeight: Math.max(56, count * 48) },
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									dir: "ltr",
									"data-column": columnDay,
									className: "week-hours grid h-full",
									style: {
										gridTemplateColumns: "repeat(24, minmax(0, 1fr))",
										minHeight: Math.max(56, count * 48)
									},
									onPointerMove: (event) => {
										if (!drag || drag.day !== columnDay) return;
										const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest("[data-slot]");
										if (!slot) return;
										const hour = Number(slot.getAttribute("data-hour"));
										if (Number(slot.getAttribute("data-day")) !== columnDay || Number.isNaN(hour)) return;
										setDrag({
											day: columnDay,
											anchor: drag.anchor,
											current: hour
										});
									},
									onPointerUp: () => {
										if (!drag || drag.day !== columnDay) return;
										const next = drag;
										setDrag(null);
										finishDrag(next);
									},
									children: HOURS.map((hour) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"data-slot": "1",
										"data-hour": hour,
										"data-day": columnDay,
										"aria-label": `${item.name} ${hourLabel(hour)}`,
										className: "h-full bg-transparent",
										style: {
											gridColumn: `${columnOf(hour)} / span 1`,
											gridRow: 1
										},
										onPointerDown: (event) => {
											const column = event.currentTarget.closest("[data-column]");
											if (column instanceof HTMLElement) column.setPointerCapture(event.pointerId);
											setDrag({
												day: columnDay,
												anchor: hour,
												current: hour
											});
										}
									}, hour))
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "pointer-events-none absolute inset-0",
									children: placed.map(({ task, lane }) => {
										const live = nudge?.id === task.id;
										const hour = live ? nudge.previewHour : task.hour;
										const span = live ? nudge.previewDuration : taskSpan(task);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											dir: "rtl",
											className: "pointer-events-auto absolute z-10 overflow-hidden bg-transparent text-start " + (task.done ? "opacity-60" : ""),
											style: {
												top: 4 + lane * 46,
												height: 42,
												right: `calc(${hour} / 24 * 100%)`,
												width: `calc(${span} / 24 * 100% - 3px)`
											},
											onContextMenu: (event) => {
												event.preventDefault();
												setPicked(task.id);
												openEditor(task);
												setMenuAt({
													x: event.clientX,
													y: event.clientY
												});
											},
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												className: "flex h-full w-full min-w-0 items-start gap-1 px-1 py-0.5 text-start",
												onPointerDown: (event) => beginNudge(event, task, "move"),
												onPointerMove: moveNudge,
												onPointerUp: () => endNudge(task),
												children: [picked === task.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "mt-1 size-2.5 shrink-0 rounded-full border border-fg" }) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "ink-sub line-clamp-2 min-w-0 flex-1 whitespace-normal break-words text-[11px] font-medium leading-snug " + (task.done ? "line-through" : ""),
													children: task.title
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												"aria-label": "طوّل البلوك",
												className: "absolute inset-y-0 left-0 w-2 cursor-ew-resize",
												onPointerDown: (event) => beginNudge(event, task, "resize"),
												onPointerMove: moveNudge,
												onPointerUp: () => endNudge(task)
											})]
										}, task.id);
									})
								})]
							})]
						}, columnDay);
					})]
				})
			}),
			clash ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "px-4 py-2 text-sm text-danger",
				children: clash
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "w-full shrink-0 px-4 pt-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					value: note,
					onChange: (event) => setNote(event.target.value),
					onBlur: () => {
						if (note !== savedNote) setSettings({ weekNote: note.slice(0, 2e3) });
					},
					placeholder: "ملاحظة",
					"aria-label": "ملاحظة",
					rows: 3,
					className: "read-plain block w-full min-h-24 resize-y rounded-sm border border-border px-3 py-2 text-sm outline-none"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-4 py-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					ref: plusRef,
					type: "button",
					className: "inline-flex h-11 w-11 items-center justify-center rounded-md border border-border",
					"aria-label": listening ? "وقف التسجيل" : "أدوات الجدول",
					"aria-expanded": toolsOpen,
					onClick: () => listening ? void listen() : setToolsOpen((open) => !open),
					children: listening ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "size-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-5" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					ref: sheetRef,
					type: "file",
					accept: "image/*",
					className: "sr-only",
					"aria-label": "أرفع صورة الجدول",
					onChange: (event) => {
						const file = event.target.files?.[0];
						event.target.value = "";
						if (file) readSheet(file);
					}
				})]
			}),
			planOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "px-4 pb-4",
				onSubmit: (event) => {
					event.preventDefault();
					arrange(draft);
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "read-plain mb-2 max-h-24 space-y-2 overflow-y-auto rounded-sm border border-border p-2",
						children: [lines.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: "قول الخطة بأي كلام: صحيت متأخر وعايزة أظبط نومي وعندي فيزياء وكيميا وأحياء."
						}) : null, lines.map((line, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm",
							children: line.text
						}, `${line.role}-${index}`))]
					}),
					hearing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-2 text-sm",
						children: hearing
					}) : null,
					arranging ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-2 text-sm",
						children: "بيرتّب البلوكات…"
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						value: draft,
						onChange: (event) => setDraft(event.target.value),
						placeholder: "اكتب الخطة أو كمّل: أجّل الكيميا لبكرة",
						"aria-label": "خطة اليوم",
						rows: 2,
						className: "read-plain min-h-16 w-full resize-none rounded-sm border border-border px-3 py-2 outline-none"
					})
				]
			}) : null,
			toolsOpen && plusRef.current && !listening ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KashkoolMenu, {
				anchor: plusRef.current,
				label: "أدوات الجدول",
				onClose: () => setToolsOpen(false),
				groups: [{
					title: "الجدول",
					items: [
						{
							id: "plan",
							label: "الخطة",
							Icon: NotebookPen,
							onSelect: () => setPlanOpen(true)
						},
						{
							id: "voice",
							label: "صوت",
							Icon: Mic,
							onSelect: () => void listen()
						},
						{
							id: "image",
							label: "أرفع صورة",
							Icon: ImagePlus,
							onSelect: () => sheetRef.current?.click()
						},
						{
							id: "arrange",
							label: "رتّب",
							Icon: ListChecks,
							onSelect: () => {
								setPlanOpen(true);
								if (draft.trim()) arrange(draft);
							}
						},
						{
							id: "ics",
							label: "تصدير ICS",
							Icon: Download,
							onSelect: () => downloadText("جدول-كشكول.ics", tasksToIcs(tasks), "text/calendar")
						},
						{
							id: "summary",
							label: "ملخص الأسبوع",
							Icon: FileText,
							onSelect: () => onOpenSummary?.()
						},
						{
							id: "print",
							label: "طباعة",
							Icon: Printer,
							onSelect: () => setAfterSheet("print")
						},
						{
							id: "pdf",
							label: "تنزيل PDF",
							Icon: FileText,
							onSelect: () => setAfterSheet("pdf")
						}
					]
				}]
			}) : null,
			menuAt && editor && editing ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(KashkoolMenu, {
				anchor: menuAt,
				label: "الحصة",
				onClose: () => setMenuAt(null),
				groups: [{
					title: "الحصة",
					items: [{
						id: "delete",
						label: "مسح",
						Icon: Trash2,
						onSelect: () => {
							deleteTask(editing.id);
							setEditor(null);
							setPicked(null);
						}
					}]
				}],
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-3 py-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "pb-1 text-[11px] text-muted",
								children: "تعديل"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: editor.title,
								"aria-label": "اسم الحصة",
								className: "h-11 w-full rounded-sm border border-border bg-transparent px-2 outline-none",
								onChange: (event) => setEditor({
									...editor,
									title: event.target.value
								}),
								onBlur: () => saveEditor()
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: editor.detail,
								"aria-label": "تفصيلة",
								placeholder: "تفصيلة",
								className: "mt-2 h-11 w-full rounded-sm border border-border bg-transparent px-2 outline-none",
								onChange: (event) => setEditor({
									...editor,
									detail: event.target.value
								}),
								onBlur: () => saveEditor()
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "px-3 pb-1 pt-2 text-[11px] text-muted",
						children: "لون الخط"
					}),
					[
						[
							"ink",
							"كحلي",
							"#1b2744"
						],
						[
							"clay",
							"بني فاتح",
							"#6a4a32"
						],
						[
							"slate",
							"أزرق",
							"#245a86"
						]
					].map(([id, label, color]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "flex h-11 w-full items-center gap-3 px-3 text-start text-sm",
						onClick: () => {
							setEditor({
								...editor,
								color: id
							});
							updateTask(editing.id, { color: id });
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "size-5 rounded-full border border-border",
							style: { background: color }
						}), label]
					}, id)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "flex h-11 w-full items-center gap-3 px-3 text-start text-sm",
						onClick: () => {
							const done = !editing.done;
							setEditor({
								...editor,
								done
							});
							updateTask(editing.id, { done });
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
							className: "size-5 shrink-0",
							"aria-hidden": "true"
						}), editing.done ? "متعلمة خلّصت" : "علّمها خلّصت"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 px-3 py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: copyDay,
							"aria-label": "انسخ ليوم",
							className: "h-11 min-w-0 flex-1 rounded-sm border border-border bg-transparent px-2",
							onChange: (event) => setCopyDay(Number(event.target.value)),
							children: WEEK_DAYS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: item.id,
								children: item.name
							}, item.id))
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "h-11 shrink-0 px-2 text-sm",
							onClick: copyTask,
							children: "انسخ"
						})]
					})
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetGate, {
				open: afterSheet !== null,
				confirmLabel: afterSheet === "print" ? "اطبع" : "نزّل",
				onClose: () => setAfterSheet(null),
				onConfirm: () => {
					const kind = afterSheet;
					setAfterSheet(null);
					if (kind === "print") {
						window.print();
						return;
					}
					if (kind === "pdf") downloadWeekPdf();
				}
			})
		]
	});
}
var SECTIONS = [
	{
		id: "chat",
		label: "شات",
		Icon: MessageSquare
	},
	{
		id: "notes",
		label: "نوتس",
		Icon: NotebookPen
	},
	{
		id: "cards",
		label: "بطاقات",
		Icon: Layers
	},
	{
		id: "files",
		label: "ملفاتي",
		Icon: Folder
	},
	{
		id: "drawings",
		label: "رسومات",
		Icon: Shapes
	},
	{
		id: "week",
		label: "جدولي",
		Icon: CalendarDays
	},
	{
		id: "summary",
		label: "الملخص",
		Icon: FileText
	},
	{
		id: "exam",
		label: "امتحان",
		Icon: FilePen
	}
];
function fold(value) {
	return value.toLowerCase().replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/\s+/g, " ").trim();
}
function AppShell() {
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
	const [section, setSection] = (0, import_react.useState)("home");
	const [seed, setSeed] = (0, import_react.useState)(null);
	const [settingsOpen, setSettingsOpen] = (0, import_react.useState)(false);
	const [pickToken, setPickToken] = (0, import_react.useState)(0);
	const [query, setQuery] = (0, import_react.useState)("");
	const [focus, setFocus] = (0, import_react.useState)(null);
	const [showSaved, setShowSaved] = (0, import_react.useState)(false);
	const [keepFiles, setKeepFiles] = (0, import_react.useState)(false);
	const [filesHome, setFilesHome] = (0, import_react.useState)(0);
	const [jump, setJump] = (0, import_react.useState)(null);
	const [menuOpen, setMenuOpen] = (0, import_react.useState)(false);
	const [splash, setSplash] = (0, import_react.useState)(true);
	const logoRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		hydrate();
	}, [hydrate]);
	(0, import_react.useEffect)(() => {
		if (section === "files") setKeepFiles(true);
	}, [section]);
	(0, import_react.useEffect)(() => {
		const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		const timer = window.setTimeout(() => setSplash(false), reduce ? 400 : 1200);
		return () => window.clearTimeout(timer);
	}, []);
	(0, import_react.useEffect)(() => {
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
		for (const key of Object.keys(COLOR_VAR)) {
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
	}, [
		settings.paperStyle,
		settings.ink,
		settings.font,
		settings.script,
		settings.bodyFont,
		settings.headingFont,
		settings.customColors
	]);
	(0, import_react.useEffect)(() => {
		if (!ready || !savedAt) return;
		setShowSaved(true);
		const timer = window.setTimeout(() => setShowSaved(false), 1600);
		return () => window.clearTimeout(timer);
	}, [savedAt, ready]);
	(0, import_react.useEffect)(() => {
		if (!undoAction) return;
		const current = undoAction;
		const timer = window.setTimeout(() => {
			if (useStudy.getState().undoAction === current) dismissUndo();
		}, 5e3);
		return () => window.clearTimeout(timer);
	}, [undoAction, dismissUndo]);
	const hits = (0, import_react.useMemo)(() => {
		const needle = fold(query);
		if (!needle) return [];
		const found = [];
		const has = (text) => fold(text).includes(needle);
		for (const note of notes) if (has(note.title) || has(note.body)) found.push({
			section: "notes",
			id: note.id,
			label: note.title || "نوت",
			kind: "نوت"
		});
		for (const card of cards) if (has(card.front) || has(card.back)) found.push({
			section: "cards",
			id: card.id,
			label: card.front,
			kind: "بطاقة"
		});
		for (const task of tasks) if (has(task.title)) found.push({
			section: "week",
			id: task.id,
			label: task.title,
			kind: "حصة"
		});
		for (const chat of conversations) if (has(chat.title) || chat.messages.some((message) => has(message.text))) found.push({
			section: "chat",
			id: chat.id,
			label: chat.title,
			kind: "شات"
		});
		for (const file of files) if (has(file.name)) found.push({
			section: "files",
			id: file.id,
			label: file.name,
			kind: "ملف"
		});
		for (const course of courses) if (has(course.name)) found.push({
			section: "files",
			id: course.id,
			label: course.name,
			kind: "كورس"
		});
		return found.slice(0, 8);
	}, [
		query,
		conversations,
		notes,
		cards,
		files,
		courses,
		tasks
	]);
	function askFile(display, text, images) {
		setSection("chat");
		setSeed({
			id: crypto.randomUUID(),
			display,
			text,
			images
		});
	}
	function openHit(hit) {
		setSection(hit.section);
		setFocus(hit);
		setQuery("");
		setMenuOpen(false);
	}
	function go(next) {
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
	(0, import_react.useEffect)(() => {
		function onKey(event) {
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
	(0, import_react.useEffect)(() => {
		function sweep() {
			for (const node of document.querySelectorAll("button, a")) {
				const label = (node.textContent || "").replace(/\s+/g, " ").trim();
				if (/^uninstall$/i.test(label) || node.getAttribute("aria-label") === "Uninstall") node.remove();
			}
		}
		sweep();
		const observer = new MutationObserver(sweep);
		observer.observe(document.documentElement, {
			childList: true,
			subtree: true
		});
		return () => observer.disconnect();
	}, []);
	const menuAnchor = menuOpen ? logoRef.current : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex h-dvh w-full flex-col overflow-hidden text-fg",
		children: [
			splash ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "splash-sheet fixed inset-0 z-[80] flex flex-col items-center justify-center gap-4",
				role: "presentation",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mark, { className: "size-24 text-fg" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-2xl font-medium",
					children: "كشكول"
				})]
			}) : null,
			section === "home" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-h-0 flex-1 flex-col overflow-y-auto",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bar-row no-print sticky top-0 z-20 px-4 py-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								ref: logoRef,
								type: "button",
								className: "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-fg",
								"aria-label": "القائمة",
								"aria-expanded": menuOpen,
								onClick: () => setMenuOpen((open) => !open),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mark, { className: "size-10" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Finder, {
								query,
								onQuery: setQuery,
								hits,
								onOpen: openHit
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-border",
								"aria-label": "تخصيص",
								onClick: () => setSettingsOpen(true),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, {
									className: "size-5",
									"aria-hidden": "true"
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2 px-4 py-3",
						children: SECTIONS.map((item) => {
							const Icon = item.Icon;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": item.label,
								className: "inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-md text-fg",
								onClick: () => item.id === "files" ? openCourses() : go(item.id),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
									className: "size-7",
									"aria-hidden": "true"
								})
							}, item.id);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TodayPane, {
						onGo: (next) => go(next),
						onCourse: (courseId) => {
							setJump({
								token: Date.now(),
								courseId
							});
							go("files");
						},
						onResume: () => {
							const last = useStudy.getState().settings.lastPdf;
							if (!last) return;
							setJump({
								token: Date.now(),
								fileId: last.fileId,
								page: last.page
							});
							go("files");
						}
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bar-row no-print z-20 shrink-0 border-b border-border px-3 py-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					ref: logoRef,
					type: "button",
					className: "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-fg",
					"aria-label": "القائمة",
					"aria-expanded": menuOpen,
					onClick: () => setMenuOpen((open) => !open),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mark, { className: "size-9" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Finder, {
					query,
					onQuery: setQuery,
					hits,
					onOpen: openHit
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "flex min-h-0 min-w-0 w-full flex-1 flex-col",
				children: [section !== "files" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "msg-in flex min-h-0 min-w-0 w-full flex-1 flex-col bg-bg",
					children: section === "chat" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChatPane, {
						seed,
						onSeedDone: () => setSeed(null),
						pickToken,
						focusId: focus?.section === "chat" ? focus.id : null
					}) : section === "notes" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotesPane, { focusId: focus?.section === "notes" ? focus.id : null }) : section === "cards" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardsPane, { focusId: focus?.section === "cards" ? focus.id : null }) : section === "drawings" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DrawingsPane, {}) : section === "week" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WeekBoard, {
						focusTaskId: focus?.section === "week" ? focus.id : null,
						onOpenSummary: () => go("summary")
					}) : section === "summary" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SummaryPane, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExamPane, {})
				}, section) : null, keepFiles ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: section === "files" ? "flex min-h-0 min-w-0 w-full flex-1 flex-col bg-bg" : "hidden",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilesPane, {
						focusId: focus?.section === "files" ? focus.id : null,
						jump,
						homeToken: filesHome,
						onAskPdf: (name, text, shots) => askFile(`ملف «${name}»`, shots?.length ? `اقرأ الصفحات من الصور. الحروف المتباعدة كلمة واحدة. اشرح واعمل أسئلة على الكلمة الصحيحة.\n${text}` : `اشرح الملف واستخرج النص واعمل أسئلة:\n${text}`, shots ?? []),
						onAskImage: (name, images) => askFile(`صورة «${name}»`, "اشرح الصورة دي واستخرج النص واعمل أسئلة.", images)
					})
				}) : null]
			})] }),
			menuAnchor ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KashkoolMenu, {
				anchor: menuAnchor,
				label: "تنقّل",
				onClose: () => setMenuOpen(false),
				groups: [{
					title: "تنقّل",
					items: [
						{
							id: "home",
							label: "صفحة اليوم",
							Icon: House,
							onSelect: () => go("home")
						},
						...SECTIONS.map((item) => ({
							id: item.id,
							label: item.label,
							Icon: item.Icon,
							onSelect: () => item.id === "files" ? openCourses() : go(item.id)
						})),
						{
							id: "settings",
							label: "تخصيص",
							Icon: SlidersHorizontal,
							onSelect: () => setSettingsOpen(true)
						}
					]
				}]
			}) : null,
			showSaved || undoAction ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pointer-events-auto flex items-center gap-3 rounded-full border border-border bg-bg-elevated px-4 py-2 text-sm",
					children: [
						undoAction ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "h-10 font-medium",
							onClick: undo,
							children: "تراجع"
						}) : null,
						undoAction ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted",
							children: undoAction.label
						}) : null,
						showSaved && !undoAction ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sage",
							children: "اتحفظ"
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "inline-flex h-10 w-10 items-center justify-center text-muted",
							"aria-label": "اقفل",
							onClick: () => {
								setShowSaved(false);
								if (undoAction) dismissUndo();
							},
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
								className: "size-4",
								"aria-hidden": "true"
							})
						})
					]
				})
			}) : null,
			settingsOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsDialog, { onClose: () => setSettingsOpen(false) }) : null
		]
	});
}
function Finder({ query, onQuery, hits, onOpen }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative min-w-0 flex-1 basis-48",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			value: query,
			onChange: (event) => onQuery(event.target.value),
			placeholder: "بحث",
			"aria-label": "بحث",
			className: "h-11 w-full rounded-xl border border-border bg-bg-elevated px-3 text-sm outline-none"
		}), query.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "absolute inset-x-0 top-12 z-30 max-h-64 overflow-y-auto rounded-2xl border border-border bg-bg-elevated p-1",
			children: [hits.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "px-3 py-2 text-sm text-muted",
				children: "مفيش نتيجة"
			}) : null, hits.map((hit) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "flex h-11 w-full items-center gap-2 rounded-xl px-3 text-start text-sm hover:bg-bg-subtle",
				onClick: () => onOpen(hit),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs text-muted",
					children: hit.kind
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "truncate",
					children: hit.label
				})]
			}, `${hit.kind}-${hit.id}`))]
		}) : null]
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppShell, {});
}
//#endregion
export { Home as component };
