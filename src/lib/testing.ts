export const LETTERS = ["А", "В", "С", "D", "E", "F"];

/** Allowance for a slow connection when answers are sent at the deadline. */
const GRACE_MS = 60_000;

export const isLate = (elapsedMs: number, durationMinutes: number) =>
  elapsedMs > durationMinutes * 60_000 + GRACE_MS;

export function formatDuration(ms: number) {
  const total = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export const formatDateTime = (ms: number) =>
  new Date(ms).toLocaleString("ru-RU", {
    timeZone: "Asia/Almaty",
    dateStyle: "short",
    timeStyle: "short",
  });
