import type { CustomPalette, PaletteId } from "@/lib/study/types";

export const PALETTE_CHOICES: { id: Exclude<PaletteId, "custom">; label: string; colors: string[] }[] = [
  { id: "paper", label: "ورق", colors: ["#8fbfa4", "#e2b48a", "#8eb4d4", "#c0b0dc", "#e0cc8a"] },
  { id: "sea", label: "بحر", colors: ["#7dbebf", "#d7c4a3", "#8eb8d4", "#9ec8c4"] },
  { id: "garden", label: "حديقة", colors: ["#9cba7a", "#d4a574", "#a8c4a0", "#c4b48a", "#e0d0a0"] },
  { id: "night", label: "ليل", colors: ["#a8b0d4", "#c4b4d4", "#d4c8a8"] },
];

const ACCENT_NAMES = ["sage", "clay", "slate", "dusk", "honey"] as const;
const CUSTOM_PROPS = [
  "--color-bg",
  "--color-bg-elevated",
  "--color-bg-subtle",
  "--color-fg",
  "--color-muted",
  "--color-border",
  "--color-border-strong",
  "--color-sage",
  "--color-sage-soft",
  "--color-clay",
  "--color-clay-soft",
  "--color-slate",
  "--color-slate-soft",
  "--color-dusk",
  "--color-dusk-soft",
  "--color-honey",
  "--color-honey-soft",
  "--color-rose",
  "--color-rose-soft",
];

function rgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((part) => part + part).join("") : clean;
  const value = Number.parseInt(full, 16);
  if (!Number.isFinite(value)) return [18, 20, 28];
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function mix(a: string, b: string, amount: number): string {
  const from = rgb(a);
  const to = rgb(b);
  const next = from.map((channel, index) => Math.round(channel + (to[index] - channel) * amount));
  return `#${next.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}

export function paintPalette(root: HTMLElement, palette: PaletteId, custom: CustomPalette) {
  root.dataset.palette = palette === "custom" ? "custom" : palette;
  if (palette !== "custom") {
    for (const prop of CUSTOM_PROPS) root.style.removeProperty(prop);
    return;
  }
  const bg = custom.bg || "#12141c";
  const accents = ACCENT_NAMES.map((_, index) => custom.accents[index] || "#8fbfa4");
  const light = (0.2126 * rgb(bg)[0] + 0.7152 * rgb(bg)[1] + 0.0722 * rgb(bg)[2]) / 255 > 0.55;
  const fg = light ? "#1a1b17" : "#f6f3ec";
  const ink = light ? "#000000" : "#ffffff";
  root.style.setProperty("--color-bg", bg);
  root.style.setProperty("--color-bg-elevated", mix(bg, ink, light ? 0.04 : 0.07));
  root.style.setProperty("--color-bg-subtle", mix(bg, ink, light ? 0.08 : 0.14));
  root.style.setProperty("--color-fg", fg);
  root.style.setProperty("--color-muted", mix(fg, bg, 0.35));
  root.style.setProperty("--color-border", mix(bg, fg, 0.18));
  root.style.setProperty("--color-border-strong", mix(bg, fg, 0.32));
  ACCENT_NAMES.forEach((name, index) => {
    root.style.setProperty(`--color-${name}`, accents[index]);
    root.style.setProperty(`--color-${name}-soft`, mix(bg, accents[index], light ? 0.16 : 0.28));
  });
  root.style.setProperty("--color-rose", mix(accents[1], accents[3], 0.5));
  root.style.setProperty("--color-rose-soft", mix(bg, mix(accents[1], accents[3], 0.5), light ? 0.16 : 0.28));
}