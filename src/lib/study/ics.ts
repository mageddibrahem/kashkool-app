import type { StudyTask, WeekDay } from "@/lib/study/types";

const BYDAY = ["SA", "SU", "MO", "TU", "WE", "TH", "FR"];

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function nextDate(day: WeekDay): Date {
  const js = day === 0 ? 6 : day - 1;
  const now = new Date();
  const delta = (js - now.getDay() + 7) % 7;
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + delta);
  return date;
}

function stamp(date: Date, hour: number, minute = 0): string {
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(hour)}${pad(minute)}00`;
}

function endStamp(date: Date, startHour: number, duration: number): string {
  const total = Math.round((startHour + Math.max(0.5, duration)) * 60);
  const extraDays = Math.floor(total / (24 * 60));
  const minutes = total % (24 * 60);
  const next = new Date(date);
  next.setDate(next.getDate() + extraDays);
  return stamp(next, Math.floor(minutes / 60), minutes % 60);
}

function escapeIcs(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

export function tasksToIcs(tasks: StudyTask[]): string {
  const events = tasks.map((task) => {
    const date = nextDate(task.day);
    const summary = escapeIcs(task.title);
    const detail = task.detail ? escapeIcs(task.detail) : "";
    return [
      "BEGIN:VEVENT",
      `UID:${task.id}@kashkool`,
      `DTSTART:${stamp(date, task.hour)}`,
      `DTEND:${endStamp(date, task.hour, task.duration ?? 1)}`,
      `RRULE:FREQ=WEEKLY;BYDAY=${BYDAY[task.day]}`,
      `SUMMARY:${summary}`,
      detail ? `DESCRIPTION:${detail}` : "",
      "END:VEVENT",
    ]
      .filter(Boolean)
      .join("\r\n");
  });
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Kashkool//AR", "CALSCALE:GREGORIAN", ...events, "END:VCALENDAR", ""].join(
    "\r\n",
  );
}

export function downloadText(filename: string, text: string, mime: string) {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}