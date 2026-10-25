import { useState } from "react";
import { Shapes } from "lucide-react";
import { ConfirmDelete } from "@/components/study/confirm-delete";
import { useStudy } from "@/lib/study/store";

const KIND = {
  table: "جدول",
  chart: "رسم بياني",
  diagram: "رسم توضيحي",
  timeline: "محاور زمنية",
  tree: "تفرع شجري",
  illustration: "رسم توضيحي",
};

export function CourseDrawings({ courseId }: { courseId: string }) {
  const drawings = useStudy((s) => s.drawings);
  const deleteDrawing = useStudy((s) => s.deleteDrawing);
  const [openId, setOpenId] = useState<string | null>(null);
  const mine = drawings.filter((item) => item.courseId === courseId).slice(0, 4);
  const open = drawings.find((item) => item.id === openId) ?? null;
  if (!mine.length) return null;
  return (
    <section className="mt-8">
      <h2 className="text-lg font-semibold">رسومات</h2>
      <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {mine.map((item) => (
          <button key={item.id} type="button" className="rounded-md border border-border bg-[var(--color-sheet)] p-4 text-start" onClick={() => setOpenId(item.id)}>
            <span className="text-xs text-muted">{KIND[item.kind]}</span>
            <span className="mt-1 block font-medium">{item.title}</span>
          </button>
        ))}
      </div>
      {open ? <DrawingView svg={open.svg} title={open.title} onClose={() => setOpenId(null)} onDelete={() => { deleteDrawing(open.id); setOpenId(null); }} /> : null}
    </section>
  );
}

function DrawingView({ svg, title, onClose, onDelete }: { svg: string; title: string; onClose: () => void; onDelete: () => void }) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-fg/40 p-4" onClick={onClose}>
      <div className="max-h-[85vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-border bg-bg-elevated p-5" onClick={(event) => event.stopPropagation()}>
        <div className="bar-row mb-3">
          <h3 className="ink-sub min-w-0 flex-1 text-lg">{title}</h3>
          <div className="flex flex-wrap gap-2">
            <ConfirmDelete label="امسح الرسمة" onDelete={onDelete} />
            <button type="button" className="h-11 rounded-xl px-3 text-sm" onClick={onClose}>اقفل</button>
          </div>
        </div>
        <div className="drawing-slot" dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
    </div>
  );
}

export function DrawingsPane() {
  const drawings = useStudy((s) => s.drawings);
  const courses = useStudy((s) => s.courses);
  const deleteDrawing = useStudy((s) => s.deleteDrawing);
  const [openId, setOpenId] = useState<string | null>(null);
  const open = drawings.find((item) => item.id === openId) ?? null;
  const groups = [
    ...courses.map((course) => ({ id: course.id, name: course.name, items: drawings.filter((item) => item.courseId === course.id) })),
    { id: "none", name: "من غير كورس", items: drawings.filter((item) => !item.courseId) },
  ].filter((group) => group.items.length);

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <header className="safe-top border-b border-border px-6 py-4">
        <p className="flex items-center gap-2 text-sm text-muted">
          <Shapes className="size-4" aria-hidden="true" />
          رسومات
        </p>
        <h1 className="text-2xl font-semibold">الجداول والرسوم</h1>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
        {groups.length === 0 ? <p className="text-sm text-muted">لسه مفيش رسومات. من الشات دوس «رسمة» على الدرس.</p> : null}
        <div className="flex flex-col gap-8">
          {groups.map((group) => (
            <section key={group.id}>
              <h2 className="text-lg font-medium">{group.name}</h2>
              <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {group.items.map((item) => (
                  <div key={item.id} className="rounded-md border border-border bg-[var(--color-sheet)] p-4">
                    <button type="button" className="w-full text-start" onClick={() => setOpenId(item.id)}>
                      <span className="text-xs text-muted">{KIND[item.kind]}</span>
                      <span className="mt-1 block text-lg font-medium">{item.title}</span>
                    </button>
                    <div className="drawing-slot" dangerouslySetInnerHTML={{ __html: item.svg }} />
                    <div className="relative z-10 mt-3">
                      <ConfirmDelete label="امسح" onDelete={() => deleteDrawing(item.id)} />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
      {open ? <DrawingView svg={open.svg} title={open.title} onClose={() => setOpenId(null)} onDelete={() => { deleteDrawing(open.id); setOpenId(null); }} /> : null}
    </div>
  );
}
