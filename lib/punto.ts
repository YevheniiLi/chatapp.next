export type Quote = { name: string; text: string };
export type Post = Quote & { id: string; uid: string; time: number; reply?: Quote };

export function readLocal<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback; }
  catch { return fallback; }
}

export function saveLocal(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage may be unavailable in private browsing. */ }
}

export const samples: Post[] = [
  ["Mia Torres", "Morning! I’ve got two directions for the new app icon. Same little dot, very different energy."],
  ["Leo Park", "My vote is cobalt. It still reads clearly when the icon is tiny."],
  ["Mia Torres", "Cobalt it is. I’ll try it on the home screen before we ship."],
].map(([name, text], i) => ({ id: String(i), name, uid: name, text, time: new Date(2026, 10, 30, 9, 41 + i).getTime() }));
