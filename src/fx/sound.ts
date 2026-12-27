// Every sound is synthesised, so there are no files to load.
import { getSave } from "../game/save";

let ctx: AudioContext | null = null;
let broken = false;
let out: AudioNode;
let hiss: AudioBuffer;

function audio(): AudioContext | null {
  if (!getSave().sound || broken) return null;
  try {
    return ctx ? awake(ctx) : (ctx = build());
  } catch {
    // No audio on this device. The game plays on in silence.
    broken = true;
    return null;
  }
}

function awake(a: AudioContext) {
  if (a.state === "suspended") void a.resume();
  return a;
}

function build(): AudioContext {
  const ctx = new AudioContext();
  const squash = ctx.createDynamicsCompressor();
  const level = ctx.createGain();
  level.gain.value = 0.55;
  squash.connect(level).connect(ctx.destination);
  out = squash;
  hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = hiss.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return awake(ctx);
}

interface Shape {
  at?: number;
  for?: number;
  vol?: number;
  to?: number;
}

function envelope(a: AudioContext, { at = 0, for: length = 0.15, vol = 0.2 }: Shape) {
  const start = a.currentTime + at;
  const gain = a.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(vol, start + Math.min(0.012, length / 4));
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  gain.connect(out);
  return { start, stop: start + length, gain };
}

function tone(hz: number, shape: Shape & { type?: OscillatorType } = {}) {
  const a = audio();
  if (!a) return;
  const { start, stop, gain } = envelope(a, shape);
  const osc = a.createOscillator();
  osc.type = shape.type ?? "triangle";
  osc.frequency.setValueAtTime(hz, start);
  if (shape.to) osc.frequency.exponentialRampToValueAtTime(shape.to, stop);
  osc.connect(gain);
  osc.start(start);
  osc.stop(stop);
}

function noise(hz: number, shape: Shape & { band?: boolean } = {}) {
  const a = audio();
  if (!a) return;
  const { start, stop, gain } = envelope(a, shape);
  const source = a.createBufferSource();
  source.buffer = hiss;
  const filter = a.createBiquadFilter();
  filter.type = shape.band ? "bandpass" : "lowpass";
  filter.frequency.setValueAtTime(hz, start);
  if (shape.to) filter.frequency.exponentialRampToValueAtTime(shape.to, stop);
  source.connect(filter).connect(gain);
  source.start(start, Math.random());
  source.stop(stop);
}

// A major pentatonic scale never sounds wrong, however fast things happen.
const SCALE = [0, 2, 4, 7, 9];
const note = (step: number) => 262 * 2 ** ((SCALE[step % 5]! + 12 * Math.floor(step / 5)) / 12);

const arpeggio = (steps: number[], gap: number, shape: Shape & { type?: OscillatorType } = {}) =>
  steps.forEach((step, i) => tone(note(step), { for: 0.3, vol: 0.16, ...shape, at: (shape.at ?? 0) + i * gap }));

export const sound = {
  /** Browsers only allow audio after a tap or key press. */
  wake: () => void audio(),
  tap() {
    tone(520, { for: 0.07, vol: 0.12, type: "square", to: 780 });
  },
  key() {
    noise(1800 + Math.random() * 1400, { for: 0.035, vol: 0.13, band: true });
  },
  count(left: number) {
    tone(left ? 392 : 784, { for: left ? 0.12 : 0.3, vol: 0.16, type: "square" });
  },
  submit() {
    noise(2600, { for: 0.12, vol: 0.3, to: 300 });
    tone(170, { for: 0.3, vol: 0.3, to: 60, type: "sine" });
  },
  dig(depth: number) {
    noise(500 + Math.random() * 500 + depth * 4, { for: 0.07, vol: 0.2, band: true });
  },
  grind(line: number) {
    tone(70 + line * 9, { for: 0.2 + line * 0.06, vol: 0.13, type: "sawtooth", to: 95 + line * 16 });
  },
  /** Each line sounds higher than the last, so a deep dig builds a tune. */
  smash(line: number) {
    noise(3200, { for: 0.16, vol: 0.34, to: 240 });
    tone(note(5 + line), { for: 0.34, vol: 0.24 });
    tone(note(10 + line), { for: 0.24, vol: 0.09, at: 0.03, type: "sine" });
  },
  land(tier: number) {
    tone(120, { for: 0.4, vol: 0.45, to: 40, type: "sine" });
    noise(700, { for: 0.3, vol: 0.3, to: 90 });
    if (tier === 0) {
      tone(311, { at: 0.16, for: 0.18, vol: 0.13 });
      tone(247, { at: 0.32, for: 0.36, vol: 0.13, to: 220 });
    } else if (tier < 3) {
      arpeggio(tier === 1 ? [3, 5] : [3, 5, 7], 0.09, { at: 0.14 });
    } else if (tier < 5) {
      arpeggio(tier === 3 ? [5, 7, 8, 10] : [5, 7, 8, 10, 12, 13], 0.075, { at: 0.12, vol: 0.2 });
      arpeggio([15, 17, 18], 0.05, { at: 0.6, vol: 0.06, type: "sine" });
    } else {
      arpeggio([5, 7, 8, 10, 12, 13, 15], 0.07, { at: 0.1, vol: 0.2, type: "square", for: 0.24 });
      for (const step of [5, 8, 10, 13]) tone(note(step), { at: 0.68, for: 1.5, vol: 0.15 });
      arpeggio([20, 18, 22, 19, 23, 21, 24, 22], 0.09, { at: 0.8, vol: 0.05, type: "sine" });
      noise(6000, { at: 0.66, for: 1.1, vol: 0.12, to: 1500 });
    }
  },
  coin(step: number) {
    tone(note(10 + (step % 10)), { for: 0.09, vol: 0.09, type: "square" });
  },
  reject() {
    tone(196, { for: 0.11, vol: 0.2, type: "square" });
    tone(147, { at: 0.1, for: 0.2, vol: 0.2, type: "square", to: 131 });
    noise(500, { for: 0.12, vol: 0.2 });
  },
  hurry(left: number) {
    tone(left <= 2 ? 1046 : 880, { for: 0.08, vol: 0.13, type: "square" });
    tone(62, { for: 0.2, vol: 0.38, type: "sine", to: 45 });
    if (left <= 3) tone(1046, { at: 0.5, for: 0.06, vol: 0.1, type: "square" });
  },
  collapse() {
    noise(900, { for: 1.1, vol: 0.5, to: 60 });
    for (let i = 0; i < 6; i++) tone(110 - i * 9, { at: i * 0.11, for: 0.18, vol: 0.28, to: 40, type: "sine" });
    tone(294, { at: 0.55, for: 0.2, vol: 0.12 });
    tone(220, { at: 0.75, for: 0.5, vol: 0.12, to: 196 });
  },
  overrule() {
    tone(220, { for: 0.09, vol: 0.4, type: "square", to: 160 });
    tone(220, { at: 0.17, for: 0.09, vol: 0.4, type: "square", to: 160 });
    arpeggio([5, 8, 10], 0.07, { at: 0.32 });
  },
  finish(good: boolean) {
    arpeggio(good ? [5, 5, 5, 8, 7, 8, 10] : [5, 7, 8, 10], good ? 0.13 : 0.12, { vol: 0.18, for: 0.32 });
    if (good) for (const step of [5, 8, 12]) tone(note(step), { at: 0.95, for: 1.2, vol: 0.13 });
  },
  unlock() {
    arpeggio([10, 12, 13, 15, 17], 0.08, { vol: 0.15, type: "square", for: 0.2 });
  },
  /** The fuse. It ticks faster and higher as it burns down. */
  tick(heat: number) {
    tone(620 + heat * 170, { for: 0.04, vol: 0.09 + heat * 0.03, type: "square" });
    noise(5200, { for: 0.09, vol: 0.05 + heat * 0.03, band: true });
  },
  toss() {
    noise(700, { for: 0.22, vol: 0.22, to: 3600, band: true });
    tone(330, { for: 0.18, vol: 0.12, to: 660 });
  },
  /** Two players left. */
  showdown() {
    for (const at of [0, 0.22, 0.44]) tone(82, { at, for: 0.2, vol: 0.4, to: 55, type: "sine" });
    arpeggio([0, 2, 3, 5], 0.11, { at: 0.62, vol: 0.18, type: "square", for: 0.24 });
  },
  boom() {
    noise(2400, { for: 1.5, vol: 0.9, to: 50 });
    tone(150, { for: 0.9, vol: 0.8, to: 28, type: "sine" });
    for (let i = 0; i < 7; i++) noise(1800, { at: 0.35 + i * 0.13, for: 0.06, vol: 0.14, band: true });
  },
  saved() {
    tone(1318, { for: 0.5, vol: 0.2, type: "sine" });
    tone(1976, { at: 0.02, for: 0.7, vol: 0.12, type: "sine" });
  },
  /** Plays a finished dig back as a tune: one note per answer, higher for rarer. */
  replay(tiers: number[]) {
    tiers.forEach((tier, i) => {
      if (tier < 0) return noise(300, { at: i * 0.3, for: 0.18, vol: 0.2 });
      arpeggio(tier > 3 ? [5 + tier, 7 + tier, 10 + tier] : [5 + tier], 0.06, { at: i * 0.3, vol: 0.2, for: 0.34 });
    });
  },
  /** One firework. */
  pop(i: number) {
    noise(1400 + (i % 4) * 500, { for: 0.35, vol: 0.2, to: 300 });
    tone(note(10 + (i * 3) % 8), { at: 0.03, for: 0.35, vol: 0.09 });
  },
  join() {
    arpeggio([5, 8], 0.09, { vol: 0.15 });
  },
};

export const buzz = (pattern: number | number[]) => {
  if (getSave().sound) navigator.vibrate?.(pattern);
};
