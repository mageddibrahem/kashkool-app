import type { Conversation, StudyImage, StudyMessage } from "@/lib/study/types";

const LETTERS = ["أ", "ب", "ج", "د"];

function blockFor(message: StudyMessage): string {
  const who = message.role === "user" ? "أنت" : "كشكول";
  const lines = [`${who}:`, message.text.trim() || (message.images?.length ? "(صورة)" : "")];
  if (message.quiz?.length) {
    lines.push("");
    message.quiz.forEach((q, index) => {
      lines.push(`سؤال ${index + 1}: ${q.prompt}`);
      q.choices.forEach((choice, i) => {
        lines.push(`${LETTERS[i] ?? String(i + 1)}) ${choice}`);
      });
      const pick = message.picks?.[q.id];
      if (pick !== undefined) {
        lines.push(`إجابتك: ${q.choices[pick] ?? ""}`);
      }
      lines.push(`الإجابة: ${q.choices[q.answer] ?? ""}`);
      if (q.why) lines.push(`ليه: ${q.why}`);
      lines.push("");
    });
  }
  if (message.extracted) {
    lines.push("", "النص المستخرج:", message.extracted);
  }
  return lines.join("\n").trim();
}

function collectImages(messages: StudyMessage[]): StudyImage[] {
  return messages.flatMap((message) => message.images ?? []).slice(0, 4);
}

export function conversationToNote(conv: Conversation): { title: string; body: string; images: StudyImage[] } {
  const body = conv.messages.map(blockFor).filter(Boolean).join("\n\n");
  return { title: conv.title || "نوت مذاكرة", body, images: collectImages(conv.messages) };
}

export function messageToNote(
  conv: Conversation,
  messageId: string,
): { title: string; body: string; images: StudyImage[] } | null {
  const index = conv.messages.findIndex((m) => m.id === messageId);
  if (index < 0) return null;
  const message = conv.messages[index];
  const previous = [...conv.messages.slice(0, index)].reverse().find((m) => m.role === "user");
  const parts = [previous ? blockFor(previous) : "", blockFor(message)].filter(Boolean);
  const titleSource = previous?.text.trim() || message.text.trim() || conv.title;
  const title = titleSource.replace(/\s+/g, " ").slice(0, 48) || "نوت";
  const images = collectImages([previous, message].filter((item): item is StudyMessage => !!item));
  return { title, body: parts.join("\n\n"), images };
}
