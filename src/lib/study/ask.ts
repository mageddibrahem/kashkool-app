import { createServerFn } from "@tanstack/react-start";
import type { Mode } from "@/lib/study/types";
import type { VisualDraft } from "@/lib/study/drawing";

export type QuizDraft = {
  prompt: string;
  choices: string[];
  answer: number;
  why: string;
};

export type CardDraft = { front: string; back: string };

export type TimetableBlock = { title: string; day: number; start: number; end: number };

export type TimetableDraft = { unclear: boolean; sentence: string; blocks: TimetableBlock[] };

export type AskResult =
  | {
      ok: true;
      text: string;
      quiz: QuizDraft[] | null;
      cards?: CardDraft[] | null;
      visual?: VisualDraft | null;
      plan?: SpokenPlan | null;
      timetable?: TimetableDraft | null;
      extracted?: string;
      unclear?: boolean;
    }
  | { ok: false; error: string };

type AskInput = {
  mode: Mode;
  messages: { role: "user" | "assistant"; text: string }[];
  images: string[];
};

const BASE = `أنت "كشكول"، مدرس خصوصي مصري هادي وواضح. بتساعد طالب يذاكر من صورة الكتاب أو الملزمة أو من سؤاله.
قواعد:
- اتكلم مصري بسيط ومهذب، جمل قصيرة، من غير مقدمات فاضية ومن غير إيموجي.
- متخترعش معلومة مش ظاهرة في الصورة. لو الخط مش واضح قول "الجزء ده مش واضح".
- اكتب المعادلات والتعريفات بدقة.
- لو وصل نص متحدد من الصفحة، اشرحه كما هو. متجمعش الحروف من عندك ومتخترعش كلمة ناقصة.
- التنسيق: سطر عنوان يبدأ بـ ## ونقاط تبدأ بـ -`;

export type SpokenPlan = {
  sentence: string;
  assumptions: string[];
  adds: { title: string; day: number; hour: number; duration: number; icon: string; detail: string }[];
  moves: { match: string; day: number; hour: number; duration?: number }[];
  removes: string[];
};

function systemFor(mode: Mode): string {
  if (mode === "study") {
    return `${BASE}
رجّع JSON فقط من غير أي كلام قبله أو بعده:
{"unclear":false,"extracted":"النص الظاهر حرفيًا، أو سلسلة فاضية","explanation":"شرح بالمصري، ## عنوان و - نقاط","questions":[{"prompt":"السؤال","choices":["أ","ب","ج","د"],"answer":0,"why":"سبب"}]}
اعمل 4 أسئلة لو المحتوى واضح. لو الصورة أو الخط مش واضحين: unclear = true، واطلب صورة أوضح في explanation، وquestions فاضية. متخترعش نص مش ظاهر.`;
  }
  if (mode === "exam") {
    return `${BASE}
امتحان فقط. رجّع JSON من غير أي شرح خارجه:
{"questions":[{"prompt":"السؤال","choices":["أ","ب","ج","د"],"answer":0,"why":"سبب مختصر"}]}
اعمل 6 أسئلة من المحتوى. answer من 0 إلى 3.`;
  }
  if (mode === "quiz") {
    return `${BASE}
المطلوب أسئلة فقط. رجّع JSON صالح من غير أي كلام قبله أو بعده بهذا الشكل:
{"intro":"جملة واحدة","questions":[{"prompt":"السؤال","choices":["أ","ب","ج","د"],"answer":0,"why":"سبب مختصر"}]}
اعمل 4 أسئلة من محتوى الدرس. answer رقم من 0 إلى 3. كل سؤال له 4 اختيارات بالظبط.`;
  }
  if (mode === "summary") {
    return `${BASE}
المطلوب تلخيص مذاكرة مختصر: عنوان، أهم النقاط، وغلطة شائعة لو ظاهرة. ممنوع JSON.`;
  }
  if (mode === "translate") {
    return `${BASE}
ترجم النص الظاهر فقط. لو النص عربي ترجمه للإنجليزي، ولو إنجليزي أو أي لغة تانية ترجمه للعربي. رجّع الترجمة من غير مقدمة. لو الصورة مش واضحة قول كده واطلب صورة أوضح. ممنوع JSON.`;
  }
  if (mode === "cards") {
    return `${BASE}
اعمل بطاقات سؤال وجواب للمراجعة. رجّع JSON فقط من غير أي كلام قبله أو بعده:
{"intro":"جملة واحدة","cards":[{"front":"سؤال قصير","back":"الإجابة المختصرة"}]}
اعمل من 4 إلى 6 بطاقات من المحتوى الظاهر. front سؤال، back إجابة مباشرة. ممنوع اختيارات متعددة.`;
  }
  if (mode === "visual") {
    return `${BASE}
اعمل شكل توضيحي واحد من الدرس. رجّع JSON فقط:
{"kind":"chart","title":"عنوان قصير","headers":["عمود","عمود"],"rows":[["قيمة","قيمة"]],"points":[{"label":"اسم","value":3}],"steps":["خطوة"]}
kind يكون chart أو timeline أو tree أو illustration أو table أو diagram. chart رسم بياني من points، timeline محاور زمنية من steps، tree تفرع شجري من steps، illustration رسم توضيحي من steps. لو الطالب طلب نوع محدد استخدمه وعبّي حقوله. سيب الباقي فاضي. من غير اختراع خارج الدرس.`;
  }
  if (mode === "plan") {
    return `أنت منظم جدول مذاكرة. الطالب بيتكلم مصري حر، بأي صياغة، مش جملة محفوظة.
رجّع JSON فقط من غير أي كلام قبله أو بعده:
{"sentence":"جملة واحدة","assumptions":["افتراض"],"adds":[{"title":"فيزياء","day":4,"hour":10,"duration":2,"icon":"atom","detail":"دلوقتي"}],"moves":[{"match":"كيميا","day":5,"hour":11}],"removes":[]}
الأيام: 0 السبت 1 الأحد 2 الإثنين 3 الثلاثاء 4 الأربعاء 5 الخميس 6 الجمعة.
الساعة من 0 إلى 23. 12 بالليل = 0. 5 العصر = 17. 8 الصبح = 8.
icon: book أو lab أو atom أو calc أو sport أو coffee أو pen.
افهم القصد حتى لو من غير أرقام: صحيان متأخر، ظبط النوم، مواد بالاسم بس، تأجيل، زيادة حصة.
لو ذكر مواد من غير عدد ساعات، افترض ساعتين لكل مادة واكتب الافتراض.
لو عايز يظبط نومه من غير وقت، حط نوم من الساعة 0 لمدة 8 واكتب الافتراض.
حط بلوك دلوقتي للمادة الأولى على الساعة الحالية المذكورة في الرسالة، لمدة ساعتين، وdetail يساوي دلوقتي.
بعد الصحيان من الساعة 8 حط باقي المواد ورا بعض من غير ما تتداخل، ومتكررش بلوك موجود بنفس الاسم واليوم والساعة.
لو بيأجل أو بيعدّل أو بيمسح مهمة موجودة استخدم moves أو removes، ومتعملش بلوك جديد مكرر.
sentence جملة قصيرة بالمصري بتقول الخطة.`;
  }
  if (mode === "timetable") {
    return `أنت بتقرأ صورة جدول جامعة أو مدرسة. رجّع JSON فقط من غير أي كلام قبله أو بعده:
{"unclear":false,"sentence":"جملة قصيرة","blocks":[{"title":"فيزياء","day":0,"start":9,"end":11}]}
الأيام: 0 السبت 1 الأحد 2 الإثنين 3 الثلاثاء 4 الأربعاء 5 الخميس 6 الجمعة.
start و end ساعة من 0 إلى 24. 8 الصبح = 8. 2 الظهر = 14. 5 العصر = 17. 8 بالليل = 20.
كل حصة بلوك لوحدها: اسم المادة، يومها، بداية، ونهاية. متدمجش حصتين في بلوك.
لو الصورة مش جدول أو الخط مش واضح: unclear = true و blocks فاضية، وقول في sentence إن الصورة مش واضحة.
متخترعش حصة مش ظاهرة في الصورة.`;
  }
  return `${BASE}
المطلوب شرح واضح بالترتيب: الفكرة، التفاصيل، مثال صغير لو ينفع. ممنوع JSON.`;
}

function parseInput(input: unknown): AskInput {
  if (!input || typeof input !== "object") throw new Error("الطلب مش واضح.");
  const raw = input as Partial<AskInput>;
  const mode = raw.mode;
  if (mode !== "explain" && mode !== "quiz" && mode !== "summary" && mode !== "study" && mode !== "exam" && mode !== "translate" && mode !== "cards" && mode !== "visual" && mode !== "plan" && mode !== "timetable") {
    throw new Error("الطلب مش واضح.");
  }
  if (!Array.isArray(raw.messages) || raw.messages.length === 0 || raw.messages.length > 10) {
    throw new Error("المحادثة طويلة أوي. ابدأ محادثة جديدة.");
  }
  const messages = raw.messages.map((message) => {
    if (!message || (message.role !== "user" && message.role !== "assistant")) {
      throw new Error("الطلب مش واضح.");
    }
    const text = typeof message.text === "string" ? message.text.slice(0, 8000) : "";
    return { role: message.role, text };
  });
  if (messages[messages.length - 1]?.role !== "user") throw new Error("ابعت سؤالك الأول.");
  const images = Array.isArray(raw.images) ? raw.images.slice(0, 4) : [];
  for (const image of images) {
    if (typeof image !== "string" || !image.startsWith("data:image/jpeg;base64,")) {
      throw new Error("الصورة لازم تكون JPEG.");
    }
    if (image.length > 900_000) throw new Error("الصورة كبيرة. جرّب صورة أصغر.");
  }
  return { mode, messages, images };
}

function messageText(content: unknown): string {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return "";
  return content
    .map((part) => {
      if (typeof part === "string") return part;
      if (part && typeof part === "object" && "text" in part) {
        const text = (part as { text?: unknown }).text;
        return typeof text === "string" ? text : "";
      }
      return "";
    })
    .join("");
}

function parseQuiz(raw: string): { intro: string; quiz: QuizDraft[] } | null {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
  const source = fenced ? fenced[1] : raw;
  const start = source.indexOf("{");
  const end = source.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    const data = JSON.parse(source.slice(start, end + 1)) as {
      intro?: unknown;
      questions?: unknown;
    };
    if (!Array.isArray(data.questions)) return null;
    const quiz: QuizDraft[] = [];
    for (const item of data.questions.slice(0, 5)) {
      if (!item || typeof item !== "object") continue;
      const q = item as {
        prompt?: unknown;
        choices?: unknown;
        answer?: unknown;
        why?: unknown;
      };
      if (typeof q.prompt !== "string" || !Array.isArray(q.choices)) continue;
      const choices = q.choices.filter((choice): choice is string => typeof choice === "string").slice(0, 4);
      const answer = typeof q.answer === "number" ? q.answer : Number(q.answer);
      if (choices.length < 2 || !Number.isInteger(answer) || answer < 0 || answer >= choices.length) {
        continue;
      }
      quiz.push({
        prompt: q.prompt.trim(),
        choices,
        answer,
        why: typeof q.why === "string" ? q.why.trim() : "",
      });
    }
    if (quiz.length < 2) return null;
    const intro = typeof data.intro === "string" && data.intro.trim() ? data.intro.trim() : "جاوب على الأسئلة دي.";
    return { intro, quiz };
  } catch {
    return null;
  }
}

function parseStudy(raw: string): { text: string; extracted: string; unclear: boolean; quiz: QuizDraft[] | null } {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start < 0 || end <= start) return { text: raw, extracted: "", unclear: false, quiz: null };
  try {
    const data = JSON.parse(raw.slice(start, end + 1)) as {
      unclear?: unknown;
      extracted?: unknown;
      explanation?: unknown;
      questions?: unknown;
    };
    const unclear = data.unclear === true;
    const extracted = typeof data.extracted === "string" ? data.extracted.trim() : "";
    const explanation =
      typeof data.explanation === "string" && data.explanation.trim()
        ? data.explanation.trim()
        : unclear
          ? "الصورة مش واضحة. ارفع صورة أقرب وأوضح، من غير فلاش ومن غير قص."
          : "";
    const quiz = unclear ? null : parseQuiz(JSON.stringify({ intro: explanation, questions: data.questions ?? [] }))?.quiz ?? null;
    return { text: explanation || raw, extracted, unclear, quiz };
  } catch {
    return { text: raw, extracted: "", unclear: false, quiz: null };
  }
}

function parseCards(raw: string): { intro: string; cards: CardDraft[] } | null {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
  const source = fenced ? fenced[1] : raw;
  const start = source.indexOf("{");
  const end = source.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    const data = JSON.parse(source.slice(start, end + 1)) as { intro?: unknown; cards?: unknown };
    if (!Array.isArray(data.cards)) return null;
    const cards: CardDraft[] = [];
    for (const item of data.cards.slice(0, 8)) {
      if (!item || typeof item !== "object") continue;
      const card = item as { front?: unknown; back?: unknown };
      if (typeof card.front !== "string" || typeof card.back !== "string") continue;
      const front = card.front.trim();
      const back = card.back.trim();
      if (!front || !back) continue;
      cards.push({ front, back });
    }
    if (cards.length < 2) return null;
    const intro = typeof data.intro === "string" && data.intro.trim() ? data.intro.trim() : "البطاقات جاهزة.";
    return { intro, cards };
  } catch {
    return null;
  }
}

function parseVisual(raw: string): VisualDraft | null {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    const data = JSON.parse(raw.slice(start, end + 1)) as {
      kind?: unknown;
      title?: unknown;
      headers?: unknown;
      rows?: unknown;
      points?: unknown;
      steps?: unknown;
    };
    const kinds = ["chart", "timeline", "tree", "illustration", "table", "diagram"] as const;
    const kind = kinds.find((item) => item === data.kind) ?? "illustration";
    const headers = Array.isArray(data.headers) ? data.headers.filter((item): item is string => typeof item === "string").slice(0, 6) : [];
    const rows = Array.isArray(data.rows)
      ? data.rows
          .slice(0, 8)
          .map((row) => (Array.isArray(row) ? row.filter((cell): cell is string => typeof cell === "string").slice(0, 6) : []))
          .filter((row) => row.length > 0)
      : [];
    const points = Array.isArray(data.points)
      ? data.points
          .slice(0, 8)
          .map((item) => {
            if (!item || typeof item !== "object") return null;
            const point = item as { label?: unknown; value?: unknown };
            const value = typeof point.value === "number" ? point.value : Number(point.value);
            if (typeof point.label !== "string" || !Number.isFinite(value)) return null;
            return { label: point.label.trim(), value };
          })
          .filter((item): item is { label: string; value: number } => item !== null)
      : [];
    const steps = Array.isArray(data.steps) ? data.steps.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean).slice(0, 6) : [];
    if (!headers.length && !rows.length && !points.length && !steps.length && kind !== "illustration") return null;
    return {
      kind,
      title: typeof data.title === "string" && data.title.trim() ? data.title.trim().slice(0, 80) : "رسمة الدرس",
      headers,
      rows,
      points,
      steps,
    };
  } catch {
    return null;
  }
}

function parsePlan(raw: string): SpokenPlan | null {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    const data = JSON.parse(raw.slice(start, end + 1)) as {
      sentence?: unknown;
      assumptions?: unknown;
      adds?: unknown;
      moves?: unknown;
      removes?: unknown;
    };
    const adds = Array.isArray(data.adds)
      ? data.adds
          .slice(0, 12)
          .map((item) => {
            if (!item || typeof item !== "object") return null;
            const row = item as { title?: unknown; day?: unknown; hour?: unknown; duration?: unknown; icon?: unknown; detail?: unknown };
            if (typeof row.title !== "string" || !row.title.trim()) return null;
            const day = Number(row.day);
            const hour = Number(row.hour);
            const duration = Number(row.duration);
            if (!Number.isInteger(day) || day < 0 || day > 6) return null;
            if (!Number.isFinite(hour) || hour < 0 || hour > 23) return null;
            return {
              title: row.title.trim().slice(0, 42),
              day,
              hour: Math.floor(hour),
              duration: Number.isFinite(duration) ? Math.min(10, Math.max(1, duration)) : 2,
              icon: typeof row.icon === "string" ? row.icon : "book",
              detail: typeof row.detail === "string" ? row.detail.slice(0, 80) : "",
            };
          })
          .filter((item): item is SpokenPlan["adds"][number] => item !== null)
      : [];
    const moves = Array.isArray(data.moves)
      ? data.moves
          .slice(0, 8)
          .map((item) => {
            if (!item || typeof item !== "object") return null;
            const row = item as { match?: unknown; day?: unknown; hour?: unknown; duration?: unknown };
            if (typeof row.match !== "string" || !row.match.trim()) return null;
            const day = Number(row.day);
            const hour = Number(row.hour);
            if (!Number.isInteger(day) || day < 0 || day > 6 || !Number.isFinite(hour)) return null;
            return {
              match: row.match.trim(),
              day,
              hour: Math.min(23, Math.max(0, Math.floor(hour))),
              ...(typeof row.duration === "number" ? { duration: row.duration } : {}),
            };
          })
          .filter((item): item is SpokenPlan["moves"][number] => item !== null)
      : [];
    const removes = Array.isArray(data.removes) ? data.removes.filter((item): item is string => typeof item === "string").slice(0, 8) : [];
    const assumptions = Array.isArray(data.assumptions) ? data.assumptions.filter((item): item is string => typeof item === "string").slice(0, 6) : [];
    if (!adds.length && !moves.length && !removes.length) return null;
    return {
      sentence: typeof data.sentence === "string" && data.sentence.trim() ? data.sentence.trim() : "اترتب الجدول.",
      assumptions,
      adds,
      moves,
      removes,
    };
  } catch {
    return null;
  }
}

function parseTimetable(raw: string): TimetableDraft | null {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    const data = JSON.parse(raw.slice(start, end + 1)) as {
      unclear?: unknown;
      sentence?: unknown;
      blocks?: unknown;
    };
    const unclear = data.unclear === true;
    const sentence =
      typeof data.sentence === "string" && data.sentence.trim()
        ? data.sentence.trim()
        : unclear
          ? "الصورة مش واضحة."
          : "حطيت حصص الجدول.";
    const blocks = Array.isArray(data.blocks)
      ? data.blocks.slice(0, 40).flatMap((item) => {
          if (!item || typeof item !== "object") return [];
          const row = item as { title?: unknown; day?: unknown; start?: unknown; end?: unknown };
          const title = typeof row.title === "string" ? row.title.trim().slice(0, 42) : "";
          const day = Number(row.day);
          const startHour = Number(row.start);
          const endHour = Number(row.end);
          if (!title || !Number.isInteger(day) || day < 0 || day > 6) return [];
          if (!Number.isFinite(startHour) || !Number.isFinite(endHour)) return [];
          const from = Math.max(0, Math.min(23, Math.floor(startHour)));
          const to = Math.max(0, Math.min(24, Math.ceil(endHour)));
          if (to <= from) return [];
          return [{ title, day, start: from, end: to }];
        })
      : [];
    if (unclear || !blocks.length) {
      return { unclear: true, sentence: sentence || "الصورة مش واضحة. ابعت صورة أقرب للجدول.", blocks: [] };
    }
    return { unclear: false, sentence, blocks };
  } catch {
    return null;
  }
}

function friendlyStatus(status: number): string {
  if (status === 429) return "المحاولات خلصت دلوقتي. استنى شوية وجرّب تاني.";
  if (status === 400 || status === 413) return "الصورة أو السؤال مش واضح. جرّب صورة أصغر.";
  if (status === 401 || status === 403) return "الذكاء الاصطناعي مش متاح دلوقتي.";
  return "حصل خطأ وأنا بشرح. جرّب تاني.";
}

export const askStudy = createServerFn({ method: "POST" })
  .validator((input: unknown) => parseInput(input))
  .handler(async ({ data }): Promise<AskResult> => {
    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey) return { ok: false, error: "الذكاء الاصطناعي مش متاح دلوقتي." };

    const messages = [
      { role: "system" as const, content: systemFor(data.mode) },
      ...data.messages.map((message, index) => {
        const isLast = index === data.messages.length - 1;
        const text = message.text.trim() || "شوف المحتوى ده.";
        if (message.role === "user" && isLast && data.images.length > 0) {
          return {
            role: "user" as const,
            content: [
              ...data.images.map((url) => ({
                type: "image_url" as const,
                image_url: { url, detail: "high" as const },
              })),
              { type: "text" as const, text },
            ],
          };
        }
        return { role: message.role, content: text };
      }),
    ];

    try {
      const res = await fetch("https://api.x.ai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        signal: AbortSignal.timeout(55_000),
        body: JSON.stringify({
          model: "grok-4.5",
          max_tokens: data.mode === "study" || data.mode === "exam" ? 2600 : data.mode === "quiz" ? 2200 : 1800,
          messages,
        }),
      });
      if (!res.ok) return { ok: false, error: friendlyStatus(res.status) };
      const body = (await res.json()) as {
        choices?: { message?: { content?: unknown } }[];
      };
      const text = messageText(body.choices?.[0]?.message?.content).trim();
      if (!text) return { ok: false, error: "الرد فاضي. جرّب تاني." };
      if (data.mode === "study") {
        const parsed = parseStudy(text);
        return { ok: true, text: parsed.text, extracted: parsed.extracted, unclear: parsed.unclear, quiz: parsed.quiz };
      }
      if (data.mode === "quiz" || data.mode === "exam") {
        const parsed = parseQuiz(text);
        if (!parsed) return { ok: true, text: data.mode === "exam" ? "" : text, quiz: null };
        return { ok: true, text: data.mode === "exam" ? "" : parsed.intro, quiz: parsed.quiz };
      }
      if (data.mode === "cards") {
        const parsed = parseCards(text);
        if (!parsed) return { ok: true, text, quiz: null, cards: null };
        return { ok: true, text: parsed.intro, quiz: null, cards: parsed.cards };
      }
      if (data.mode === "visual") {
        const visual = parseVisual(text);
        if (!visual) return { ok: true, text, quiz: null, visual: null };
        return { ok: true, text: visual.title, quiz: null, visual };
      }
      if (data.mode === "plan") {
        const plan = parsePlan(text);
        if (!plan) return { ok: true, text, quiz: null, plan: null };
        return { ok: true, text: plan.sentence, quiz: null, plan };
      }
      if (data.mode === "timetable") {
        const timetable = parseTimetable(text);
        if (!timetable) return { ok: true, text, quiz: null, timetable: null };
        return { ok: true, text: timetable.sentence, quiz: null, timetable };
      }
      return { ok: true, text, quiz: null };
    } catch {
      return { ok: false, error: "الاتصال اتقطع. جرّب تاني." };
    }
  });

const LANG_NAME = {
  ar: "العربية",
  en: "English",
  fr: "français",
} as const;

type LangCode = keyof typeof LANG_NAME;

export type TranslateResult = { ok: true; text: string } | { ok: false; error: string };

export const translateText = createServerFn({ method: "POST" })
  .validator((input: unknown): { text: string; from: LangCode; to: LangCode } => {
    if (!input || typeof input !== "object") throw new Error("الطلب مش واضح.");
    const raw = input as { text?: unknown; from?: unknown; to?: unknown };
    const from = raw.from === "ar" || raw.from === "en" || raw.from === "fr" ? raw.from : null;
    const to = raw.to === "ar" || raw.to === "en" || raw.to === "fr" ? raw.to : null;
    const text = typeof raw.text === "string" ? raw.text.trim().slice(0, 4000) : "";
    if (!from || !to || from === to) throw new Error("اختار لغتين مختلفين.");
    if (!text) throw new Error("اكتب الكلام الأول.");
    return { text, from, to };
  })
  .handler(async ({ data }): Promise<TranslateResult> => {
    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey) return { ok: false, error: "الترجمة مش متاحة دلوقتي." };
    try {
      const res = await fetch("https://api.x.ai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        signal: AbortSignal.timeout(45_000),
        body: JSON.stringify({
          model: "grok-4.5",
          max_tokens: 1600,
          messages: [
            {
              role: "system",
              content: `Translate from ${LANG_NAME[data.from]} to ${LANG_NAME[data.to]}. Return only the translation. Keep names, numbers, and formulas accurate. No preamble.`,
            },
            { role: "user", content: data.text },
          ],
        }),
      });
      if (!res.ok) return { ok: false, error: friendlyStatus(res.status) };
      const body = (await res.json()) as {
        choices?: { message?: { content?: unknown } }[];
      };
      const text = messageText(body.choices?.[0]?.message?.content).trim();
      if (!text) return { ok: false, error: "الترجمة فاضية. جرّب تاني." };
      return { ok: true, text };
    } catch {
      return { ok: false, error: "الاتصال اتقطع. جرّب تاني." };
    }
  });
