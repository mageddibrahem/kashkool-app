export type VisualDraft = {
  kind: "table" | "chart" | "diagram" | "timeline" | "tree" | "illustration";
  title: string;
  headers: string[];
  rows: string[][];
  points: { label: string; value: number }[];
  steps: string[];
};

function esc(value: string): string {
  return value
    .replaceAll("&", "&" + "amp;")
    .replaceAll("<", "&" + "lt;")
    .replaceAll(">", "&" + "gt;")
    .replaceAll('"', "&" + "quot;");
}

let markerSeq = 0;

function marker(): string {
  markerSeq += 1;
  return `inkarr${markerSeq}`;
}

function frame(title: string, width: number, height: number, inner: string, arrowId?: string): string {
  const defs = arrowId
    ? `<defs><marker id="${arrowId}" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0 L8 3 L0 6" fill="none" stroke="var(--color-fg, #1b2744)" stroke-width="1.2"/></marker></defs>`
    : "";
  return `<div class="drawing-frame"><svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(title)}" style="direction:ltr">${defs}<text x="${width - 20}" y="32" text-anchor="end" fill="var(--color-title, #8d4548)" font-size="18" font-weight="600" direction="rtl">${esc(title || "رسمة")}</text>${inner}</svg></div>`;
}

function table(visual: VisualDraft): string {
  const headers = visual.headers.length ? visual.headers.slice(0, 4) : visual.rows[0]?.slice(0, 4).map((_, index) => `عمود ${index + 1}`) ?? [];
  const head = headers.map((cell) => `<th style="padding:8px;text-align:right;color:var(--color-subtitle,#1b2744);font-weight:600;border-bottom:1px solid var(--color-line,#d5e3f5)">${esc(cell.slice(0, 24))}</th>`).join("");
  const body = visual.rows
    .slice(0, 6)
    .map(
      (row) =>
        `<tr>${headers
          .map((_, index) => `<td style="padding:8px;text-align:right;color:var(--color-text,#5a6780);border-top:1px solid var(--color-line,#d5e3f5);word-break:break-word">${esc((row[index] ?? "").slice(0, 40))}</td>`)
          .join("")}</tr>`,
    )
    .join("");
  return `<div class="drawing-frame"><p class="ink-title" style="margin:12px 16px 8px;text-align:right">${esc(visual.title || "جدول")}</p><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

function chart(visual: VisualDraft): string {
  const points = visual.points.slice(0, 6);
  const max = Math.max(...points.map((point) => point.value), 1);
  const row = 42;
  const height = 64 + points.length * row;
  const rows = points
    .map((point, index) => {
      const y = 52 + index * row;
      const width = Math.max(8, (point.value / max) * 250);
      const x = 360 - width;
      return `<text x="620" y="${y + 16}" text-anchor="end" fill="var(--color-subtitle, #1b2744)" font-size="15" direction="rtl">${esc(point.label.slice(0, 16))}</text><rect x="${x}" y="${y}" width="${width}" height="20" fill="var(--color-fg, #1b2744)" opacity="0.82"/><text x="${Math.max(16, x - 8)}" y="${y + 15}" text-anchor="end" fill="var(--color-text, #5a6780)" font-size="12">${esc(String(point.value))}</text>`;
    })
    .join("");
  return frame(visual.title, 640, height, rows);
}

function timeline(visual: VisualDraft): string {
  const steps = visual.steps.slice(0, 5);
  const id = marker();
  const width = 640;
  const height = 230;
  const gap = steps.length > 1 ? (width - 100) / (steps.length - 1) : 0;
  const marks = steps
    .map((step, index) => {
      const x = 50 + index * gap;
      const above = index % 2 === 0;
      return `<line x1="${x}" y1="118" x2="${x}" y2="${above ? 86 : 150}" stroke="var(--color-fg, #1b2744)" stroke-width="1"/><circle cx="${x}" cy="118" r="5" fill="var(--color-sheet, #fffdf8)" stroke="var(--color-fg, #1b2744)" stroke-width="1.4"/><text x="${x}" y="${above ? 74 : 176}" text-anchor="middle" fill="var(--color-text, #5a6780)" font-size="14" direction="rtl">${esc(step.slice(0, 14))}</text>`;
    })
    .join("");
  const line = `<line x1="40" y1="118" x2="600" y2="118" stroke="var(--color-fg, #1b2744)" stroke-width="1.4" marker-end="url(#${id})"/>`;
  return frame(visual.title, width, height, line + marks, id);
}

function tree(visual: VisualDraft): string {
  const steps = visual.steps.slice(0, 4);
  const id = marker();
  const width = 640;
  const height = 250;
  const gap = steps.length ? width / steps.length : width;
  const branches = steps
    .map((step, index) => {
      const x = gap * index + gap / 2;
      return `<line x1="${width / 2}" y1="78" x2="${x}" y2="150" stroke="var(--color-fg, #1b2744)" stroke-width="1.3" marker-end="url(#${id})"/><circle cx="${x}" cy="158" r="4" fill="none" stroke="var(--color-fg, #1b2744)"/><text x="${x}" y="188" text-anchor="middle" fill="var(--color-text, #5a6780)" font-size="14" direction="rtl">${esc(step.slice(0, 14))}</text>`;
    })
    .join("");
  const root = `<circle cx="${width / 2}" cy="70" r="7" fill="none" stroke="var(--color-subtitle, #1b2744)" stroke-width="1.4"/>`;
  return frame(visual.title, width, height, root + branches, id);
}

function illustration(visual: VisualDraft): string {
  const steps = visual.steps.slice(0, 4);
  const notes = steps
    .map((step, index) => `<text x="600" y="${88 + index * 32}" text-anchor="end" fill="var(--color-text, #5a6780)" font-size="16" direction="rtl">${esc(step.slice(0, 36))}</text>`)
    .join("");
  const inner = `<rect x="24" y="52" width="592" height="168" fill="none" stroke="var(--color-fg, #1b2744)"/><circle cx="56" cy="84" r="14" fill="none" stroke="var(--color-fg, #1b2744)"/>${notes}`;
  return frame(visual.title, 640, 240, inner);
}

function diagram(visual: VisualDraft): string {
  return timeline({ ...visual, kind: "timeline" });
}

export function renderVisual(visual: VisualDraft): string {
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
