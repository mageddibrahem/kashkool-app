import { useStudy } from "@/lib/study/store";
import { normalizePaper, normalizeScript, themeColor } from "@/lib/study/theme";
import type { ColorKey, PaperStyle, ScriptId } from "@/lib/study/types";

const THEMES: { id: PaperStyle; label: string }[] = [
  { id: "lines", label: "ورق أبيض" },
  { id: "cream", label: "ورق كريمي" },
  { id: "margin", label: "هامش أحمر" },
  { id: "night", label: "ليل كحلي" },
  { id: "walnut", label: "ليل بني" },
];

const FONTS: { id: ScriptId; label: string; family: string }[] = [
  { id: "clear", label: "واضح", family: '"IBM Plex Sans Arabic", sans-serif' },
  { id: "naskh", label: "نسخ", family: '"Noto Naskh Arabic", serif' },
  { id: "kashkool", label: "كشكول", family: '"Cairo", sans-serif' },
  { id: "modern", label: "حديث", family: '"Readex Pro", sans-serif' },
  { id: "hand", label: "خط إيد", family: '"Aref Ruqaa", serif' },
];

const COLOR_FIELDS: { key: ColorKey; label: string }[] = [
  { key: "page", label: "الصفحة" },
  { key: "line", label: "الخطوط" },
  { key: "ground", label: "الخلفية" },
  { key: "title", label: "العنوان" },
  { key: "subtitle", label: "الفرعي" },
  { key: "text", label: "النص" },
  { key: "ink", label: "الحبر" },
];

export function PaperSamples() {
  const settings = useStudy((s) => s.settings);
  const setSettings = useStudy((s) => s.setSettings);
  const paper = normalizePaper(settings.paperStyle);
  const script = normalizeScript(settings.script);
  const face = FONTS.find((item) => item.id === script) ?? FONTS[0];

  function setColor(key: ColorKey, value: string) {
    if (!/^#[0-9a-fA-F]{6}$/.test(value)) return;
    setSettings({ customColors: { ...(settings.customColors ?? {}), [key]: value } });
  }

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div className="w-full rounded-sm p-4" style={{ background: "var(--color-quiet)" }}>
        <div
          className="paper-face relative mx-auto w-full max-w-sm overflow-hidden rounded-sm border border-border p-5"
          aria-label="معاينة الورقة"
          style={{ fontFamily: face.family, fontSize: script === "hand" ? "1.35rem" : undefined }}
        >
          <p className="ink-title text-2xl">كشكول</p>
          <p className="ink-sub mt-3 text-lg">عنوان فرعي</p>
          <p className="ink-copy mt-3 leading-8">ورقة المذاكرة، والحبر على السطر.</p>
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {THEMES.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-label={item.label}
            aria-pressed={paper === item.id}
            className={"paper-face h-16 w-12 shrink-0 rounded-sm border " + (paper === item.id ? "border-fg" : "border-border")}
            data-sample={item.id}
            onClick={() => setSettings({ paperStyle: item.id, customColors: null })}
          />
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {FONTS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-label={item.label}
            aria-pressed={script === item.id}
            className={
              "paper-face inline-flex h-20 w-24 shrink-0 items-center justify-center rounded-sm border px-2 text-center " +
              (script === item.id ? "border-fg" : "border-border")
            }
            style={{ fontFamily: item.family, fontSize: item.id === "hand" ? "1.25rem" : "1rem" }}
            onClick={() =>
              setSettings({
                script: item.id,
                bodyFont: item.id === "kashkool" ? "cairo" : item.id === "modern" ? "readex" : "plex",
                headingFont: item.id === "kashkool" ? "cairo" : item.id === "modern" ? "readex" : "plex",
              })
            }
          >
            <span className="ink-title">{item.label}</span>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        {COLOR_FIELDS.map((item) => {
          const shown = themeColor(paper, item.key, settings.customColors);
          return (
            <label key={item.key} className="flex w-16 shrink-0 flex-col items-center gap-1">
              <span className="relative inline-flex size-11 items-center justify-center rounded-sm border border-border bg-[var(--color-sheet)]">
                <span className="size-6 rounded-sm border border-border" style={{ background: shown }} />
                <input
                  type="color"
                  aria-label={item.label}
                  value={shown}
                  className="absolute inset-0 cursor-pointer opacity-0"
                  onChange={(event) => setColor(item.key, event.target.value)}
                />
              </span>
              <span className="text-center text-[11px] leading-tight text-muted">{item.label}</span>
            </label>
          );
        })}
      </div>
      <button type="button" className="h-11 rounded-md border border-border px-3 text-sm" onClick={() => setSettings({ customColors: null })}>
        الألوان الأصلية
      </button>
    </div>
  );
}

export function SheetGate({
  open,
  confirmLabel,
  onClose,
  onConfirm,
}: {
  open: boolean;
  confirmLabel: string;
  onClose: () => void;
  onConfirm: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[75] overflow-y-auto bg-fg/20 p-4" onClick={onClose}>
      <div
        className="read-plain mx-auto flex max-w-5xl flex-col items-center gap-5 rounded-sm border border-border px-4 py-6"
        role="dialog"
        aria-label="شكل الورقة"
        onClick={(event) => event.stopPropagation()}
      >
        <PaperSamples />
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" className="h-11 rounded-md bg-paper px-4 text-sm font-medium text-ink" onClick={onConfirm}>
            {confirmLabel}
          </button>
          <button type="button" className="h-11 rounded-md px-3 text-sm text-muted" onClick={onClose}>
            رجوع
          </button>
        </div>
      </div>
    </div>
  );
}
