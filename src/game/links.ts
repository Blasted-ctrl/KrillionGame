import { finished, playable } from "./custom";
import type { Ref } from "./deal";
import type { CustomPack } from "./save";

export interface Challenge {
  name: string;
  day: number;
  refs: Ref[];
  tiers: number[];
}

type Link = { challenge: Challenge } | { pack: Omit<CustomPack, "id"> } | { room: string };

const LIMIT = 600_000;

const base = () => location.origin + location.pathname;

/** Squeezed first, because some chat apps cut long links short. */
async function pack(value: unknown): Promise<string> {
  const stream = new Blob([JSON.stringify(value)]).stream().pipeThrough(new CompressionStream("deflate-raw"));
  let binary = "";
  for (const byte of new Uint8Array(await new Response(stream).arrayBuffer())) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function unpack(text: string): Promise<unknown> {
  const bytes = Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
  const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader();
  const decoder = new TextDecoder();
  let json = "";
  for (let part = await reader.read(); !part.done; part = await reader.read()) {
    json += decoder.decode(part.value, { stream: true });
    // A tiny link can unpack into something enormous.
    if (json.length > LIMIT) throw new Error("Too big");
  }
  return JSON.parse(json);
}

export const challengeLink = async (challenge: Challenge) => `${base()}#dig=${await pack(challenge)}`;
export const packLink = async ({ name, questions }: CustomPack) => `${base()}#pack=${await pack({ name, questions: finished(questions) })}`;
export const roomLink = (code: string) => `${base()}#fuse=${code}`;

export const isLink = (hash: string) => /^#(dig|pack|fuse)=/.test(hash);

const isText = (value: unknown, max: number): value is string => typeof value === "string" && value.length <= max;

/** Reads a link somebody was sent. Anyone can edit one, so nothing in it is trusted. */
export async function readLink(hash: string): Promise<Link | null> {
  // Chat apps like to swallow a full stop or bracket into the end of a link.
  const [, kind, body] = hash.match(/^#(dig|pack|fuse)=([\w-]+)[^\w-]*$/) ?? [];
  if (!kind || !body) return null;
  if (kind === "fuse") return /^[A-Za-z]{4}$/.test(body) ? { room: body.toUpperCase() } : null;
  try {
    const data = await unpack(body) as Record<string, unknown>;
    if (!isText(data.name, 40)) return null;
    if (kind === "dig") {
      const { refs, tiers, day } = data as unknown as Challenge;
      const good = Array.isArray(refs) && Array.isArray(tiers) && refs.length === tiers.length && refs.length > 0 && refs.length <= 7
        && refs.every((ref) => Array.isArray(ref) && isText(ref[0], 40) && isText(ref[1], 200))
        && tiers.every((tier) => Number.isInteger(tier) && tier >= -1 && tier <= 5);
      const name = data.name.trim().slice(0, 14) || "A friend";
      return good ? { challenge: { name, day: Number.isInteger(day) && day > 0 ? day : 0, refs, tiers } } : null;
    }
    const { questions } = data as unknown as CustomPack;
    const good = Array.isArray(questions) && questions.length <= 60
      && questions.every((x) => isText(x?.q, 120) && isText(x?.answers, 6000)) && playable({ questions }).length > 0;
    return good ? { pack: { name: data.name.trim() || "A friend's pack", questions: questions.map(({ q, answers }) => ({ q, answers })) } } : null;
  } catch {
    return null;
  }
}
