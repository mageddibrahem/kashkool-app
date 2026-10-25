import { useMemo, useState } from "react";
import { ArrowRight, Trash2, X } from "lucide-react";
import { useStudy } from "@/lib/study/store";

function formatWhen(ts: number): string {
  return new Intl.DateTimeFormat("ar-EG", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(ts);
}

export function LibraryPane({
  showClose,
  onClose,
}: {
  showClose?: boolean;
  onClose?: () => void;
}) {
  const ready = useStudy((s) => s.ready);
  const conversations = useStudy((s) => s.conversations);
  const notes = useStudy((s) => s.notes);
  const activeId = useStudy((s) => s.activeId);
  const selectChat = useStudy((s) => s.selectChat);
  const deleteChat = useStudy((s) => s.deleteChat);
  const newChat = useStudy((s) => s.newChat);
  const updateNote = useStudy((s) => s.updateNote);
  const deleteNote = useStudy((s) => s.deleteNote);

  const [tab, setTab] = useState<"chats" | "notes">("chats");
  const [query, setQuery] = useState("");
  const [openNoteId, setOpenNoteId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const needle = query.trim();
  const chats = useMemo(() => {
    return [...conversations]
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .filter((chat) => !needle || chat.title.includes(needle) || chat.messages.some((m) => m.text.includes(needle)));
  }, [conversations, needle]);

  const filteredNotes = useMemo(() => {
    return [...notes]
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .filter((note) => !needle || note.title.includes(needle) || note.body.includes(needle));
  }, [notes, needle]);

  const openNote = notes.find((note) => note.id === openNoteId) ?? null;

  return (
    <div className="flex h-full min-h-0 flex-col bg-bg">
      <div className="safe-top flex items-center gap-2 border-b border-border px-4 py-3">
        {openNote ? (
          <button
            type="button"
            className="motion-colors inline-flex h-11 items-center gap-1 rounded-xl px-2 text-sm text-fg hover:bg-bg-subtle"
            onClick={() => setOpenNoteId(null)}
          >
            <ArrowRight className="size-4" aria-hidden="true" />
            رجوع
          </button>
        ) : (
          <h2 className="text-base font-semibold">المكتبة</h2>
        )}
        <div className="flex-1" />
        {showClose ? (
          <button
            type="button"
            className="motion-colors inline-flex h-11 w-11 items-center justify-center rounded-xl text-fg hover:bg-bg-subtle"
            aria-label="اقفل المكتبة"
            onClick={onClose}
          >
            <X className="size-5" />
          </button>
        ) : null}
      </div>

      {openNote ? (
        <div className="flex min-h-0 flex-1 flex-col gap-3 p-4">
          <input
            value={openNote.title}
            onChange={(event) => updateNote(openNote.id, { title: event.target.value })}
            aria-label="عنوان النوت"
            className="w-full rounded-xl border border-border bg-bg-elevated px-3 py-3 text-base font-semibold text-fg outline-none"
          />
          <textarea
            value={openNote.body}
            onChange={(event) => updateNote(openNote.id, { body: event.target.value })}
            aria-label="نص النوت"
            className="min-h-0 w-full flex-1 resize-none rounded-2xl border border-border bg-bg-elevated p-4 text-base leading-relaxed text-fg outline-none"
          />
          <button
            type="button"
            className="motion-colors inline-flex h-11 items-center justify-center gap-2 rounded-xl text-sm text-danger hover:bg-bg-subtle"
            onClick={() => {
              deleteNote(openNote.id);
              setOpenNoteId(null);
            }}
          >
            <Trash2 className="size-4" aria-hidden="true" />
            امسح النوت
          </button>
        </div>
      ) : (
        <>
          <div className="px-4 pt-4">
            <div className="flex rounded-2xl bg-bg-subtle p-1">
              {(
                [
                  ["chats", "المحادثات"],
                  ["notes", "النوتس"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={
                    "motion-colors h-10 flex-1 rounded-xl text-sm font-medium " +
                    (tab === id ? "bg-bg-elevated text-fg" : "text-muted")
                  }
                  onClick={() => setTab(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="دوّر"
              aria-label="بحث"
              className="mt-3 h-11 w-full rounded-xl border border-border bg-bg-elevated px-3 text-sm text-fg outline-none placeholder:text-subtle"
            />
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-2 py-3">
            {tab === "chats" ? (
              chats.length === 0 ? (
                <p className="px-3 py-8 text-center text-sm text-muted">
                  {ready ? "لسه مفيش محادثات." : "بيفتح الكشكول…"}
                </p>
              ) : (
                <ul className="flex flex-col">
                  {chats.map((chat) => {
                    const active = chat.id === activeId;
                    const confirming = confirmId === chat.id;
                    return (
                      <li key={chat.id}>
                        <div
                          className={
                            "flex items-center gap-1 rounded-xl px-2 " +
                            (active ? "bg-bg-subtle" : "")
                          }
                        >
                          <button
                            type="button"
                            className="min-w-0 flex-1 px-2 py-3 text-start"
                            onClick={() => {
                              selectChat(chat.id);
                              onClose?.();
                            }}
                          >
                            <span className="block truncate text-sm font-medium">
                              {chat.title || "محادثة"}
                            </span>
                            <span className="mt-1 block text-xs text-muted tabular-nums">
                              {ready ? formatWhen(chat.updatedAt) : "دلوقتي"}
                            </span>
                          </button>
                          {confirming ? (
                            <button
                              type="button"
                              className="h-11 px-2 text-sm text-danger"
                              onClick={() => {
                                deleteChat(chat.id);
                                setConfirmId(null);
                              }}
                            >
                              مسح
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="motion-colors inline-flex h-11 w-11 items-center justify-center rounded-xl text-muted hover:text-fg"
                              aria-label="امسح المحادثة"
                              onClick={() => setConfirmId(chat.id)}
                            >
                              <Trash2 className="size-4" />
                            </button>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )
            ) : filteredNotes.length === 0 ? (
              <p className="px-3 py-8 text-center text-sm text-pretty text-muted">
                لسه مفيش نوتس. من الشات دوس «احفظ كنوت».
              </p>
            ) : (
              <ul className="flex flex-col">
                {filteredNotes.map((note) => (
                  <li key={note.id}>
                    <button
                      type="button"
                      className="w-full rounded-xl px-4 py-3 text-start hover:bg-bg-subtle"
                      onClick={() => setOpenNoteId(note.id)}
                    >
                      <span className="block truncate text-sm font-medium">{note.title || "نوت"}</span>
                      <span className="mt-1 block truncate text-xs text-muted">{note.body}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {tab === "chats" ? (
            <div className="safe-bottom border-t border-border p-3">
              <button
                type="button"
                className="motion-colors h-11 w-full rounded-xl bg-paper text-sm font-medium text-ink"
                onClick={() => {
                  newChat();
                  onClose?.();
                }}
              >
                محادثة جديدة
              </button>
            </div>
          ) : (
            <div className="safe-bottom" />
          )}
        </>
      )}
    </div>
  );
}
