import { useEffect, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { ConfirmDelete } from "@/components/study/confirm-delete";
import { SheetGate } from "@/components/study/paper-samples";
import { downloadText } from "@/lib/study/ics";
import { compressImage } from "@/lib/study/images";
import { downloadBytes, noteToPdf } from "@/lib/study/pdf-note";
import { useStudy } from "@/lib/study/store";

function safeName(name: string): string {
  return name.replace(/[\\/:*?"<>|]/g, "").trim().slice(0, 40) || "نوت";
}

export function NotesPane({ focusId }: { focusId?: string | null }) {
  const ready = useStudy((s) => s.ready);
  const notes = useStudy((s) => s.notes);
  const updateNote = useStudy((s) => s.updateNote);
  const deleteNote = useStudy((s) => s.deleteNote);
  const addNote = useStudy((s) => s.addNote);
  const [openId, setOpenId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [afterSheet, setAfterSheet] = useState<null | "new" | "pdf">(null);
  const note = notes.find((item) => item.id === openId) ?? null;
  const sorted = [...notes].sort((a, b) => b.updatedAt - a.updatedAt);

  useEffect(() => {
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
        font: settings.font,
      });
      downloadBytes(`${safeName(note.title)}.pdf`, bytes, "application/pdf");
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر تصدير PDF.");
    }
  }

  async function addImage(file: File | undefined) {
    if (!note || !file) return;
    try {
      const dataUrl = await compressImage(file);
      const images = [...(note.images ?? []), { id: crypto.randomUUID(), dataUrl }].slice(0, 4);
      updateNote(note.id, { images });
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر إضافة الصورة.");
    }
  }

  return (
    <div className="reading flex min-h-0 min-w-0 flex-1 flex-col lg:flex-row">
      <aside className={"flex min-h-0 w-full flex-col border-border lg:w-80 lg:border-e " + (note ? "hidden lg:flex" : "flex")}>
        <header className="bar-row safe-top border-b border-border px-4 py-4">
          <div>
            <p className="text-sm">نوتس</p>
            <h1 className="ink-title text-2xl font-semibold">مذكراتي</h1>
          </div>
          <button
            type="button"
            className="h-11 rounded-xl bg-paper px-4 text-sm font-medium text-ink"
            onClick={() => setAfterSheet("new")}
          >
            نوت جديد
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          {sorted.length === 0 ? <p className="px-2 py-8 text-sm text-muted">لسه مفيش نوتس. احفظ شرح من الشات، أو ابدأ نوت من هنا.</p> : null}
          {sorted.map((item) => (
            <button
              key={item.id}
              type="button"
              className={"mb-2 w-full rounded-sm border px-3 py-3 text-start " + (item.id === openId ? "border-fg bg-[var(--color-sheet)]" : "border-border")}
              onClick={() => setOpenId(item.id)}
            >
              <span className="ink-sub block truncate font-medium">{item.title || "بدون عنوان"}</span>
              <span className="mt-1 block text-xs">
                {ready
                  ? new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(item.updatedAt)
                  : ""}
              </span>
            </button>
          ))}
        </div>
      </aside>
      {note ? (
        <section className="flex min-h-0 min-w-0 flex-1 flex-col">
          <header className="bar-row border-b border-border px-3 py-2">
            <button type="button" className="h-11 px-2 text-sm lg:hidden" onClick={() => setOpenId(null)}>
              رجوع
            </button>
            <p className="text-xs text-muted">
              {ready
                ? new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium", timeStyle: "short" }).format(note.updatedAt)
                : ""}
            </p>
            <button type="button" className="h-11 rounded-xl border border-border px-3 text-sm" onClick={() => downloadText(`${safeName(note.title)}.txt`, `${note.title}\n\n${note.body}`, "text/plain")}>
              تصدير نص
            </button>
            <button type="button" className="h-11 rounded-md border border-border px-3 text-sm" onClick={() => setAfterSheet("pdf")}>
              تصدير PDF
            </button>
            <ConfirmDelete
              label="امسح النوت"
              onDelete={() => {
                deleteNote(note.id);
                setOpenId(null);
              }}
            />
          </header>
          <div className="note-sheet min-h-0 flex-1 overflow-y-auto px-4 py-4">
            <input
              value={note.title}
              onChange={(event) => updateNote(note.id, { title: event.target.value })}
              aria-label="عنوان النوت"
              className="ink-title w-full bg-transparent text-3xl outline-none"
            />
            <textarea
              value={note.body}
              onChange={(event) => updateNote(note.id, { body: event.target.value })}
              aria-label="نص النوت"
              placeholder="اكتب المذاكرة هنا"
              className="ink-copy mt-4 min-h-64 w-full resize-y bg-transparent text-base outline-none"
            />
            {note.images?.length ? (
              <div className="mt-4 flex flex-wrap gap-3">
                {note.images.map((image) => (
                  <div key={image.id} className="relative">
                    <img src={image.dataUrl} alt="" className="h-36 rounded-2xl object-cover" />
                    <button
                      type="button"
                      className="absolute top-1 start-1 inline-flex h-8 w-8 items-center justify-center rounded-full bg-paper text-ink"
                      aria-label="شيل الصورة"
                      onClick={() => updateNote(note.id, { images: note.images?.filter((item) => item.id !== image.id) })}
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : null}
            <label className="mt-4 inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-border px-3 text-sm">
              <ImagePlus className="size-4" aria-hidden="true" />
              أضف صورة
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(event) => {
                  void addImage(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
            </label>
            {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}
          </div>
        </section>
      ) : (
        <p className="hidden flex-1 items-center justify-center text-muted lg:flex">اختار نوت من القائمة.</p>
      )}
      <SheetGate
        open={afterSheet !== null}
        confirmLabel={afterSheet === "pdf" ? "نزّل" : "احفظ"}
        onClose={() => setAfterSheet(null)}
        onConfirm={() => {
          const kind = afterSheet;
          setAfterSheet(null);
          if (kind === "new") {
            const id = addNote("نوت جديد", "");
            if (id) setOpenId(id);
            return;
          }
          if (kind === "pdf") void exportPdf();
        }}
      />
    </div>
  );
}