import type { ColorKey, CustomColors, PaperStyle, ScriptId } from "@/lib/study/types";

export const THEME_COLORS: Record<PaperStyle, Record<ColorKey, string>> = {
  lines: {
    page: "#fffdf8",
    line: "#d5e3f5",
    ground: "#efe6d4",
    title: "#8d4548",
    subtitle: "#245a86",
    text: "#161616",
    ink: "#1b2744",
  },
  cream: {
    page: "#f4ead8",
    line: "#e4d3b8",
    ground: "#e4d5c0",
    title: "#8d4548",
    subtitle: "#245a86",
    text: "#161616",
    ink: "#6a4a32",
  },
  margin: {
    page: "#fffdf8",
    line: "#d5e3f5",
    ground: "#efe6d4",
    title: "#8d4548",
    subtitle: "#245a86",
    text: "#161616",
    ink: "#1b2744",
  },
  night: {
    page: "#1a2744",
    line: "#8eb4dc",
    ground: "#0d1426",
    title: "#e7b4b0",
    subtitle: "#8eb8e0",
    text: "#f3efe6",
    ink: "#e7eef8",
  },
  walnut: {
    page: "#3c2e24",
    line: "#e2c48c",
    ground: "#241910",
    title: "#e7b4b0",
    subtitle: "#9ec4e4",
    text: "#f6efe4",
    ink: "#f6efe4",
  },
};

export const COLOR_VAR: Record<ColorKey, string> = {
  page: "--color-sheet",
  line: "--color-line",
  ground: "--color-quiet",
  title: "--color-title",
  subtitle: "--color-subtitle",
  text: "--color-text",
  ink: "--color-fg",
};

export function normalizePaper(value: string | undefined): PaperStyle {
  if (value === "cream" || value === "margin" || value === "night" || value === "walnut" || value === "lines") return value;
  return "lines";
}

export function normalizeScript(value: string | undefined): ScriptId {
  if (value === "naskh" || value === "kashkool" || value === "modern" || value === "hand" || value === "clear") return value;
  if (value === "soft") return "kashkool";
  return "clear";
}

export function themeColor(paper: PaperStyle, key: ColorKey, custom: CustomColors | null | undefined): string {
  const picked = custom?.[key];
  if (picked && /^#[0-9a-fA-F]{6}$/.test(picked)) return picked;
  return THEME_COLORS[paper][key];
}
