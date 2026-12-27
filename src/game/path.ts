import { TIERS } from "../theme";

interface Leg {
  from: number;
  to: number;
  start: number;
  end: number;
  grind: boolean;
}

export interface Path {
  duration: number;
  /** When each tier line gives way, in order. The last tier is where the drill stops. */
  breaks: number[];
  at: (ms: number) => { depth: number; grinding: boolean };
}

/**
 * The drill falls to each tier line and grinds against it for a moment. Every line looks
 * like it could be the last, which is where the suspense comes from.
 */
export function digPath(tier: number): Path {
  const legs: Leg[] = [];
  const breaks: number[] = [];
  let time = 250;
  let depth = 0;
  for (let i = 0; i <= tier; i++) {
    const line = TIERS[i]!.points;
    const travel = 120 + (line - depth) * 18;
    legs.push({ from: depth, to: line, start: time, end: time + travel, grind: false });
    time += travel;
    const grind = 170 + 65 * i;
    legs.push({ from: line, to: line + 0.8, start: time, end: time + grind, grind: true });
    time += grind;
    depth = line + 0.8;
    if (i < tier) breaks.push(time);
  }
  return {
    duration: time,
    breaks,
    at(ms) {
      const leg = legs.find((l) => ms < l.end) ?? legs.at(-1)!;
      const t = Math.min(1, Math.max(0, (ms - leg.start) / (leg.end - leg.start)));
      return { depth: leg.from + (leg.to - leg.from) * (leg.grind ? t : t * t * (1.6 - 0.6 * t)), grinding: leg.grind && ms < leg.end };
    },
  };
}
