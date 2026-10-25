import type { FontSize, InkId, Note, PaperStyle, SheetDirection } from "@/lib/study/types";
import { normalizePaper, THEME_COLORS } from "@/lib/study/theme";

const MARGIN = 56;

export type SheetLook = {
  paper?: PaperStyle;
  ink?: InkId;
  direction?: SheetDirection;
  font?: FontSize;
};

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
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
      } else {
        line = trial;
      }
    }
    if (line) lines.push(line);
  }
  return lines;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("تعذر رسم الصورة"));
    image.src = src;
  });
}

function pageSize(direction: SheetDirection): { width: number; height: number } {
  return direction === "landscape" ? { width: 1123, height: 794 } : { width: 794, height: 1123 };
}

function fontPx(size: FontSize): number {
  if (size === "sm") return 18;
  if (size === "lg") return 26;
  return 22;
}

function paintPaper(ctx: CanvasRenderingContext2D, width: number, height: number, paper: PaperStyle) {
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

async function canvasJpeg(
  width: number,
  height: number,
  paper: PaperStyle,
  draw: (ctx: CanvasRenderingContext2D) => void,
): Promise<{ jpeg: Uint8Array; width: number; height: number }> {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("تعذر تجهيز الصفحة");
  paintPaper(ctx, width, height, paper);
  ctx.direction = "rtl";
  ctx.textAlign = "right";
  draw(ctx);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.84));
  if (!blob) throw new Error("تعذر حفظ الصفحة");
  return { jpeg: new Uint8Array(await blob.arrayBuffer()), width, height };
}

export async function noteToPdf(note: Note, look: SheetLook = {}): Promise<Uint8Array> {
  await document.fonts.ready;
  const paper = look.paper ?? "lines";
  const theme = THEME_COLORS[normalizePaper(paper)];
  const direction = look.direction ?? "portrait";
  const bodySize = fontPx(look.font ?? "md");
  const { width, height } = pageSize(direction);
  const images: HTMLImageElement[] = [];
  for (const item of note.images?.slice(0, 4) ?? []) {
    try {
      images.push(await loadImage(item.dataUrl));
    } catch {
      /* skip a broken image */
    }
  }
  const measure = document.createElement("canvas").getContext("2d");
  if (!measure) throw new Error("تعذر تجهيز الصفحة");
  measure.font = `400 ${bodySize}px IBM Plex Sans Arabic, sans-serif`;
  const bodyLines = wrapLines(measure, note.body || "", width - MARGIN * 2);
  const pages: { jpeg: Uint8Array; width: number; height: number }[] = [];
  let cursor = 0;
  let imageCursor = 0;
  let first = true;
  while (first || cursor < bodyLines.length || imageCursor < images.length) {
    first = false;
    const start = cursor;
    const startImage = imageCursor;
    pages.push(
      await canvasJpeg(width, height, paper, (ctx) => {
        let y = MARGIN;
        ctx.fillStyle = theme.title;
        if (pages.length === 0) {
          ctx.font = `600 ${bodySize + 8}px IBM Plex Sans Arabic, sans-serif`;
          ctx.fillText(note.title || "نوت", width - MARGIN, y + bodySize + 8, width - MARGIN * 2);
          y += bodySize + 28;
          ctx.fillStyle = theme.subtitle;
          ctx.font = "400 16px IBM Plex Sans Arabic, sans-serif";
          const when = new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium", timeStyle: "short" }).format(note.updatedAt);
          ctx.fillText(when, width - MARGIN, y);
          y += 36;
        }
        ctx.fillStyle = theme.text;
        ctx.font = `400 ${bodySize}px IBM Plex Sans Arabic, sans-serif`;
        const lineH = bodySize + 12;
        while (cursor < bodyLines.length && y < height - MARGIN - lineH) {
          ctx.fillText(bodyLines[cursor] || " ", width - MARGIN, y, width - MARGIN * 2);
          y += bodyLines[cursor] ? lineH : Math.round(lineH / 2);
          cursor += 1;
        }
        while (imageCursor < images.length && y < height - MARGIN - 180) {
          const image = images[imageCursor];
          const maxW = width - MARGIN * 2;
          const scale = Math.min(maxW / image.width, 220 / image.height, 1);
          const w = image.width * scale;
          const h = image.height * scale;
          ctx.drawImage(image, width - MARGIN - w, y, w, h);
          y += h + 16;
          imageCursor += 1;
        }
      }),
    );
    if (cursor === start && imageCursor === startImage) break;
  }
  return imagesToPdf(pages);
}

function imagesToPdf(pages: { jpeg: Uint8Array; width: number; height: number }[]): Uint8Array {
  const enc = new TextEncoder();
  const objects: Uint8Array[] = [];
  const add = (value: string) => objects.push(enc.encode(value));
  const kids = pages.map((_, index) => `${3 + index * 3} 0 R`).join(" ");
  add("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
  add(`2 0 obj\n<< /Type /Pages /Count ${pages.length} /Kids [${kids}] >>\nendobj\n`);
  pages.forEach((page, index) => {
    const pageId = 3 + index * 3;
    const pdfW = page.width >= page.height ? 842 : 595;
    const pdfH = page.width >= page.height ? 595 : 842;
    const content = `q\n${pdfW} 0 0 ${pdfH} 0 0 cm\n/Im0 Do\nQ\n`;
    add(
      `${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pdfW} ${pdfH}] /Contents ${pageId + 1} 0 R /Resources << /XObject << /Im0 ${pageId + 2} 0 R >> >> >>\nendobj\n`,
    );
    add(`${pageId + 1} 0 obj\n<< /Length ${content.length} >>\nstream\n${content}endstream\nendobj\n`);
    const head = enc.encode(
      `${pageId + 2} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${page.width} /Height ${page.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.jpeg.length} >>\nstream\n`,
    );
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

export function downloadBytes(filename: string, bytes: Uint8Array, mime: string) {
  const blob = new Blob([Uint8Array.from(bytes)], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}