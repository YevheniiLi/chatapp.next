import type { Timestamp } from "firebase/firestore";

export function formatMessageTime(timestamp: Timestamp | null): string {
  if (!timestamp) return "";
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(timestamp.toDate());
}

/** Stable per-calendar-day key, used to bucket messages by day. */
export function getDayKey(timestamp: Timestamp | null): string {
  const date = timestamp ? timestamp.toDate() : new Date();
  return date.toDateString();
}

export function formatDateSeparator(timestamp: Timestamp | null): string {
  const date = timestamp ? timestamp.toDate() : new Date();
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";

  return new Intl.DateTimeFormat(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}
