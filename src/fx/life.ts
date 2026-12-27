import { CRITTERS, drawRows } from "./sprites";

/** What the scene knows this frame. x and y are art pixels, y counted from the grass. */
export interface View {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  top: number;
  middle: number;
  /** Half the width of the shaft. */
  half: number;
  floor: number;
  now: number;
  step: number;
  look: string;
  speck: string;
}

const CELL = 34;
const FLAP = ["..............", ".....m..m.....", "...mmmmmmmm...", ".mmmmyKKymmmm.", "mmmmmmmmmmmmmm", "mm.mmmwwmmm.mm", "m...m.mm.m...m", "......mm......"];
const WHO: Record<string, string> = { soil: "beetle", clay: "beetle", stone: "bat", mine: "bat", crystal: "bat" };

const roll = (x: number, y: number) => {
  let h = Math.imul(x + 11, 374761393) + Math.imul(y + 7, 668265263);
  h = Math.imul(h ^ (h >>> 15), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

interface Ring { y: number; color: string; reach: number; age: number }
interface Coin { x: number; y: number; bend: number; wait: number; age: number; color: string }
interface Guest { id: string; x: number; y: number; vx: number; vy: number }

/** Everything alive or sparkling that is not Tuck and not plain dust. */
export class Life {
  private rings: Ring[] = [];
  private coins: Coin[] = [];
  private rays: { y: number; colors: string[]; age: number } | null = null;
  private guest: Guest | null = null;
  private visitor: { id: string; since: number } | null = null;
  private nextGuest = 0;

  ring(y: number, color: string, reach: number) {
    this.rings.push({ y, color, reach, age: 0 });
  }

  shine(y: number, colors: string[]) {
    this.rays = { y, colors, age: 0 };
  }

  /** Coins that fly up to the score. */
  pay(x: number, y: number, count: number, colors: string[]) {
    for (let i = 0; i < count; i++) {
      this.coins.push({ x: x + (Math.random() - 0.5) * 24, y, bend: 20 + Math.random() * 50, wait: 14 + i * 3, age: 0, color: colors[i % colors.length]! });
    }
  }

  visit(id: string, now: number) {
    this.visitor = { id, since: now };
  }

  clear() {
    this.visitor = null;
    this.rays = null;
  }

  /** Behind the dark: things moving about in the rock. */
  back(view: View, busy: boolean) {
    const { ctx, now, step, width, height, top, look } = view;
    const id = WHO[look];
    if (!this.guest && id && !busy && now > this.nextGuest) {
      const right = Math.random() < 0.5;
      this.nextGuest = now + 5000 + Math.random() * 7000;
      this.guest = { id, x: right ? width + 8 : -16, y: Math.max(24, top + height * (0.2 + Math.random() * 0.5)), vx: (right ? -1 : 1) * (id === "bat" ? 1.1 : 0.45), vy: id === "bat" ? 0 : 0.08 };
    }
    if (this.guest) {
      const guest = this.guest;
      guest.x += guest.vx * step;
      guest.y += guest.vy * step + (guest.id === "bat" ? Math.sin(now / 180) * 0.7 : 0);
      const flap = guest.id === "bat" && Math.floor(now / 110) % 2;
      drawRows(ctx, flap ? FLAP : CRITTERS[guest.id]!, guest.x, guest.y - top + (guest.id === "beetle" ? Math.floor(now / 90) % 2 : 0));
      if (guest.x < -20 || guest.x > width + 20 || Math.abs(guest.y - top - height / 2) > height) this.guest = null;
    }
  }

  /** Over the dark: light, glints and eyes. */
  front(view: View) {
    const { ctx, width, height, top, middle, half, floor, now, step, speck } = view;
    for (let row = Math.floor(Math.max(90, top) / CELL); row * CELL < top + height; row++) {
      for (let col = 0; col * CELL < width; col++) {
        const kind = roll(col, row);
        const x = Math.floor(col * CELL + roll(col + 50, row) * CELL);
        const y = Math.floor(row * CELL + roll(col, row + 90) * CELL) - top;
        if (Math.abs(x - middle) < half + 6 || row * CELL < 90) continue;
        if (kind < 0.42) {
          // Ore catching the lamp for a moment.
          const glow = Math.sin(now / 520 + kind * 90);
          if (glow < 0.9) continue;
          ctx.fillStyle = glow > 0.97 ? "#fff6e0" : speck;
          ctx.fillRect(x, y, 1, 1);
          if (glow < 0.95) continue;
          ctx.fillRect(x - 2, y, 5, 1);
          ctx.fillRect(x, y - 2, 1, 5);
        } else if (kind > 0.93 && row * CELL > 300 && Math.sin(now / 2600 + kind * 700) > 0.1) {
          // Somebody watching. They look at Tuck, and they blink.
          if (Math.sin(now / 210 + kind * 400) > 0.97) continue;
          const look = Math.sign(middle - x);
          for (const eye of [0, 5]) {
            ctx.fillStyle = "#ffe9a0";
            ctx.fillRect(x + eye, y, 3, 3);
            ctx.fillStyle = "#1c1016";
            ctx.fillRect(x + eye + 1 + look, y + 1, 1, 1);
          }
        }
      }
    }

    if (this.rays) {
      const { colors } = this.rays;
      const y = this.rays.y - top;
      this.rays.age += step;
      const { age } = this.rays;
      const power = Math.min(1, age / 10) * Math.min(1, (190 - age) / 60);
      const reach = Math.max(width, height);
      for (let i = 0; i < 12 && power > 0; i++) {
        const angle = (i * Math.PI) / 6 + age / 130;
        ctx.globalAlpha = power * (i % 2 ? 0.1 : 0.2);
        ctx.fillStyle = colors[i % colors.length]!;
        ctx.beginPath();
        ctx.moveTo(middle, y);
        ctx.lineTo(middle + Math.cos(angle) * reach, y + Math.sin(angle) * reach);
        ctx.lineTo(middle + Math.cos(angle + 0.24) * reach, y + Math.sin(angle + 0.24) * reach);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (age > 190) this.rays = null;
    }

    for (const ring of this.rings) {
      ring.age += step;
      const grown = 1 - (1 - Math.min(1, ring.age / 34)) ** 3;
      const radius = 6 + grown * ring.reach;
      ctx.globalAlpha = Math.max(0, 1 - ring.age / 34);
      ctx.fillStyle = ring.color;
      const dots = Math.ceil(radius * 4);
      for (let i = 0; i < dots; i++) {
        const angle = (i / dots) * Math.PI * 2;
        // Squashed, so it reads as a wave along the ground.
        ctx.fillRect(Math.round(middle + Math.cos(angle) * radius), Math.round(ring.y - top + Math.sin(angle) * radius * 0.45), 2, 2);
      }
    }
    ctx.globalAlpha = 1;
    this.rings = this.rings.filter((ring) => ring.age < 34);

    for (const coin of this.coins) {
      if ((coin.wait -= step) > 0) continue;
      coin.age += step;
      const t = Math.min(1, coin.age / 38);
      const ease = t * t;
      const goalX = Math.min(width - 14, middle + 200);
      const x = coin.x + (goalX - coin.x) * ease - Math.sin(t * Math.PI) * coin.bend * 0.3;
      const y = coin.y - top + (16 - coin.y + top) * ease + Math.sin(t * Math.PI) * coin.bend;
      const wide = 1 + Math.abs(Math.round(Math.sin(coin.age / 4) * 2));
      ctx.fillStyle = coin.color;
      ctx.fillRect(Math.round(x), Math.round(y), wide, 4);
      ctx.fillStyle = "#fff6e0";
      ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
    this.coins = this.coins.filter((coin) => coin.age < 38);

    if (this.visitor) {
      const { id, since } = this.visitor;
      const t = now ? Math.min(1, (now - since) / 620) : 1;
      const x = middle + 15 + (1 - t) * (half - 10);
      const step = t < 1 ? Math.abs(Math.sin(now / 60)) * 3 : Math.sin(now / 260) > 0.7 ? 1 : 0;
      if (t > 0) drawRows(ctx, CRITTERS[id]!, x, floor - top - CRITTERS[id]!.length - step);
    }
  }

  /** The rush of falling: streaks up the shaft and a hot tail. */
  fall({ ctx, height, top, middle, half, floor, now, speck }: View, lamp: string, heat: number) {
    const y = floor - top;
    ctx.fillStyle = speck;
    for (let i = 0; i < 14; i++) {
      const x = middle - half + 4 + roll(i, 3) * (half * 2 - 8);
      const at = (roll(i, 4) * height - now * (0.34 + roll(i, 5) * 0.4)) % height;
      ctx.globalAlpha = 0.25;
      ctx.fillRect(Math.round(x), Math.round(at < 0 ? at + height : at), 1, 10 + Math.floor(roll(i, 6) * 18));
    }
    const long = 26 + heat * 14;
    for (let i = 0; i < long; i++) {
      const wide = Math.max(1, Math.round(8 * (1 - i / long)));
      ctx.globalAlpha = 0.5 * (1 - i / long);
      ctx.fillStyle = heat ? (i % 3 ? "#ffa14a" : "#ffd23e") : lamp;
      ctx.fillRect(Math.round(middle - wide + Math.sin(now / 40 + i / 3) * (heat ? 2 : 1)), y - 14 - i, wide * 2, 1);
    }
    ctx.globalAlpha = 1;
  }
}
