import { useState } from "react";
import { Trash2 } from "lucide-react";

export function ConfirmDelete({
  label,
  onDelete,
}: {
  label: string;
  onDelete: () => void;
}) {
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <button type="button" className="inline-flex h-11 w-11 items-center justify-center text-muted" aria-label={label} onClick={() => setOpen(true)}>
        <Trash2 className="size-4" />
      </button>
    );
  }
  return (
    <span className="flex items-center gap-1 text-sm">
      <span className="text-muted">تمسح؟</span>
      <button type="button" className="h-11 px-2 font-medium text-danger" onClick={onDelete}>
        أيوه
      </button>
      <button type="button" className="h-11 px-2 text-muted" onClick={() => setOpen(false)}>
        لأ
      </button>
    </span>
  );
}