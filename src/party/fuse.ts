import type { Question } from "../data/lists";
import { shuffle } from "../game/days";
import { judge, tierAt, type Hit } from "../game/judge";
import { TIERS } from "../theme";

/** Big tables get fewer lamps, or a game drags on. */
export const lampsFor = (players: number) => (players > 5 ? 2 : 3);
export const AIM_MS = 3500;
const READY_MS = 3200;
const BOOM_MS = 4600;
const CLEAR_MS = 2600;
/** From this tier up you choose who catches it, then it also burns faster, then you earn a hard hat. */
export const AIM_TIER = 3;
export const CUT_TIER = 4;
export const HAT_TIER = 5;
const CUT_MS = 5000;
const LEAST_MS = 3500;
/** Whoever catches it always gets this long to read and type, a little more if the phone has to change hands. */
const CATCH_MS = 2600;
const HAND_MS = 4200;
/** Each stick burns faster than the one before, down to this share of a full one. */
const QUICKEST = 0.5;

export interface Seat {
  id: string;
  name: string;
  hat: string;
  bot?: boolean;
}

export interface Player extends Seat {
  lamps: number;
  hardHat: boolean;
  gone: boolean;
  throws: number;
  blasts: number;
}

export type FuseEvent =
  | { kind: "lit" }
  | { kind: "pass"; from: string; to: string; answer: string; tier: number }
  | { kind: "aim"; from: string; answer: string; tier: number }
  | { kind: "miss"; from: string; why?: string }
  | { kind: "boom"; from: string; saved: boolean; couldHave: string[] }
  | { kind: "clear" }
  | { kind: "over"; winner: string };

export interface Throw {
  by: string;
  answer: string;
  tier: number;
}

export interface FuseView {
  phase: "ready" | "lit" | "aim" | "boom" | "clear" | "over";
  question: string;
  holder: string;
  players: Player[];
  used: Throw[];
  /** Rarest answer of the whole game. */
  best: Throw | null;
  /** Two left out of a bigger table. */
  final: boolean;
  /** 0 to 3: how angry the fuse looks. The exact time left is never sent. */
  heat: number;
  /** Goes up with every event, so a screen knows when to react. */
  beat: number;
  event: FuseEvent | null;
}

/** Hot potato with dynamite. Runs on one machine, which tells everyone else what they can see. */
export class Fuse {
  private players: Player[];
  private phase: FuseView["phase"] = "ready";
  private question!: Question;
  private holder = "";
  private used: Throw[] = [];
  private best: (Throw & { share: number }) | null = null;
  private beat = 0;
  private event: FuseEvent | null = null;
  private deadline = 0;
  private burn = 1;
  private pending: Hit | null = null;
  private heat = 0;
  private round = 0;
  private timers = new Set<ReturnType<typeof setTimeout>>();

  constructor(seats: Seat[], private questions: Question[], private changed: () => void, private rand: () => number = Math.random, private inOrder = false) {
    this.players = (inOrder ? seats : shuffle(seats, rand)).map((seat) => ({ ...seat, lamps: lampsFor(seats.length), hardHat: false, gone: false, throws: 0, blasts: 0 }));
    this.holder = this.players[inOrder ? Math.floor(rand() * seats.length) : 0]!.id;
    this.nextStick();
  }

  view(): FuseView {
    return {
      phase: this.phase, question: this.question.q, holder: this.holder, players: this.players,
      used: this.used, heat: this.heat, beat: this.beat, event: this.event,
      best: this.best && { by: this.best.by, answer: this.best.answer, tier: this.best.tier }, final: this.players.length > 2 && this.alive().length === 2,
    };
  }

  stop() {
    this.timers.forEach(clearTimeout);
    this.timers.clear();
  }

  answer(id: string, text: string) {
    if (this.phase !== "lit" || id !== this.holder) return;
    const verdict = judge(this.question, text);
    if (verdict.kind === "miss") return this.emit({ kind: "miss", from: id, why: verdict.why });
    // There is no time to ask here, so a wild guess is offered back instead of thrown.
    if (verdict.kind === "unsure" && verdict.hits.length === 1) return this.emit({ kind: "miss", from: id, why: `Did you mean ${verdict.hits[0]!.answer}?` });
    const hits = verdict.kind === "hit" ? [verdict.hit] : verdict.hits;
    const fresh = hits.find((hit) => !this.used.some((x) => x.answer === hit.answer));
    if (!fresh) return this.emit({ kind: "miss", from: id, why: `${hits[0]!.answer} is already gone` });

    const thrown = { by: id, answer: fresh.answer, tier: fresh.tier };
    this.used = [...this.used, thrown];
    const share = this.question.items.findIndex((names) => names[0] === fresh.answer) / this.question.items.length;
    if (!this.best || share > this.best.share) this.best = { ...thrown, share };
    this.edit(id, { throws: this.players.find((x) => x.id === id)!.throws + 1 });
    if (fresh.tier >= HAT_TIER) this.edit(id, { hardHat: true });
    if (this.used.length === this.question.items.length) return this.clear();
    if (fresh.tier < AIM_TIER || this.alive().length < 3) return this.pass(this.after(id), fresh);
    this.phase = "aim";
    this.pending = fresh;
    // Nobody should be blown up while choosing who catches it.
    this.light(Math.max(this.deadline - Date.now(), AIM_MS + 1500));
    this.later(() => this.phase === "aim" && this.pending === fresh && this.pass(this.after(id), fresh), AIM_MS);
    this.emit({ kind: "aim", from: id, ...fresh });
  }

  aim(id: string, target: string) {
    if (this.phase !== "aim" || id !== this.holder || !this.pending || target === id) return;
    if (this.alive().some((player) => player.id === target)) this.pass(target, this.pending);
  }

  leave(id: string) {
    if (this.phase === "over" || !this.players.some((player) => player.id === id && !player.gone)) return;
    const next = this.after(id);
    this.edit(id, { gone: true, lamps: 0 });
    if (this.settled()) return this.finish();
    if (this.holder === id) {
      this.holder = next;
      this.pending = null;
      if (this.phase === "lit" || this.phase === "aim") {
        this.phase = "lit";
        this.light(Math.max(this.deadline - Date.now(), this.inOrder ? HAND_MS : CATCH_MS));
        this.emit({ kind: "lit" });
        return this.wakeBot();
      }
    }
    this.changed();
  }

  /** One player left, or nobody left who is not a robot. */
  private settled() {
    const people = this.players.some((player) => !player.bot);
    return this.alive().length < 2 || (people && !this.alive().some((player) => !player.bot));
  }

  private alive = () => this.players.filter((player) => player.lamps > 0);

  private after(id: string): string {
    const at = this.players.findIndex((player) => player.id === id);
    const order = [...this.players.slice(at + 1), ...this.players.slice(0, at)];
    return order.find((player) => player.lamps > 0)?.id ?? id;
  }

  private edit(id: string, change: Partial<Player>) {
    this.players = this.players.map((player) => (player.id === id ? { ...player, ...change } : player));
  }

  private emit(event: FuseEvent) {
    this.event = event;
    this.beat++;
    this.changed();
  }

  private later(run: () => void, ms: number) {
    const timer = setTimeout(() => {
      this.timers.delete(timer);
      run();
    }, ms);
    this.timers.add(timer);
  }

  private nextStick() {
    this.stop();
    this.question = this.questions[this.round++ % this.questions.length]!;
    this.used = [];
    this.pending = null;
    this.heat = 0;
    this.event = null;
    this.phase = "ready";
    if (!this.alive().some((player) => player.id === this.holder)) this.holder = this.after(this.holder);
    this.changed();
    this.later(() => {
      this.phase = "lit";
      this.burn = (17000 + this.rand() * 21000) * Math.max(QUICKEST, 1 - (this.round - 1) * 0.07);
      this.light(this.burn);
      this.emit({ kind: "lit" });
      this.wakeBot();
    }, READY_MS);
  }

  /** Sets the time left. Checked against the clock, because shortening it leaves old timers behind. */
  private light(left: number) {
    this.deadline = Date.now() + left;
    const check = () => {
      if (this.phase !== "lit" && this.phase !== "aim") return;
      const now = this.deadline - Date.now();
      if (now <= 0) return this.boom();
      const heat = now > this.burn * 0.6 ? 0 : now > this.burn * 0.35 ? 1 : now > 5000 ? 2 : 3;
      if (heat > this.heat) {
        this.heat = heat;
        this.changed();
      }
    };
    // A timer may fire a hair early, so the last one keeps asking until the stick has gone off.
    const last = () => {
      check();
      const now = this.deadline - Date.now();
      if (now > 0) this.later(last, Math.ceil(now));
    };
    for (const at of [left * 0.42, left * 0.66, left - 4990]) if (at > 0) this.later(check, at);
    this.later(last, Math.max(0, Math.ceil(left)));
  }

  /** Every answer has been said, so the stick fizzles out and the next player starts a new one. */
  private clear() {
    this.stop();
    this.phase = "clear";
    this.holder = this.after(this.holder);
    this.emit({ kind: "clear" });
    this.later(() => this.nextStick(), CLEAR_MS);
  }

  private pass(to: string, hit: Hit) {
    const from = this.holder;
    const left = this.deadline - Date.now();
    // With two players there is nobody to choose between, so silver burns the fuse instead.
    const cut = hit.tier >= (this.alive().length < 3 ? AIM_TIER : CUT_TIER);
    const next = Math.max(cut ? Math.min(left, Math.max(LEAST_MS, left - CUT_MS)) : left, this.inOrder ? HAND_MS : CATCH_MS);
    if (next !== left) this.light(next);
    this.phase = "lit";
    this.pending = null;
    this.holder = to;
    this.emit({ kind: "pass", from, to, ...hit });
    this.wakeBot();
  }

  private boom() {
    this.stop();
    const from = this.holder;
    const player = this.players.find((x) => x.id === from)!;
    const saved = player.hardHat;
    this.edit(from, { blasts: player.blasts + 1, ...(saved ? { hardHat: false } : { lamps: player.lamps - 1 }) });
    this.phase = "boom";
    const left = this.question.items.filter((names, i) => tierAt(this.question, i) < TIERS.length - 1 && !this.used.some((x) => x.answer === names[0])).map((names) => names[0]!);
    const couldHave = [0.05, 0.4, 0.8].map((at) => left[Math.floor(at * left.length)]).filter((name) => name !== undefined);
    this.emit({ kind: "boom", from, saved, couldHave: [...new Set(couldHave)] });
    this.later(() => {
      if (this.settled()) return this.finish();
      // Somebody else starts, so one slow player is not hit three times running.
      this.holder = this.after(from);
      this.nextStick();
    }, BOOM_MS);
  }

  private finish() {
    this.stop();
    this.phase = "over";
    const [winner] = this.alive().sort((a, b) => b.lamps - a.lamps);
    this.emit({ kind: "over", winner: winner?.id ?? "" });
  }

  private wakeBot() {
    const id = this.holder;
    const beat = this.beat;
    if (!this.players.find((player) => player.id === id)?.bot) return;
    this.later(() => {
      if (this.phase !== "lit" || this.holder !== id || this.beat !== beat) return;
      const open = this.question.items.map((names, index) => ({ answer: names[0]!, tier: tierAt(this.question, index) }))
        .filter((hit) => !this.used.some((x) => x.answer === hit.answer));
      // Squaring leans robots towards obvious answers, the way people lean.
      const choice = open[Math.floor(this.rand() ** 2 * open.length)];
      if (!choice) return;
      this.answer(id, choice.answer);
      if (this.view().phase !== "aim") return;
      this.later(() => {
        const others = this.alive().filter((player) => player.id !== id);
        this.aim(id, others[Math.floor(this.rand() * others.length)]!.id);
      }, 1100);
    }, 1900 + this.rand() * 4200 + (this.rand() < 0.14 ? 9000 : 0));
  }
}
