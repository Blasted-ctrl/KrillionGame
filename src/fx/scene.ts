import { random } from "../game/days";
import type { Path } from "../game/path";
import { TIERS } from "../theme";
import { findsFor } from "./finds";
import { Life } from "./life";
import { buzz, sound } from "./sound";
import { drawBall, drawRows, drawTuck, type Mood } from "./sprites";

/** Screen pixels per art pixel, and per metre of depth. */
const ART = 3;
/** Whole steps keep the pixels square: 4 or 5 screen pixels per drawn one on big monitors, 3 everywhere else. */
export const zoom = () => (innerWidth >= 2400 && innerHeight >= 1200 ? 5 / ART : innerWidth >= 1800 && innerHeight >= 900 ? 4 / ART : 1);
const METRE = 18;
const CHUNK = 128;
const SPECK = 6;

type RGB = [number, number, number];

interface Layer {
  from: number;
  base: RGB;
  patch: RGB;
  speck: RGB;
  look: string;
}

// Each layer runs from its depth, in metres, down to the next.
const MINE: Layer[] = [
  { from: 0, base: [104, 63, 42], patch: [88, 52, 36], speck: [140, 92, 58], look: "soil" },
  { from: 45, base: [138, 70, 46], patch: [120, 58, 42], speck: [178, 100, 62], look: "clay" },
  { from: 140, base: [84, 72, 84], patch: [70, 60, 74], speck: [116, 102, 112], look: "stone" },
  { from: 270, base: [62, 54, 70], patch: [50, 44, 60], speck: [186, 120, 62], look: "mine" },
  { from: 410, base: [30, 54, 76], patch: [24, 44, 66], speck: [70, 196, 186], look: "crystal" },
  { from: 560, base: [58, 22, 30], patch: [44, 16, 26], speck: [240, 104, 48], look: "lava" },
];

// Way Back swaps the rock for whatever people, or beasts, left behind. In the order of ERAS.
const PAST: Omit<Layer, "from">[] = [
  { base: [58, 74, 96], patch: [48, 62, 84], speck: [150, 210, 230], look: "discs" },
  { base: [38, 92, 96], patch: [32, 78, 84], speck: [255, 122, 168], look: "tapes" },
  { base: [44, 36, 66], patch: [34, 28, 54], speck: [90, 240, 220], look: "arcade" },
  { base: [150, 82, 40], patch: [130, 68, 36], speck: [255, 196, 84], look: "lava lamps" },
  { base: [66, 56, 52], patch: [54, 46, 44], speck: [206, 150, 84], look: "gears" },
  { base: [92, 94, 100], patch: [78, 80, 88], speck: [140, 144, 150], look: "bricks" },
  { base: [168, 128, 104], patch: [150, 112, 92], speck: [236, 222, 204], look: "columns" },
  { base: [186, 142, 78], patch: [168, 126, 68], speck: [58, 128, 160], look: "tombs" },
  { base: [96, 146, 176], patch: [80, 128, 160], speck: [230, 246, 252], look: "ice" },
  { base: [70, 84, 50], patch: [58, 70, 42], speck: [226, 208, 170], look: "bones" },
];
const css = ([r, g, b]: RGB, a = 1) => `rgba(${r},${g},${b},${a})`;

const hash = (x: number, y: number) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

interface Bit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  age: number;
  size: number;
  color: string;
  float?: boolean;
}

type Dot = (color: string, x: number, y: number, w?: number, h?: number) => void;

function drawRelic(dot: Dot, look: string, x: number, y: number, kind: number, speck: string) {
  const ring = (color: string, radius: number, size = 1, cx = x, cy = y) => {
    for (let a = 0; a < radius * 7; a++) dot(color, cx + Math.cos(a / radius) * radius, cy + Math.sin(a / radius) * radius, size, size);
  };
  if (look === "discs") {
    if (kind < 0.55) {
      for (let r = 9; r > 2; r--) ring(r % 3 ? "#c4d4e4" : "#8fb8e8", r);
    } else {
      dot("#2a3040", x, y, 11, 20);
      dot("#9fd8c0", x + 2, y + 2, 7, 6);
      for (let i = 0; i < 9; i++) dot("#c4d4e4", x + 2 + (i % 3) * 3, y + 10 + Math.floor(i / 3) * 3);
    }
  } else if (look === "tapes") {
    dot("#1c1c28", x, y, 26, 16);
    dot(kind < 0.5 ? speck : "#ffd23e", x + 3, y + 2, 20, 6);
    for (const reel of [7, 17]) ring("#fff6e0", 2, 1, x + reel, y + 11);
  } else if (look === "arcade") {
    const alien = ["..x.....x..", "...x...x...", "..xxxxxxx..", ".xx.xxx.xx.", "xxxxxxxxxxx", "x.xxxxxxx.x", "x.x.....x.x", "...xx.xx..."];
    const color = kind < 0.4 ? speck : kind < 0.7 ? "#ff7aa8" : "#ffd23e";
    alien.forEach((row, dy) => [...row].forEach((pixel, dx) => pixel === "x" && dot(color, x + dx * 2, y + dy * 2, 2, 2)));
  } else if (look === "lava lamps") {
    for (let r = 0; r < 22; r++) dot("#7a2f58", x - 3 - Math.min(r, 21 - r) * 0.25, y + r, 7 + Math.min(r, 21 - r) * 0.5);
    ring("#ff8a3a", 2, 2, x, y + 7);
    ring(speck, 1, 2, x + 1, y + 15);
    dot("#c9b8a0", x - 4, y - 4, 9, 4);
    dot("#c9b8a0", x - 6, y + 22, 13, 4);
  } else if (look === "gears") {
    const radius = 5 + Math.floor(kind * 8);
    ring(speck, radius, 2);
    ring("#8a6038", radius - 3, 2);
    for (let a = 0; a < 8; a++) dot(speck, x + Math.cos(a * 0.785) * (radius + 2), y + Math.sin(a * 0.785) * (radius + 2), 3, 3);
  } else if (look === "bricks") {
    for (let row = 0; row < 4; row++) for (let col = 0; col < 3; col++) dot((row + col) % 3 ? "#7d8088" : "#8f929a", x + col * 13 + (row % 2) * 6, y + row * 7, 12, 6);
    if (kind < 0.4) dot("#c23a4a", x + 16, y - 2, 9, 18);
  } else if (look === "columns") {
    dot(speck, x - 3, y, 20, 3);
    dot(speck, x - 3, y + 29, 20, 3);
    for (let i = 0; i < 4; i++) dot(i % 2 ? "#cdb8a0" : speck, x + i * 4 - 1, y + 3, 3, kind < 0.4 ? 15 : 26);
  } else if (look === "tombs") {
    if (kind < 0.5) for (let r = 0; r < 18; r++) dot(r % 4 ? "#d8b064" : "#b08a48", x - r, y + r, r * 2 + 1);
    else {
      for (let i = 0; i < 12; i++) dot(i % 3 ? "#7a5426" : speck, x + (i % 4) * 7, y + Math.floor(i / 4) * 8, i % 2 ? 5 : 3, i % 3 ? 3 : 5);
    }
  } else if (look === "ice") {
    for (let r = 0; r < 16; r++) dot(r % 5 ? "#cdeaf6" : speck, x - (16 - r) / 3, y + r, (16 - r) * 0.66 + 1);
    if (kind < 0.45) for (let a = 0; a < 18; a++) dot("#fff6e0", x + 16 + Math.cos(a / 7) * 11, y + 4 + Math.sin(a / 7) * 11, 3, 3);
  } else if (look === "bones") {
    if (kind < 0.5) {
      dot(speck, x, y, 26, 3);
      for (let rib = 0; rib < 6; rib++) for (let r = 0; r < 11; r++) dot(speck, x + 2 + rib * 4 + Math.sin(r / 4) * 2, y + 3 + r, 2);
    } else {
      dot(speck, x, y + 3, 16, 4);
      for (const [dx, dy] of [[-2, 1], [-2, 5], [15, 1], [15, 5]] as const) dot(speck, x + dx, y + dy, 4, 4);
    }
  }
}

/**
 * The world behind the interface: sky, ground, the shaft you have dug, and Tuck.
 * React tells it what happened; it owns every frame in between.
 */
export class Scene {
  hat = "lamp";
  lamp = "#ffd678";
  calm = false;
  /** Short Fuse draws its own crowd. */
  hidden = false;
  /** How far down the screen Tuck stands. Home lifts him above its menu. */
  stand = 0.62;
  private layers = MINE;
  private finds: { from: number; rows: string[][] }[] = [];
  mood: Mood = "idle";
  private ctx: CanvasRenderingContext2D;
  private width = 0;
  private height = 0;
  private chunks = new Map<number, HTMLCanvasElement>();
  private bits: Bit[] = [];
  private life = new Life();
  /** Rare answers in a row. A hot Tuck leaves a longer tail and gives off sparks. */
  heat = 0;
  private camera = 0;
  depth = 0;
  private digging: { path: Path; from: number; since: number } | null = null;
  private shakeUntil = 0;
  private shakeSize = 0;
  private last = 0;
  private timers: number[] = [];
  private raf = 0;
  private hopUntil = 0;
  private lastDigSound = 0;
  private readonly still = matchMedia("(prefers-reduced-motion: reduce)");

  constructor(private canvas: HTMLCanvasElement, private stage: HTMLElement, private world: HTMLElement, private chip: HTMLElement) {
    this.ctx = canvas.getContext("2d")!;
    addEventListener("resize", this.resize);
    this.resize();
    this.camera = this.target();
    this.raf = requestAnimationFrame(this.tick);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.timers.forEach(clearTimeout);
    removeEventListener("resize", this.resize);
  }

  private resize = () => {
    const width = Math.ceil(innerWidth / ART / zoom());
    if (width !== this.width) this.chunks.clear();
    this.width = this.canvas.width = width;
    this.height = this.canvas.height = Math.ceil(innerHeight / ART / zoom());
  };

  /** Moves to a depth straight away, or lets the camera glide there. */
  goTo(depth: number, glide = true) {
    this.stop();
    this.depth = depth;
    if (!glide) this.camera = this.target();
  }

  /** Rock again, or the first stop on a Way Back trip. */
  setWorld(era: number | null) {
    this.layers = era === null ? MINE : [{ from: 0, ...PAST[era]! }];
    this.finds = [];
    this.chunks.clear();
  }

  /** The next era starts right under Tuck's feet. */
  enterEra(era: number) {
    this.layers = [...this.layers.filter((layer) => layer.from < this.depth), { from: this.depth, ...PAST[era]! }];
    this.chunks.clear();
    this.shake(6, 420);
    this.burst(this.depth, ["#fff6e0", css(PAST[era]!.speck), css(PAST[era]!.base)], 70, 4);
  }

  quiet = () => this.calm || this.still.matches;
  private layerAt = (metres: number) => this.layers.findLast((layer) => metres >= layer.from) ?? this.layers[0]!;

  /** What lies buried from just under Tuck's feet: things to do with the question's pack. */
  bury(pack: string | undefined) {
    const from = this.depth + 7;
    this.finds = [...this.finds.filter((x) => x.from < from), { from, rows: findsFor(pack) }].slice(-4);
    // Strips above that have not changed, and painting one takes a moment.
    for (const index of this.chunks.keys()) if (((index + 1) * CHUNK * ART) / METRE > from) this.chunks.delete(index);
  }

  private stop() {
    this.life.clear();
    this.timers.forEach(clearTimeout);
    this.timers = [];
    this.digging = null;
  }

  /** Drills down from the current depth, then calls back when it stops. */
  dig(path: Path, tier: number, done: () => void) {
    this.stop();
    const from = this.depth;
    const quick = this.quiet();
    this.digging = { path, from, since: performance.now() };
    this.mood = "dig";
    if (!quick) {
      path.breaks.forEach((time, line) => {
        const grind = 170 + 65 * line;
        this.timers.push(window.setTimeout(() => sound.grind(line), time - grind));
        this.timers.push(window.setTimeout(() => this.smash(line, from), time));
      });
      // Before a Motherlode everything goes quiet instead.
      if (tier < 5) this.timers.push(window.setTimeout(() => sound.grind(tier), path.duration - 170 - 65 * tier));
    }
    // Timers rather than frames, so a hidden tab still finishes the dig.
    this.timers.push(window.setTimeout(() => {
      this.digging = null;
      this.depth = from + TIERS[tier]!.points;
      this.land(tier);
      done();
    }, quick ? 350 : path.duration));
  }

  private smash(line: number, from: number) {
    const tier = TIERS[line]!;
    sound.smash(line);
    buzz(12 + line * 6);
    this.shake(2 + line * 1.4, 160);
    this.life.ring((from + tier.points) * METRE / ART, tier.color, 40 + line * 14);
    this.world.querySelector(`[data-line="${line}"]`)?.classList.add("broken");
    this.burst(from + tier.points, [tier.color, tier.color, "#fff6e0"], 16 + line * 7, 2 + line * 0.4);
  }

  private land(tier: number) {
    sound.land(tier);
    buzz(tier === 5 ? [40, 40, 40, 40, 180] : 30 + tier * 15);
    this.shake(3 + tier * 2, 260 + tier * 70);
    this.mood = tier ? "happy" : "idle";
    this.hopUntil = performance.now() + (tier ? 900 + tier * 350 : 0);
    const { color, critter } = TIERS[tier]!;
    const y = (this.depth * METRE) / ART;
    if (!this.quiet()) {
      this.life.ring(y, color, 60 + tier * 26);
      if (tier > 2) this.timers.push(window.setTimeout(() => this.life.ring(y, "#fff6e0", 60 + tier * 34), 130));
      if (tier === 5) this.life.shine(y - 10, ["#5ff0d2", "#ffd23e", "#ff8fc8"]);
      this.life.pay(this.width / 2, y - 12, 3 + tier * 3, [color, "#ffd23e"]);
    }
    this.life.visit(critter, performance.now() + 350);
    this.burst(this.depth, [color, "#fff6e0", css(this.layerAt(this.depth).speck)], 20 + tier * 22, 2 + tier * 0.5);
    if (tier < 4) return;
    for (let i = 0; i < (tier === 5 ? 9 : 4); i++) {
      this.timers.push(window.setTimeout(() => {
        this.burst(this.depth, tier === 5 ? ["#5ff0d2", "#ffd23e", "#ff8fc8", "#fff6e0"] : ["#ffd23e", "#fff6e0", "#ffa14a"], 26, 4.2);
      }, 180 + i * 170));
    }
  }

  miss() {
    this.stop();
    this.mood = "sad";
    sound.collapse();
    buzz([60, 40, 90]);
    this.shake(8, 520);
    const top = this.camera / ART;
    if (this.quiet()) return;
    for (let i = 0; i < 70; i++) {
      this.bits.push({
        x: this.width / 2 + (Math.random() - 0.5) * 100, y: top - Math.random() * 60, vx: (Math.random() - 0.5) * 0.6, vy: 1 + Math.random() * 2,
        life: 110, age: 0, size: 1 + Math.floor(Math.random() * 4), color: css(Math.random() < 0.5 ? this.layerAt(this.depth).speck : this.layerAt(this.depth).patch),
      });
    }
  }

  /** A pebble for every letter typed. */
  peck() {
    this.burst(this.depth, [css(this.layerAt(this.depth).speck)], 2, 1.1);
  }

  /** Dynamite: a fireball, rings and a slow column of smoke. */
  explode(depth: number) {
    this.shake(18, 900);
    if (this.quiet()) return;
    const y = (depth * METRE) / ART;
    ["#fff6e0", "#ffd23e", "#f0553e"].forEach((color, i) => this.timers.push(window.setTimeout(() => {
      this.life.ring(y, color, 90 + i * 70);
      this.burst(depth, ["#ffd23e", "#f0553e", "#ffa14a", "#fff6e0"], 80, 7 - i);
    }, i * 110)));
    for (let i = 0; i < 60; i++) {
      this.bits.push({
        x: this.width / 2 + (Math.random() - 0.5) * 130, y: y - Math.random() * 24, vx: (Math.random() - 0.5) * 0.8, vy: -0.3 - Math.random() * 0.9,
        life: 90 + Math.random() * 80, age: 0, size: 3 + Math.floor(Math.random() * 5), color: ["#4a3a40", "#6a565a", "#2e2228"][i % 3]!, float: true,
      });
    }
  }

  /** Fireworks for a winner. */
  celebrate() {
    if (this.quiet()) return;
    const colors = TIERS.map((tier) => tier.color);
    for (let i = 0; i < 12; i++) {
      this.timers.push(window.setTimeout(() => {
        const x = this.width * (0.12 + Math.random() * 0.76);
        const y = this.camera / ART + this.height * (0.12 + Math.random() * 0.4);
        const color = colors[i % colors.length]!;
        for (let a = 0; a < 34; a++) {
          const force = 1.4 + Math.random() * 1.2;
          this.bits.push({ x, y, vx: Math.cos(a / 5.4) * force, vy: Math.sin(a / 5.4) * force - 0.6, life: 44 + Math.random() * 26, age: 0, size: 2, color: a % 4 ? color : "#fff6e0" });
        }
        sound.pop(i);
      }, 200 + i * 230));
    }
  }

  reject() {
    this.shake(3, 200);
    this.burst(this.depth, ["#fff6e0", "#ffd23e"], 7, 2);
  }

  shake(size: number, ms: number) {
    if (this.quiet()) return;
    this.shakeSize = size;
    this.shakeUntil = performance.now() + ms;
  }

  burst(depth: number, colors: string[], count: number, speed: number) {
    if (this.quiet()) return;
    const y = (depth * METRE) / ART;
    for (let i = 0; i < count; i++) {
      const angle = Math.PI + Math.random() * Math.PI;
      const force = speed * (0.35 + Math.random());
      this.bits.push({
        x: this.width / 2 + (Math.random() - 0.5) * 50, y, vx: Math.cos(angle) * force, vy: Math.sin(angle) * force,
        life: 35 + Math.random() * 45, age: 0, size: 1 + Math.floor(Math.random() * 3), color: colors[i % colors.length]!,
      });
    }
    if (this.bits.length > 700) this.bits.splice(0, this.bits.length - 700);
  }

  private target() {
    return this.depth * METRE - (innerHeight / zoom()) * (this.digging ? 0.5 : this.stand);
  }

  private tick = (now: number) => {
    this.raf = requestAnimationFrame(this.tick);
    const frames = (now - this.last) / 16.7;
    const step = Math.min(3, frames);
    this.last = now;

    let grinding = false;
    if (this.digging && !this.quiet()) {
      const { path, from, since } = this.digging;
      const at = path.at(now - since);
      grinding = at.grinding;
      const before = this.layerAt(this.depth);
      this.depth = from + at.depth;
      const here = this.layerAt(this.depth);
      if (here !== before) {
        // Breaking through into new rock.
        this.life.ring((this.depth * METRE) / ART, css(here.speck), 90);
        this.burst(this.depth, [css(here.speck), css(here.base), css(before.base)], 34, 3);
      }
      const hush = grinding && at.depth >= TIERS[5]!.points;
      if (!hush && now - this.lastDigSound > (grinding ? 110 : 60)) {
        this.lastDigSound = now;
        sound.dig(at.depth);
        const { speck, patch } = this.layerAt(this.depth);
        this.burst(this.depth, [css(speck), css(patch), this.lamp], grinding ? 3 : 5, 1.8);
      }
    }
    const goal = this.target();
    this.camera = this.quiet() ? goal : this.camera + (goal - this.camera) * (1 - (this.digging ? 0.8 : 0.915) ** frames);

    const shaking = now < this.shakeUntil ? this.shakeSize * Math.min(1, (this.shakeUntil - now) / 160) : 0;
    const shift = () => ((Math.random() - 0.5) * 2 * shaking).toFixed(1);
    this.stage.style.transform = shaking ? `translate(${shift()}px, ${shift()}px)` : "";
    this.world.style.transform = `translate3d(0, ${(-this.camera).toFixed(1)}px, 0)`;
    const wobble = this.digging && !this.quiet() ? Math.sin(now / (grinding ? 18 : 55)) * (grinding ? 2.5 : 1.5) : 0;
    this.chip.style.transform = `translate(-50%, -100%) translateY(${(this.depth * METRE - this.camera - 62).toFixed(1)}px) rotate(${wobble.toFixed(2)}deg)`;

    this.draw(now, step);
  };

  private draw(now: number, step: number) {
    const { ctx, width, height } = this;
    const top = Math.round(this.camera / ART);
    const middle = Math.round(width / 2);
    const floor = Math.round((this.depth * METRE) / ART);

    if (top < 0) this.drawSky(top, this.quiet() ? 0 : now);
    for (let i = Math.max(0, Math.floor(top / CHUNK)); i * CHUNK < top + height; i++) ctx.drawImage(this.chunk(i), 0, i * CHUNK - top);
    if (this.chunks.size > 24) this.chunks.delete(this.chunks.keys().next().value!);

    // The shaft, with ragged walls.
    const half = Math.min(46, Math.round(width * 0.34));
    ctx.fillStyle = "rgba(14, 7, 14, 0.66)";
    for (let y = Math.max(0, top - (top % 2)); y < floor; y += 2) {
      const left = half + Math.floor(hash(1, y) * 4);
      ctx.fillRect(middle - left, y - top, left + half + Math.floor(hash(2, y) * 4), 2);
    }
    if (top < 8) this.drawSurface(top, middle, half, this.quiet() ? 0 : now);
    const { look, speck } = this.layerAt(this.depth);
    const view = { ctx, width, height, top, middle, half, floor, now, step, look, speck: css(speck) };
    const quiet = this.quiet();
    if (!quiet) this.life.back(view, !!this.digging);

    for (const bit of this.bits) {
      bit.age += step;
      bit.vy += (bit.float ? -0.01 : 0.13) * step;
      bit.x += bit.vx * step;
      bit.y += bit.vy * step;
      if (!bit.float && bit.y > floor && bit.vy > 0 && Math.abs(bit.x - middle) < half) {
        bit.y = floor;
        bit.vy *= -0.4;
        bit.vx *= 0.7;
      }
      ctx.globalAlpha = Math.min(1, (bit.life - bit.age) / 14);
      if (bit.age < bit.life) {
        ctx.fillStyle = bit.color;
        ctx.fillRect(Math.round(bit.x), Math.round(bit.y) - top - bit.size, bit.size, bit.size);
      }
    }
    ctx.globalAlpha = 1;
    this.bits = this.bits.filter((bit) => bit.age < bit.life);
    this.drift(top, height);

    // Darkness closes in with depth; the headlamp holds it back.
    const y = floor - top - 10;
    const dark = Math.min(0.72, this.depth / 420);
    if (dark > 0.02) {
      const light = ctx.createRadialGradient(middle, y, 12, middle, y, Math.max(width, height) * 0.62);
      light.addColorStop(0, `${this.lamp}24`);
      light.addColorStop(0.25, `rgba(10, 4, 12, ${dark * 0.25})`);
      light.addColorStop(1, `rgba(10, 4, 12, ${dark})`);
      ctx.fillStyle = light;
      ctx.fillRect(0, 0, width, height);
    }

    // Time stands still for anyone who asked for less motion.
    if (quiet) view.now = 0;
    if (this.digging && !quiet) this.life.fall(view, this.lamp, this.heat);
    this.life.front(view);
    if (this.hidden) return;
    if (this.heat > 1 && !quiet && Math.random() < 0.12 * this.heat) this.burst(this.depth, ["#ffa14a", "#ffd23e"], 1, 1.4);
    if (this.digging && !quiet) return drawBall(ctx, middle, floor - top, now / 70);
    const hop = !quiet && now < this.hopUntil ? Math.abs(Math.sin(now / 95)) * 7 : 0;
    const breathe = this.mood === "idle" && Math.sin(now / 420) > 0.6 ? 1 : 0;
    const tremble = this.mood === "worried" && !quiet ? Math.round(Math.sin(now / 30)) : 0;
    const mood = this.mood === "idle" && now % 3700 < 130 ? "blink" : this.mood;
    drawTuck(ctx, middle + tremble, floor - top - hop + breathe, mood, this.hat, Math.floor(now / 190));
  }

  /** Dust, then sparks, then embers, floating wherever Tuck is. */
  private drift(top: number, height: number) {
    if (this.quiet() || this.depth < 1 || Math.random() > 0.16) return;
    const { speck } = this.layerAt(this.depth);
    this.bits.push({
      x: Math.random() * this.width, y: top + Math.random() * height, vx: (Math.random() - 0.5) * 0.2, vy: -0.05 - Math.random() * 0.2,
      life: 90 + Math.random() * 90, age: 0, size: 1, color: css(speck), float: true,
    });
  }

  private drawSky(top: number, now: number) {
    const { ctx, width } = this;
    const horizon = -top;
    const bands = ["#3d2a55", "#5d3560", "#8b4263", "#bb545c", "#e27553", "#f59d58", "#ffc46b"];
    const band = Math.ceil(horizon / bands.length);
    bands.forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.fillRect(0, i * band, width, band + 1);
      // A dithered seam between bands.
      if (i) for (let x = i % 2; x < width; x += 2) ctx.fillRect(x, i * band - 1, 1, 1);
    });
    ctx.fillStyle = "#fff6e0";
    for (let i = 0; i < 26; i++) {
      if (Math.sin(now / 700 + i * 2) > -0.6) ctx.fillRect(Math.floor(hash(i, 5) * width), Math.floor(hash(i, 6) * horizon * 0.4), 1, 1);
    }
    const sunX = Math.round(width * 0.76);
    const sunY = horizon - 30;
    for (const [radius, color] of [[25, "rgba(255,236,170,0.18)"], [20, "rgba(255,236,170,0.28)"], [15, "#fff0b0"]] as const) {
      ctx.fillStyle = color;
      for (let y = -radius; y <= radius; y++) {
        const reach = Math.floor(Math.sqrt(radius * radius - y * y) / 2) * 2;
        ctx.fillRect(sunX - reach, sunY + y, reach * 2, 1);
      }
    }
    for (let i = 0; i < 5; i++) {
      const size = 16 + hash(i, 9) * 20;
      const x = ((hash(i, 7) * width + now * 0.0016 * (1 + i * 0.3)) % (width + 80)) - 50;
      const y = horizon * (0.16 + hash(i, 8) * 0.42);
      ctx.fillStyle = i % 2 ? "rgba(255, 190, 140, 0.55)" : "rgba(255, 214, 170, 0.7)";
      for (const [dx, dy, w] of [[0.3, -4, 0.9], [0.1, -2, 1.5], [0, 0, 2]] as const) ctx.fillRect(Math.round(x + dx * size), Math.round(y + dy * 1.5), Math.round(w * size), 3);
    }
    for (const [far, color, rise] of [[1, "#8a4358", 26], [2, "#5d3049", 15]] as const) {
      ctx.fillStyle = color;
      for (let x = 0; x < width; x += 2) {
        const hill = rise + Math.sin(x / (34 / far) + far * 2) * 7 + Math.sin(x / 13 + far) * 3;
        ctx.fillRect(x, Math.round(horizon - hill), 2, Math.ceil(hill) + 1);
      }
    }
  }

  private drawSurface(top: number, middle: number, half: number, now: number) {
    const { ctx, width } = this;
    const ground = -top;
    // Pit tower: legs, cross-beams and a turning wheel.
    const x = middle - half - 34;
    ctx.fillStyle = "#2a1720";
    for (let y = 0; y < 46; y++) {
      const spread = Math.round(4 + y * 0.26);
      ctx.fillRect(x - spread, ground - 46 + y, 2, 1);
      ctx.fillRect(x + spread, ground - 46 + y, 2, 1);
      if (y % 12 === 0) ctx.fillRect(x - spread, ground - 46 + y, spread * 2 + 2, 2);
    }
    for (let a = 0; a < 24; a++) ctx.fillRect(Math.round(x + Math.cos(a * 0.262) * 7), Math.round(ground - 50 + Math.sin(a * 0.262) * 7), 2, 2);
    for (let a = 0; a < 6; a++) {
      for (let r = 0; r < 7; r += 2) ctx.fillRect(Math.round(x + Math.cos(a * 1.047 + now / 900) * r), Math.round(ground - 50 + Math.sin(a * 1.047 + now / 900) * r), 1, 1);
    }
    // Spoil heap that says somebody has been busy.
    ctx.fillStyle = css(this.layers[0]!.base);
    for (let y = 0; y < 12; y++) ctx.fillRect(middle + half + 16 - y, ground - 12 + y, 14 + y * 2, 1);
    for (let i = 0; i < width; i += 2) {
      if (this.depth > 0.5 && Math.abs(i - middle) < half) continue;
      ctx.fillStyle = "#7fb04a";
      ctx.fillRect(i, ground - 1 - Math.floor(hash(i, 1) * 3), 2, 5);
      ctx.fillStyle = "#5a8a3c";
      ctx.fillRect(i, ground + 3, 2, 1 + Math.floor(hash(i, 2) * 4));
    }
  }

  private chunk(index: number): HTMLCanvasElement {
    const found = this.chunks.get(index);
    if (found) return found;
    const { width } = this;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = CHUNK;
    const ctx = canvas.getContext("2d")!;
    const image = ctx.createImageData(width, CHUNK);
    // A pixel is one whole number, which is many times faster than four separate ones.
    const pixels = new Uint32Array(image.data.buffer);
    const whole = ([r, g, b]: readonly [number, number, number]) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
    const paints = new Map(this.layers.map((layer) => [layer, { base: whole(layer.base), patch: whole(layer.patch), speck: whole(layer.speck) }]));
    const waves = Array.from({ length: width }, (_, x) => Math.sin(x / 19) * 2.2 + Math.sin(x / 7.3));
    const patches = new Uint8Array((width >> 2) + 1);
    for (let y = 0; y < CHUNK; y++) {
      const row = index * CHUNK + y;
      const metres = (row * ART) / METRE;
      if (y % 4 === 0) for (let c = 0; c < patches.length; c++) patches[c] = hash(c, row >> 2) * 0.6 + hash(c >> 2, row >> 3) * 0.4 > 0.58 ? 1 : 0;
      // Borders between layers are wavy and dithered, up to four and a half metres either way.
      const above = this.layerAt(Math.max(0, metres - 4.5));
      const plain = above === this.layerAt(metres + 4.5);
      for (let x = 0; x < width; x++) {
        const paint = paints.get(plain ? above : this.layerAt(Math.max(0, metres + waves[x]! + (hash(x, row) - 0.5) * 2.4)))!;
        pixels[y * width + x] = hash(x * 3 + 1, row * 7) < 0.012 ? paint.speck : patches[x >> 2] ? paint.patch : paint.base;
      }
    }
    ctx.putImageData(image, 0, 0);
    this.decorate(ctx, index);
    this.chunks.set(index, canvas);
    return canvas;
  }

  private decorate(ctx: CanvasRenderingContext2D, index: number) {
    const rand = random(index * 7919 + 13);
    const metres = (index * CHUNK * ART) / METRE;
    const { look, speck: [sr, sg, sb] } = this.layerAt(metres + 10);
    const layer = MINE.findIndex((x) => x.look === look);
    const dot = (color: string, x: number, y: number, w = 1, h = 1) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), w, h);
    };
    for (let i = 0; i < Math.ceil(this.width / 44); i++) {
      const x = rand() * this.width;
      const y = 14 + rand() * (CHUNK - 40);
      const kind = rand();
      if (layer < 0) {
        drawRelic(dot, look, x, y, kind, css([sr, sg, sb]));
        continue;
      }
      const here = this.finds.findLast((find) => (((index * CHUNK + y) * ART) / METRE) >= find.from)?.rows;
      if (here?.length && kind < 0.42) {
        drawRows(ctx, here[Math.floor(rand() * here.length)]!, x, y);
        continue;
      }
      if (layer === 0 && index === 0) {
        // Roots hanging from the grass.
        for (let r = 0, rx = x; r < 14 + rand() * 26; r++) dot("#4a2a1e", (rx += (rand() - 0.5) * 2), r, 2, 1);
      }
      if (layer < 3 && kind < 0.55) {
        const size = 4 + Math.floor(rand() * 7);
        for (let row = 0; row < size; row++) {
          const inset = Math.abs(row - size / 2) > size / 3 ? 2 : 0;
          dot(css([sr - 24 - row * 4, sg - 18 - row * 3, sb - 10 - row * 2]), x + inset, y + row, size * 1.7 - inset * 2);
        }
      } else if (layer === 1 || (layer === 2 && kind < 0.8)) {
        // An ammonite.
        for (let a = 0; a < 40; a++) dot("#e2bf94", x + Math.cos(a * 0.42) * (1 + a * 0.16), y + Math.sin(a * 0.42) * (1 + a * 0.16));
      } else if (layer === 3) {
        if (kind < 0.35) {
          // Timber props from the old workings.
          dot("#2b1c22", x, y, 40, 24);
          for (const beam of [0, 36]) dot("#7d5230", x + beam, y, 4, 24);
          dot("#93633a", x - 2, y - 3, 44, 4);
          dot("#ffd27a", x + 19, y + 4, 3, 4);
          dot("rgba(255, 210, 122, 0.16)", x + 12, y + 1, 17, 14);
        } else {
          for (let v = 0; v < 16; v++) dot(rand() < 0.3 ? "#ffd9a0" : "#d98a48", x + v * 2 + rand() * 3, y + Math.sin(v / 2) * 4 + rand() * 3, 2, 2);
        }
      } else if (layer === 4) {
        const color = kind < 0.6 ? ["#1f7f86", "#4fd6cc", "#c8fff4"] : ["#6a3f96", "#b07ae0", "#f0dcff"];
        for (let c = 0; c < 5; c++) {
          const tall = 8 + Math.floor(rand() * 18);
          const cx = x + c * 5 - 10;
          for (let r = 0; r < tall; r++) {
            const w = Math.min(4, 1 + Math.floor(r / 2));
            dot(color[0]!, cx - w / 2 + (c - 2) * (tall - r) * 0.18, y + 26 - tall + r, w);
            dot(color[r % 5 === 0 ? 2 : 1]!, cx - w / 2 + (c - 2) * (tall - r) * 0.18, y + 26 - tall + r);
          }
        }
      } else if (layer === 5) {
        const long = 20 + rand() * 40;
        for (let v = 0; v < long; v++) {
          const drop = Math.sin(v / SPECK) * 3 + Math.sin(v / 2.6);
          dot("#c23a28", x + v, y + drop - 1, 1, 6);
          dot("#ff8a3a", x + v, y + drop, 1, 4);
          dot("#ffd76a", x + v, y + drop + 1, 1, 2);
        }
      }
    }
  }
}

export { METRE };
