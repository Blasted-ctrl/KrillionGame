const midnight = (date: Date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());

export const today = () => Math.max(1, Math.round((midnight(new Date()) - Date.UTC(2026, 11, 25)) / 864e5));

export const dateOf = (day: number) =>
  new Date(2026, 11, 25 + day).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });

export function random(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: T[], rand: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}
