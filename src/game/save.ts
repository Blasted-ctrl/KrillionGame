import { useSyncExternalStore } from "react";
import { HATS, LAMPS, TIERS } from "../theme";
import { today } from "./days";
import type { Dig } from "./deal";
import type { Challenge } from "./links";
import type { Picks } from "./themes";

export interface Round {
  q: string;
  answer: string;
  /** Index into TIERS, or -1 for a miss. */
  tier: number;
  overruled?: boolean;
}

export interface CustomPack {
  id: string;
  name: string;
  questions: { q: string; answers: string }[];
}

export type Timer = 20 | 60 | 0;

export interface Save {
  digs: Record<number, Round[]>;
  /** Days left half way, so a refresh is neither a second chance nor a lost dig. */
  open: Record<number, { rounds: Round[]; askedAt: number; timer: Timer; daily: boolean }>;
  /** Friends' digs, newest first, kept until you have raced them. */
  challenges: Challenge[];
  /** A pack that is still being written. */
  draft: CustomPack | null;
  lastDay: number;
  streak: number;
  bestStreak: number;
  /** Missed days forgiven so far this month. */
  mercy: { month: string; used: number };
  best: number;
  motherlodes: number;
  wins: number;
  trips: number;
  xp: number;
  played: { day: number; runs: number };
  met: string[];
  hat: string;
  hatsSeen: string[];
  lamp: number;
  sound: boolean;
  calm: boolean;
  timer: Timer;
  name: string;
  picks: Picks;
  packs: CustomPack[];
  /** Prompts met lately, oldest first, so other questions come up before these do. */
  seen: string[];
  overruledOn: number;
  /** Answers the game refused that the player thinks should count. */
  appeals: { q: string; text: string }[];
}

const KEY = "paydirt";
const EMPTY: Save = {
  digs: {}, open: {}, challenges: [], draft: null, lastDay: 0, streak: 0, bestStreak: 0, mercy: { month: "", used: 0 }, best: 0, motherlodes: 0,
  wins: 0, trips: 0, xp: 0, played: { day: 0, runs: 0 }, met: [], hat: "lamp", hatsSeen: ["lamp"], lamp: 0, sound: true,
  calm: false, timer: 20, name: "", picks: {}, packs: [], seen: [], overruledOn: 0, appeals: [],
};

function read(): Save {
  try {
    const kept = Object.entries(JSON.parse(localStorage.getItem(KEY) ?? "{}")).filter(([key, value]) => {
      const model = EMPTY[key as keyof Save];
      // Anything of the wrong shape is left out, so one bad value cannot take the rest down.
      return model === null || (value !== null && typeof value === typeof model && Array.isArray(value) === Array.isArray(model));
    });
    return { ...EMPTY, ...Object.fromEntries(kept) };
  } catch {
    return EMPTY;
  }
}

let state = read();
/** Private browsing or a full disk: the game still works, it just forgets. */
let failing = false;
const listeners = new Set<() => void>();

export const getSave = () => state;

export function update(change: Partial<Save>) {
  state = { ...state, ...change };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    if (!failing) globalThis.dispatchEvent?.(new Event("unsaved"));
    failing = true;
  }
  listeners.forEach((listener) => listener());
}

// Another tab saved something. Take it, or the next write here would wipe it out.
if (typeof addEventListener !== "undefined") {
  addEventListener("storage", (event) => {
    if (event.key !== KEY) return;
    state = read();
    listeners.forEach((listener) => listener());
  });
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
export const useSave = () => useSyncExternalStore(subscribe, getSave);

export const pointsOf = (round: Round) => TIERS[round.tier]?.points ?? 0;
export const scoreOf = (rounds: Round[]) => rounds.reduce((sum, round) => sum + pointsOf(round), 0);

const FREE_MISSES = 2;
const month = () => `${new Date().getFullYear()}-${new Date().getMonth()}`;
const mercyLeft = (save: Save) => FREE_MISSES - (save.mercy.month === month() ? save.mercy.used : 0);

/** Two missed days a month are forgiven without asking. */
const survives = (save: Save, day: number) => save.lastDay > 0 && day - save.lastDay - 1 <= mercyLeft(save);

export const liveStreak = (save: Save, day = today()) => (survives(save, day) ? save.streak : 0);

export const unlockedHats = (save: Save) => HATS.filter((hat) => hat.unlocked(save));

/** Going up from level L costs 80 + 20L, so reaching level L takes 10L² + 70L - 80 in all. */
export const levelOf = (xp: number) => Math.floor((Math.sqrt(4900 + 40 * (xp + 80)) - 70) / 20);
export const xpFor = (level: number) => 10 * level * level + 70 * level - 80;
export const lampFor = (save: Save) => LAMPS[levelOf(save.xp) >= (LAMPS[save.lamp]?.level ?? Infinity) ? save.lamp : 0]!;

/** Only the first five extra runs a day pay in full, so nobody has to grind. */
export function earn(amount: number, daily = false) {
  const runs = state.played.day === today() ? state.played.runs : 0;
  update({ xp: state.xp + (daily || runs < 5 ? amount : 5), played: { day: today(), runs: runs + (daily ? 0 : 1) } });
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
export const addChallenge = (x: Challenge) =>
  update({ challenges: [x, ...state.challenges.filter((y) => !same([x.name, x.day, x.refs], [y.name, y.day, y.refs]))].slice(0, 8) });
export const dropChallenge = (x: Challenge) => update({ challenges: state.challenges.filter((y) => !same(x, y)) });

export const newId = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

export const markSeen = (q: string) => q.length < 200 && update({ seen: [...state.seen.filter((x) => x !== q), q].slice(-1500) });

/** Critters and motherlodes count in every mode. */
export function recordRound(round: Round) {
  markSeen(round.q);
  const tier = TIERS[round.tier];
  if (!tier || round.overruled) return;
  update({
    met: state.met.includes(tier.critter) ? state.met : [...state.met, tier.critter],
    motherlodes: state.motherlodes + (round.tier === TIERS.length - 1 ? 1 : 0),
  });
}

export function recordDig(dig: Dig, rounds: Round[]) {
  const score = scoreOf(rounds);
  if (dig.questions.every((x) => x.pack === "way-back")) update({ trips: state.trips + 1 });
  // Your own packs do not count, or anyone could write themselves a record.
  if (dig.kind !== "pack") update({ best: Math.max(state.best, score) });
  if (dig.rival) dropChallenge(dig.rival.from);
  if (dig.day && !state.digs[dig.day]) {
    const { [dig.day]: _, ...open } = state.open;
    update({ digs: { ...state.digs, [dig.day]: rounds }, open });
  }
  if (dig.kind !== "daily") return earn(20 + Math.round(score / 10));
  if (state.lastDay >= dig.day) return;
  const kept = survives(state, dig.day);
  const missed = kept ? dig.day - state.lastDay - 1 : 0;
  const streak = kept ? state.streak + 1 : 1;
  update({
    streak, lastDay: dig.day,
    mercy: { month: month(), used: FREE_MISSES - mercyLeft(state) + missed },
    bestStreak: Math.max(state.bestStreak, streak),
  });
  earn(100 + Math.round(score / 5), true);
}
