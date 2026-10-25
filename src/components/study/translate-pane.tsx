import { useEffect, useState } from "react";
import { translateText } from "@/lib/study/ask";
import { SheetGate } from "@/components/study/paper-samples";
import { useStudy } from "@/lib/study/store";

const LANGS = [
  { id: "ar", label: "عربي" },
  { id: "en", label: "English" },
  { id: "fr", label: "Français" },
] as const;

type Lang = (typeof LANGS)[number]["id"];

export function TranslatePane({ seed }: { seed: string }) {
  const addNote = useStudy((s) => s.addNote);
  const [source, setSource] = useState(seed);
  const [from, setFrom] = useState<Lang>("en");
  const [to, setTo] = useState<Lang>("ar");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [gate, setGate] = useState(false);

  useEffect(() => {
    if (!seed) return;
    setSource(seed);
    setResult("");
  }, [seed]);

  async function run() {
    setBusy(true);
    setError("");
    setSaved(false);
    try {
      const response = await translateText({ data: { text: source, from, to } });
      if (!response.ok) {
        setError(response.error);
        return;
      }
      setResult(response.text);
    } catch (err) {
      setError(err instanceof Error ? err.message : "حصلت مشكلة في الترجمة.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <header className="safe-top border-b border-border px-4 py-4">
        <p className="text-sm text-muted">ترجمة</p>
        <h1 className="text-2xl font-semibold">ترجم الكلام</h1>
        <p className="mt-1 text-sm text-muted">الصق فقرة من المحاضرة أو السؤال، واختار الاتجاه.</p>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 md:px-8">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <LangPick label="من" value={from} onChange={setFrom} />
            <LangPick label="إلى" value={to} onChange={setTo} />
          </div>
          <textarea
            value={source}
            onChange={(event) => setSource(event.target.value)}
            placeholder="اكتب أو الصق الكلام هنا"
            aria-label="النص"
            className="min-h-40 w-full resize-y rounded-3xl border border-border bg-bg-elevated p-4 text-base outline-none"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="h-11 rounded-xl bg-paper px-4 text-sm font-medium text-ink disabled:opacity-40"
              disabled={busy || !source.trim() || from === to}
              onClick={() => void run()}
            >
              {busy ? "بيترجم…" : "ترجم"}
            </button>
            <button
              type="button"
              className="h-11 rounded-xl border border-border px-4 text-sm disabled:opacity-40"
              disabled={!source && !result}
              onClick={() => {
                setFrom(to);
                setTo(from);
                if (result) {
                  setSource(result);
                  setResult("");
                }
              }}
            >
              اعكس الاتجاه
            </button>
          </div>
          {from === to ? <p className="text-sm text-muted">اختار لغتين مختلفين.</p> : null}
          {error ? <p className="text-sm text-danger">{error}</p> : null}
          {result ? (
            <div className="read-plain rounded-sm border border-border p-4">
              <p className="whitespace-pre-wrap text-pretty">{result}</p>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  className="h-11 rounded-xl border border-border px-4 text-sm"
                  onClick={() => void navigator.clipboard.writeText(result)}
                >
                  انسخ
                </button>
                <button
                  type="button"
                  className="h-11 rounded-xl border border-border px-4 text-sm"
                  onClick={() => setGate(true)}
                >
                  {saved ? "اتحفظت في النوتس" : "احفظ كنوت"}
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
      <SheetGate
        open={gate}
        confirmLabel="احفظ"
        onClose={() => setGate(false)}
        onConfirm={() => {
          setGate(false);
          addNote("ترجمة", `${source.trim()}\n\n${result}`);
          setSaved(true);
        }}
      />
    </div>
  );
}

function LangPick({
  label,
  value,
  onChange,
}: {
  label: string;
  value: Lang;
  onChange: (value: Lang) => void;
}) {
  return (
    <div>
      <p className="mb-2 text-xs text-muted">{label}</p>
      <div className="flex rounded-2xl bg-bg-subtle p-1">
        {LANGS.map((lang) => (
          <button
            key={lang.id}
            type="button"
            className={
              "h-10 flex-1 rounded-xl text-sm " + (value === lang.id ? "bg-paper font-medium text-ink" : "text-muted")
            }
            onClick={() => onChange(lang.id)}
          >
            {lang.label}
          </button>
        ))}
      </div>
    </div>
  );
}