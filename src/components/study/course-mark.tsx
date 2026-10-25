import type { CourseInk, CourseMark } from "@/lib/study/types";

export const COURSE_MARKS: { id: CourseMark; label: string }[] = [
  { id: "auto", label: "تلقائي" },
  { id: "mortar", label: "هاون" },
  { id: "heart", label: "قلب" },
  { id: "lung", label: "رئة" },
  { id: "molecule", label: "تركيب" },
];

export const COURSE_INKS: { id: CourseInk; label: string }[] = [
  { id: "navy", label: "كحلي" },
  { id: "brown", label: "بني" },
  { id: "blue", label: "أزرق" },
  { id: "red", label: "أحمر هادي" },
];

export function foldName(value: string) {
  return value
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/\s+/g, " ")
    .trim();
}

export type GlyphKind =
  | "mortar"
  | "heart"
  | "lung"
  | "molecule"
  | "bone"
  | "cell"
  | "germ"
  | "leaf"
  | "wave"
  | "angle"
  | "bars"
  | "eye"
  | "tooth"
  | "neuron"
  | "blade"
  | "cross"
  | "pen"
  | "scales"
  | "screen"
  | "bowl"
  | "head"
  | "coin"
  | "scroll"
  | "book"
  | "flask"
  | "star";

const FALLBACK: GlyphKind[] = ["book", "pen", "flask", "leaf", "star", "scroll"];

function has(name: string, piece: string) {
  return name.includes(piece);
}

export function iconFromName(name: string): GlyphKind {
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
  for (const char of folded || "ك") hash = (hash * 33 + char.charCodeAt(0)) >>> 0;
  return FALLBACK[hash % FALLBACK.length] ?? "book";
}

export function resolveGlyph(name: string, mark?: CourseMark): GlyphKind {
  if (mark === "mortar" || mark === "heart" || mark === "lung" || mark === "molecule") return mark;
  return iconFromName(name);
}

function GlyphPath({ kind }: { kind: GlyphKind }) {
  if (kind === "mortar") {
    return (
      <>
        <path d="M14 8 C16 14, 22 16, 30 26" />
        <circle cx="13" cy="8" r="2.2" />
        <path d="M9 27 H39" />
        <path d="M11 27 C13 38, 35 38, 37 27" />
        <path d="M18 38 H30" />
      </>
    );
  }
  if (kind === "heart") return <path d="M24 40 C9 28, 7 16, 16 13 C21 11, 24 17, 24 17 C24 17, 27 11, 32 13 C41 16, 39 28, 24 40" />;
  if (kind === "lung") {
    return (
      <>
        <path d="M24 7 V16" />
        <path d="M24 16 C15 16, 9 21, 11 35 C16 28, 20 26, 24 25" />
        <path d="M24 16 C33 16, 39 21, 37 35 C32 28, 28 26, 24 25" />
      </>
    );
  }
  if (kind === "molecule") {
    return (
      <>
        <path d="M24 22 V8" />
        <path d="M22 22 L10 34" />
        <path d="M26 22 L38 34" />
        <circle cx="24" cy="22" r="2.6" />
        <circle cx="24" cy="8" r="2.6" />
        <circle cx="10" cy="34" r="2.6" />
        <circle cx="38" cy="34" r="2.6" />
      </>
    );
  }
  if (kind === "bone") {
    return (
      <>
        <circle cx="14" cy="14" r="5" />
        <path d="M17 18 L30 31" />
        <circle cx="34" cy="34" r="6" />
      </>
    );
  }
  if (kind === "cell") {
    return (
      <>
        <circle cx="24" cy="24" r="14" />
        <circle cx="24" cy="24" r="4.5" />
      </>
    );
  }
  if (kind === "germ") {
    return (
      <>
        <circle cx="24" cy="24" r="7" />
        <path d="M24 10 V14" />
        <path d="M24 34 V38" />
        <path d="M10 24 H14" />
        <path d="M34 24 H38" />
        <path d="M14 14 L17 17" />
        <path d="M31 31 L34 34" />
        <path d="M34 14 L31 17" />
        <path d="M17 31 L14 34" />
      </>
    );
  }
  if (kind === "leaf") {
    return (
      <>
        <path d="M24 40 C24 40, 10 28, 14 16 C20 8, 36 10, 36 22 C34 32, 24 40, 24 40" />
        <path d="M24 36 C24 26, 26 18, 32 12" />
      </>
    );
  }
  if (kind === "wave") return <path d="M6 28 C12 16, 18 16, 24 28 C30 40, 36 40, 42 28" />;
  if (kind === "angle") {
    return (
      <>
        <path d="M8 38 L24 10 L40 38" />
        <path d="M16 38 H26" />
      </>
    );
  }
  if (kind === "bars") {
    return (
      <>
        <path d="M12 36 V22" />
        <path d="M22 36 V14" />
        <path d="M32 36 V24" />
        <path d="M8 38 H40" />
      </>
    );
  }
  if (kind === "eye") {
    return (
      <>
        <path d="M6 24 C14 14, 34 14, 42 24 C34 34, 14 34, 6 24" />
        <circle cx="24" cy="24" r="4" />
      </>
    );
  }
  if (kind === "tooth") return <path d="M16 12 H32 C34 20, 36 24, 33 36 C30 28, 27 26, 24 26 C21 26, 18 28, 15 36 C12 24, 14 20, 16 12" />;
  if (kind === "neuron") {
    return (
      <>
        <circle cx="24" cy="18" r="6" />
        <path d="M24 24 V38" />
        <path d="M24 32 L16 38" />
        <path d="M24 32 L32 38" />
        <path d="M19 14 L12 8" />
        <path d="M29 14 L36 8" />
      </>
    );
  }
  if (kind === "blade") {
    return (
      <>
        <path d="M14 36 L32 12" />
        <path d="M28 10 H38 L34 18" />
      </>
    );
  }
  if (kind === "cross") {
    return (
      <>
        <path d="M24 8 V40" />
        <path d="M12 22 H36" />
      </>
    );
  }
  if (kind === "pen") {
    return (
      <>
        <path d="M16 36 L34 14" />
        <path d="M32 10 L38 16 L34 18" />
        <path d="M14 40 L18 34" />
      </>
    );
  }
  if (kind === "scales") {
    return (
      <>
        <path d="M24 8 V36" />
        <path d="M12 38 H36" />
        <path d="M12 16 H36" />
        <path d="M12 16 L8 26 H16 L12 16" />
        <path d="M36 16 L32 26 H40 L36 16" />
      </>
    );
  }
  if (kind === "screen") {
    return (
      <>
        <path d="M10 12 H38 V30 H10 Z" />
        <path d="M18 36 H30" />
        <path d="M24 30 V36" />
      </>
    );
  }
  if (kind === "bowl") {
    return (
      <>
        <path d="M12 18 H36" />
        <path d="M14 18 C14 32, 34 32, 34 18" />
        <path d="M20 34 H28" />
      </>
    );
  }
  if (kind === "head") {
    return (
      <>
        <circle cx="24" cy="16" r="8" />
        <path d="M12 40 C14 28, 34 28, 36 40" />
      </>
    );
  }
  if (kind === "coin") {
    return (
      <>
        <circle cx="24" cy="24" r="14" />
        <path d="M24 16 V32" />
      </>
    );
  }
  if (kind === "scroll") {
    return (
      <>
        <path d="M16 12 H32 C36 12, 36 16, 32 16 H18 C14 16, 14 20, 18 20 H34 V36 H16 C12 36, 12 32, 16 32" />
      </>
    );
  }
  if (kind === "flask") {
    return (
      <>
        <path d="M20 8 H28" />
        <path d="M22 8 V18 L12 36 C12 40, 36 40, 36 36 L26 18 V8" />
        <path d="M16 28 H32" />
      </>
    );
  }
  if (kind === "star") return <path d="M24 8 L27 18 H38 L29 24 L32 36 L24 29 L16 36 L19 24 L10 18 H21 Z" />;
  return (
    <>
      <path d="M12 12 H24 V38 H12 C16 34, 16 16, 12 12" />
      <path d="M36 12 H24 V38 H36 C32 34, 32 16, 36 12" />
    </>
  );
}

export function CourseGlyph({
  name,
  mark,
  color = "navy",
  className = "",
}: {
  name: string;
  mark?: CourseMark;
  color?: CourseInk;
  className?: string;
}) {
  const kind = resolveGlyph(name, mark);
  return (
    <span className={`course-glyph glyph-${color} inline-flex items-center justify-center ${className}`} aria-hidden="true">
      <svg viewBox="0 0 48 48" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <GlyphPath kind={kind} />
      </svg>
    </span>
  );
}
