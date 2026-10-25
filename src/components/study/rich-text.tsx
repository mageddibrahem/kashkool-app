function inline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={index} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={index}>{part}</span>;
  });
}

export function RichText({ text, ruled = false }: { text: string; ruled?: boolean }) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  return (
    <div className={ruled ? "explain-copy" : "space-y-2 text-pretty"}>
      {lines.map((line, index) => {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("```")) return ruled ? <p key={index}>&nbsp;</p> : <div key={index} className="h-1" />;
        if (trimmed.startsWith("## ")) {
          return (
            <h3 key={index} className={ruled ? "ink-sub" : "pt-1 text-base font-semibold text-balance"}>
              {inline(trimmed.slice(3))}
            </h3>
          );
        }
        if (trimmed.startsWith("# ")) {
          return (
            <h2 key={index} className={ruled ? "ink-title" : "pt-1 text-lg font-semibold text-balance"}>
              {inline(trimmed.slice(2))}
            </h2>
          );
        }
        if (/^[-•]\s+/.test(trimmed)) {
          return (
            <p key={index} className="ps-1">
              <span>— </span>
              {inline(trimmed.replace(/^[-•]\s+/, ""))}
            </p>
          );
        }
        return <p key={index}>{inline(trimmed)}</p>;
      })}
    </div>
  );
}
