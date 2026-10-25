import type { PDFDocumentProxy } from "pdfjs-dist";
import { EN_WORDS } from "@/lib/study/en-words";

const PRESENTATION = /[\uFE70-\uFEFF]/;
const ARABIC = /[\u0600-\u06FF\uFE70-\uFEFF]/;
const SINGLE = /^[\p{L}\p{M}\p{N}]$/u;
const SHORT = new Set(["a", "i", "an", "or", "of", "in", "on", "to", "is", "it", "be", "as", "at", "by", "we", "if", "so", "do", "no", "up", "us", "my", "me", "he", "am", "oh", "ok", "vs"]);
const DICT = new Set(EN_WORDS.split(" "));

type Glyph = { str: string; x: number; y: number; w: number; h: number };

export type PageReading = { text: string; fragmented: boolean; spaced: boolean };

function readGlyphs(items: unknown[]): Glyph[] {
  const glyphs: Glyph[] = [];
  for (const item of items) {
    if (!item || typeof item !== "object" || !("str" in item)) continue;
    const str = (item as { str?: unknown }).str;
    if (typeof str !== "string" || !str) continue;
    const transform = (item as { transform?: unknown }).transform;
    const row = Array.isArray(transform) ? transform : [];
    const x = Number(row[4]) || 0;
    const y = Number(row[5]) || 0;
    const w = Number((item as { width?: unknown }).width) || 0;
    const h = Math.abs(Number((item as { height?: unknown }).height) || Number(row[3]) || 0);
    glyphs.push({ str: str.replace(/\u00a0/g, " "), x, y, w, h });
  }
  return glyphs;
}

function clusterLines(glyphs: Glyph[]): Glyph[][] {
  const ordered = [...glyphs].sort((a, b) => b.y - a.y || a.x - b.x);
  const lines: Glyph[][] = [];
  for (const glyph of ordered) {
    const line = lines[lines.length - 1];
    const ref = line?.[0];
    const tol = Math.max(3, (ref?.h || glyph.h || 12) * 0.45);
    if (line && ref && Math.abs(ref.y - glyph.y) <= tol) line.push(glyph);
    else lines.push([glyph]);
  }
  return lines;
}

function collapseSpaced(line: string): string {
  const parts = line.split(" ");
  const meaningful = parts.filter(Boolean);
  const singles = meaningful.filter((part) => SINGLE.test(part));
  if (singles.length < 3 || singles.length < meaningful.length * 0.45) return meaningful.join(" ");
  const words: string[] = [];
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

function logicalWord(word: string): string {
  if (!ARABIC.test(word)) return word.normalize("NFKC");
  if (!PRESENTATION.test(word)) return word.normalize("NFKC");
  return [...word].reverse().join("").normalize("NFKC");
}

function isWord(word: string): boolean {
  if (word.length <= 2) return SHORT.has(word);
  if (DICT.has(word)) return true;
  if (word.length >= 6 && word.endsWith("s") && DICT.has(word.slice(0, -1))) return true;
  if (word.length >= 7 && word.endsWith("es") && DICT.has(word.slice(0, -2))) return true;
  if (word.length >= 7 && word.endsWith("ing") && (DICT.has(word.slice(0, -3)) || DICT.has(`${word.slice(0, -3)}e`))) return true;
  if (word.length >= 6 && word.endsWith("ed") && (DICT.has(word.slice(0, -2)) || DICT.has(word.slice(0, -1)))) return true;
  if (word.length >= 6 && word.endsWith("d") && DICT.has(word.slice(0, -1))) return true;
  return false;
}

function segmentLetters(text: string): string[] | null {
  const n = text.length;
  if (!n) return [];
  const best: ({ score: number; cut: number } | null)[] = Array.from({ length: n + 1 }, () => null);
  best[n] = { score: 0, cut: n };
  for (let index = n - 1; index >= 0; index -= 1) {
    let winner: { score: number; cut: number } | null = null;
    const limit = Math.min(n, index + 28);
    for (let end = index + 1; end <= limit; end += 1) {
      const slice = text.slice(index, end);
      if (!isWord(slice)) continue;
      const rest = best[end];
      if (!rest) continue;
      const weight = slice.length <= 2 ? 4 : slice.length * slice.length;
      const score = weight + rest.score;
      if (!winner || score > winner.score) winner = { score, cut: end };
    }
    best[index] = winner;
  }
  if (!best[0]) return null;
  const words: string[] = [];
  let cursor = 0;
  while (cursor < n) {
    const next = best[cursor];
    if (!next || next.cut <= cursor) return null;
    words.push(text.slice(cursor, next.cut));
    cursor = next.cut;
  }
  return words;
}

function applyCase(original: string, words: string[]): string {
  const letters = original.replace(/[^A-Za-z]/g, "");
  const allCaps = letters.length > 1 && letters === letters.toUpperCase();
  if (allCaps) return words.map((word) => word.toUpperCase()).join(" ");
  const cap = letters[0] === letters[0]?.toUpperCase() && letters[0] !== letters[0]?.toLowerCase();
  return words
    .map((word, index) => (index === 0 && cap ? word.charAt(0).toUpperCase() + word.slice(1) : word))
    .join(" ");
}

function joinPieces(parts: string[]): string {
  let out = "";
  for (const part of parts) {
    if (!out) {
      out = part;
      continue;
    }
    const prev = out[out.length - 1] ?? "";
    const next = part[0] ?? "";
    const prevLetter = /[A-Za-z0-9]/.test(prev);
    const nextLetter = /[A-Za-z0-9]/.test(next);
    const bullet = /[•·▪◦●]/.test(prev);
    const sentence = /[.:;!?]/.test(prev) && nextLetter;
    out += (prevLetter && nextLetter) || bullet || sentence ? ` ${part}` : part;
  }
  return out;
}

function tokenCores(line: string): string[] {
  return line.split(/\s+/).flatMap((token) => token.match(/[A-Za-z]+/g) ?? []);
}

function needsLatinRepair(line: string): boolean {
  const tokens = tokenCores(line);
  if (tokens.length < 2) {
    if (tokens.length !== 1 || tokens[0].length < 12) return false;
    const seg = segmentLetters(tokens[0].toLowerCase());
    return !!seg && seg.length >= 2;
  }
  const bad = tokens.filter((token) => !isWord(token.toLowerCase()));
  if (bad.length >= 2 && bad.length / tokens.length >= 0.3) return true;
  const avg = tokens.reduce((sum, token) => sum + token.length, 0) / tokens.length;
  return tokens.length >= 3 && bad.length >= 1 && avg <= 3.3;
}

function segmentLatinLine(line: string): string | null {
  const pieces = line.replace(/\s+/g, "").match(/[A-Za-z]+|[^A-Za-z]+/g);
  if (!pieces) return null;
  const built = pieces.map((part) => {
    if (!/^[A-Za-z]+$/.test(part)) return part;
    const words = segmentLetters(part.toLowerCase());
    if (!words?.length) return part;
    return applyCase(part, words);
  });
  const next = joinPieces(built).replace(/\s{2,}/g, " ").trim();
  if (next.toLowerCase() === line.replace(/\s+/g, " ").trim().toLowerCase()) return null;
  return next;
}

function repairArabicLine(line: string): string {
  const collapsed = collapseSpaced(line.trim());
  if (!collapsed) return "";
  const words = collapsed.split(/\s+/).filter(Boolean).map(logicalWord);
  const arabic = words.filter((word) => ARABIC.test(word)).length;
  if (PRESENTATION.test(line) && arabic >= words.length / 2) words.reverse();
  return words.join(" ");
}

export function repairDisplayLine(line: string): string {
  const trimmed = line.replace(/\u00a0/g, " ").trim();
  if (!trimmed) return "";
  const arabic = (trimmed.match(/[\u0600-\u06FF]/g) ?? []).length;
  const latin = (trimmed.match(/[A-Za-z]/g) ?? []).length;
  if (arabic > latin) return repairArabicLine(trimmed);
  const collapsed = collapseSpaced(trimmed);
  if (!needsLatinRepair(collapsed)) return collapsed;
  return segmentLatinLine(collapsed) ?? collapsed;
}

export function repairReading(input: string): string {
  return input
    .replace(/\u00a0/g, " ")
    .split(/\n/)
    .map((line) => repairDisplayLine(line))
    .filter((line) => line.length > 0)
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function isFragmented(text: string): boolean {
  const tokens = text.split(/\s+/).filter(Boolean);
  if (tokens.length < 6) return false;
  const singles = tokens.filter((token) => [...token].length <= 1);
  return singles.length >= 6 && singles.length / tokens.length >= 0.4;
}

export function selectionLooksBroken(input: string): boolean {
  const trimmed = input.replace(/\u00a0/g, " ").trim();
  if (!trimmed) return false;
  if (isFragmented(trimmed)) return true;
  return trimmed.split(/\n/).some((line) => {
    const bit = line.replace(/\s+/g, " ").trim();
    if (!bit) return false;
    const arabic = (bit.match(/[\u0600-\u06FF]/g) ?? []).length;
    const latin = (bit.match(/[A-Za-z]/g) ?? []).length;
    if (arabic > latin) {
      const tokens = bit.split(/\s+/).filter(Boolean);
      const singles = tokens.filter((token) => [...token].length <= 1);
      return tokens.length >= 4 && singles.length / tokens.length >= 0.45;
    }
    if (needsLatinRepair(bit)) return true;
    return bit.split(/\s+/).some((token) => {
      const letters = token.replace(/[^A-Za-z]/g, "");
      return letters.length >= 20 && !isWord(letters.toLowerCase());
    });
  });
}

export function sourceIsSpaced(items: unknown[]): boolean {
  const glyphs = readGlyphs(items).filter((glyph) => glyph.str.trim());
  if (glyphs.length < 8) return false;
  const singles = glyphs.filter((glyph) => [...glyph.str.trim()].length <= 1);
  return singles.length / glyphs.length >= 0.55;
}

function looksChopped(text: string, spaced: boolean): boolean {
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

function lineRaw(glyphs: Glyph[]): string {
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
      const gap = glyph.x - (prev.x + Math.max(prev.w, 0));
      const size = Math.max(glyph.h, prev.h, 8);
      if (gap > size * 0.28) out += " ";
    }
    out += piece.trim();
  }
  return out.replace(/[ \t]{2,}/g, " ").trim();
}

export function plainPdfText(items: unknown[]): string {
  const parts: string[] = [];
  for (const item of items) {
    if (!item || typeof item !== "object" || !("str" in item)) continue;
    const str = (item as { str?: unknown }).str;
    if (typeof str !== "string" || !str) continue;
    parts.push(str);
  }
  return parts.join("").replace(/[ \t]{2,}/g, " ").trim();
}

export function assemblePageText(items: unknown[]): PageReading {
  const glyphs = readGlyphs(items);
  if (!glyphs.length) return { text: "", fragmented: false, spaced: false };
  const spaced = sourceIsSpaced(items);
  const lines = clusterLines(glyphs).map(lineRaw).filter(Boolean);
  const text = lines
    .map((line) => {
      const arabic = (line.match(/[\u0600-\u06FF]/g) ?? []).length;
      const latin = (line.match(/[A-Za-z]/g) ?? []).length;
      if (arabic > latin) return repairArabicLine(line);
      return line.replace(/\s+/g, " ").trim();
    })
    .filter(Boolean)
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, 3500);
  const fragmented = selectionLooksBroken(lines.join("\n")) || looksChopped(text, spaced);
  return { text: fragmented ? "" : text, fragmented, spaced };
}

async function pdfjs() {
  const lib = await import("pdfjs-dist");
  lib.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
  return lib;
}

export async function openPdf(data: ArrayBuffer): Promise<PDFDocumentProxy> {
  const lib = await pdfjs();
  return lib
    .getDocument({
      data: data.slice(0),
      disableFontFace: true,
      useSystemFonts: false,
      cMapUrl: "/pdfjs/cmaps/",
      cMapPacked: true,
      standardFontDataUrl: "/pdfjs/standard_fonts/",
    })
    .promise;
}

export async function renderPdfPageImage(doc: PDFDocumentProxy, pageNumber: number): Promise<string | null> {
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
  await pdfPage.render({ canvasContext: ctx, canvas, viewport }).promise;
  let url = canvas.toDataURL("image/jpeg", 0.72);
  if (url.length > 900_000) url = canvas.toDataURL("image/jpeg", 0.5);
  if (!url.startsWith("data:image/jpeg") || url.length > 900_000) return null;
  return url;
}

export async function renderSelectionImage(
  doc: PDFDocumentProxy,
  pageNumber: number,
  rects: { x: number; y: number; w: number; h: number }[],
): Promise<string | null> {
  if (typeof document === "undefined" || !rects.length) return null;
  const pdfPage = await doc.getPage(pageNumber);
  const base = pdfPage.getViewport({ scale: 1 });
  const scale = Math.min(2, 1600 / Math.max(base.width, base.height));
  const viewport = pdfPage.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.ceil(viewport.width));
  canvas.height = Math.max(1, Math.ceil(viewport.height));
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await pdfPage.render({ canvasContext: ctx, canvas, viewport }).promise;
  const pad = 0.012;
  const left = Math.max(0, Math.min(...rects.map((rect) => rect.x)) - pad);
  const top = Math.max(0, Math.min(...rects.map((rect) => rect.y)) - pad);
  const right = Math.min(1, Math.max(...rects.map((rect) => rect.x + rect.w)) + pad);
  const bottom = Math.min(1, Math.max(...rects.map((rect) => rect.y + rect.h)) + pad);
  const sx = Math.max(0, Math.floor(left * canvas.width));
  const sy = Math.max(0, Math.floor(top * canvas.height));
  const sw = Math.max(1, Math.min(canvas.width - sx, Math.ceil((right - left) * canvas.width)));
  const sh = Math.max(1, Math.min(canvas.height - sy, Math.ceil((bottom - top) * canvas.height)));
  const crop = document.createElement("canvas");
  crop.width = sw;
  crop.height = sh;
  const cropCtx = crop.getContext("2d");
  if (!cropCtx) return null;
  cropCtx.drawImage(canvas, sx, sy, sw, sh, 0, 0, sw, sh);
  let url = crop.toDataURL("image/jpeg", 0.82);
  if (url.length > 900_000) url = crop.toDataURL("image/jpeg", 0.6);
  if (!url.startsWith("data:image/jpeg") || url.length > 900_000) return null;
  return url;
}

export async function readPdfForAsk(data: ArrayBuffer): Promise<{ text: string; images: string[] }> {
  const doc = await openPdf(data);
  const last = Math.min(doc.numPages, 8);
  const chunks: string[] = [];
  const images: string[] = [];
  for (let index = 1; index <= last; index += 1) {
    const page = await doc.getPage(index);
    const content = await page.getTextContent();
    const reading = assemblePageText(content.items);
    if (reading.fragmented || !reading.text) {
      if (images.length < 4) {
        const image = await renderPdfPageImage(doc, index);
        if (image) images.push(image);
      }
    } else {
      chunks.push(reading.text);
    }
    if (chunks.join("\n").length > 7000) break;
  }
  return { text: chunks.join("\n").slice(0, 7000).trim(), images };
}

export async function extractPdfText(data: ArrayBuffer): Promise<string> {
  const reading = await readPdfForAsk(data);
  return reading.text;
}
