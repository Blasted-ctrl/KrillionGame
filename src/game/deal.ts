import type { Question } from "../data/lists";
import schedule from "../data/schedule.json";
import { ERAS } from "../theme";
import { shuffle, today } from "./days";
import type { Challenge } from "./links";
import { getSave } from "./save";
import { labelOf, loadPack, pickQuestions, spread, type Picks } from "./themes";

export const ROUNDS = 7;

/** A question by pack and prompt, so a day or a shared link still works after lists are edited. */
export type Ref = [pack: string, prompt: string];

export type Kind = "daily" | "archive" | "free" | "past" | "pack" | "race";

export interface Rival {
  name: string;
  /** By prompt, so nothing shifts when a question leaves the bank. */
  tiers: Record<string, number>;
  from: Challenge;
}

export interface Dig {
  kind: Kind;
  title: string;
  day: number;
  questions: Question[];
  rival?: Rival;
  /** What a free dig was dealt from, for "Dig again". */
  picks?: Picks;
  /** Every question in somebody's own pack, for the same reason. */
  pool?: Question[];
}

const days = schedule as Ref[][];

/** Leaves out any prompt that no longer exists. */
export const find = async (refs: Ref[]) =>
  (await Promise.all(refs.map(async ([pack, prompt]) => (await loadPack(pack)).find((x) => x.q === prompt)))).filter((question) => question !== undefined);

/** Yesterday's dig can still be finished as itself, if it was started in time. */
export function lateDig(now = today()) {
  const { open, lastDay } = getSave();
  return lastDay < now - 1 && open[now - 1]?.daily ? now - 1 : 0;
}

/** A friend's dig, on the day itself or as a one-off. */
export async function raceDig(from: Challenge, live: boolean): Promise<Dig> {
  const { name, day, refs, tiers } = from;
  const rival = { name, from, tiers: Object.fromEntries(refs.map(([, q], i) => [q, tiers[i]!])) };
  if (live) return { ...(await dailyDig(day)), rival };
  return { kind: "race", title: `${name}'s dig`, day: 0, questions: await find(refs), rival };
}

export const refsFor = (day: number) => days[(day - 1) % days.length]!;

export const dailyDig = async (day = today()): Promise<Dig> => ({
  kind: day === today() || day === lateDig() ? "daily" : "archive", title: `Dig ${day}`, day, questions: await find(refsFor(day)),
});

export const freeDig = async (picks: Picks): Promise<Dig> => ({
  kind: "free", title: labelOf(picks), day: 0, questions: await pickQuestions(picks, ROUNDS, getSave().seen), picks,
});

export const customDig = (title: string, questions: Question[]): Dig => ({
  kind: "pack", title, day: 0, questions: spread([questions], ROUNDS, Math.random, getSave().seen), pool: questions,
});

/** Seven stops out of ten, always starting nearly now and ending with the dinosaurs. */
export async function pastDig(): Promise<Dig> {
  const pack = await loadPack("way-back");
  const middle = shuffle(ERAS.slice(1, -1), Math.random).slice(0, ROUNDS - 2);
  const stops = ERAS.filter((era, i) => i === 0 || i === ERAS.length - 1 || middle.includes(era));
  const questions = stops.flatMap((era) => spread([pack.filter((x) => x.tag === era.tag)], 1, Math.random, getSave().seen));
  return { kind: "past", title: "Way Back", day: 0, questions };
}

const LAUNCH_DAYS = 21;

/** Way Back opens for the launch, then for the last seven days of every month. */
export function pastOpensIn(day = today(), date = new Date()): number {
  if (day <= LAUNCH_DAYS) return 0;
  const length = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  return Math.max(0, length - 6 - date.getDate());
}
