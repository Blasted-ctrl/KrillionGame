// Pixel art as text: one character is one pixel, "." is see-through.

const COLORS: Record<string, string> = {
  k: "#1c1016", K: "#3a2430", b: "#8a5a44", B: "#6b4334", t: "#d9a679", p: "#ffa8a0", P: "#e07f7c",
  w: "#fff6e0", y: "#ffd23e", Y: "#d9982b", l: "#fffbd0", r: "#f0553e", R: "#b8332f", o: "#ffa14a",
  g: "#5ff0d2", G: "#2aa79a", s: "#cfe3ee", S: "#8ea6b8", v: "#9a6bd0", V: "#6a4399", n: "#c98a5a", N: "#9a6238",
  m: "#4a6b8a", q: "#f29bab", Q: "#cf6f86", f: "#fff1e0", c: "#7a4a24", C: "#a8703a",
};

export type Mood = "idle" | "dig" | "happy" | "sad" | "worried" | "blink";

// A pink fairy armadillo: a banded shell over cream fur, and claws made for digging.
const HEAD = [
  "......qqqqq......",
  "....qqqqqqqqq....",
  "...qQqqQqQqqQq...",
  ".PqqqqqqqqqqqqqP.",
  ".PQqQqQqQqQqQqQP.",
  "..fffffffffffff..",
  "..ffEEfffffEEff..",
  "..ffEEfffffEEff..",
  "..fPPfpppppfPPf..",
  "...ffffpMpffff...",
];
const BODY = [
  "..qffffffffffff..",
  ".qQqffffffffffQq.",
  ".qqqfffffffffqqq.",
  ".QqQfffffffffQqQ.",
  "..qqqfffffffqqq..",
  "....ppp...ppp....",
];
// Paw positions, left then right, as [x, y] in the body's pixels.
const PAWS: Record<Mood, [number, number][][]> = {
  idle: [[[1, 11], [13, 11]]],
  blink: [[[1, 11], [13, 11]]],
  worried: [[[3, 8], [11, 8]]],
  sad: [[[1, 13], [13, 13]]],
  happy: [[[-1, 4], [15, 4]], [[-1, 2], [15, 2]]],
  dig: [[[1, 11], [13, 11]]],
};
const PAW = ["ppp", "www"];
const PAW_UP = ["www", "ppp"];
const EYES: Record<Mood, [string, string]> = {
  idle: ["kk", "kk"], blink: ["ff", "kk"], worried: ["wk", "kk"], sad: ["ff", "kk"], happy: ["kk", "ff"], dig: ["kk", "kk"],
};

const HATS: Record<string, { rows: string[]; x: number; y: number }> = {
  lamp: { x: 2, y: 1, rows: [".....kkk.....", "GGGGklllkGGGG", "gggggkkkggggg"] },
  bone: { x: 0, y: -5, rows: ["....wwwwwwwww..", "..wwwwkkwwwwwww", ".wwwwwkkwwwwwww", ".wwwwwwwwwwwwww", "wwwwwwwwwwwwwww", "w.w.w.w.w.w.w.w"] },
  helmet: { x: 1, y: -4, rows: ["....yyyyy....", "..yyyyllyyy..", ".yyyylllyyyy.", ".yyyyyllyyyy.", "YYYYYYYYYYYYY"] },
  gold: { x: 1, y: -4, rows: ["....lylyl....", "..lyyyggyyl..", ".lyyygggyyyl.", ".yyyyyggyyyy.", "lYlYlYlYlYlYl"] },
  party: { x: 3, y: -8, rows: ["....w....", "...wlw...", "....g....", "...gvg...", "...vgv...", "..gvgvg..", "..vgvgv..", ".gvgvgvg.", ".vgvgvgv."] },
  cowboy: { x: -1, y: -5, rows: ["....cc...cc......", "....cCccCCc......", "....cCCCCCc......", "c...rrrrrrr....c.", "cCccCCCCCCCcccCc.", ".cCCCCCCCCCCCCc.."] },
  viking: { x: 0, y: -5, rows: ["w.............w", "ww..sssssss..ww", ".wwsssSSSssswww", "..sssSSSSSsss..", ".YYYYYYYYYYYYY.", ".s.s.s.s.s.s.s."] },
  crown: { x: 2, y: -4, rows: ["y....y....y", "yy..yyy..yy", "yyyyyyyyyyy", "yrryyggyyrr", "YYYYYYYYYYY"] },
  top: { x: 1, y: -8, rows: ["...KKKKKKK...", "...KkkkkkK...", "...KkkkkkK...", "...KkkkkkK...", "...KkkkkkK...", "...rrrrrrr...", "...KkkkkkK...", "KKKKKKKKKKKKK", ".kkkkkkkkkkk."] },
  wizard: { x: 0, y: -10, rows: ["..........vv...", "........vvv....", ".......vvv.....", "......vvyv.....", "......vvvv.....", ".....vvvvvv....", ".....vyvvvv....", "....vvvvvyvv...", "....vvvvvvvv...", "...VVVVVVVVVV..", "vvvvvvvvvvvvvvv"] },
};

export const CRITTERS: Record<string, string[]> = {
  worm: ["..............", "...........nn.", "..........nknn", "..........nnnn", "..nn......nn..", ".nNNn....nNn..", "nNn.nNn.nNn...", "nn...nNNNn....", "......nnn....."],
  beetle: ["...k......k...", "....k.kk.k....", ".....kKKk.....", "k..krrkrrk..k.", ".kkrrrkrrrkk..", "..krkrkrkrk...", ".kkrrrkrrrkk..", "k..krrkrrk..k.", "....kkkkk....."],
  bat: ["m............m", "mm...m..m...mm", "mmm..mmmm..mmm", "mmmm.yKKy.mmmm", "mmmmmmmmmmmmmm", "m.mm.mwwm.mm.m", "...m..mm..m...", "......mm......"],
  newt: ["..sss.........", ".sksss........", ".ssssss....s..", "..sSSSSSSS..s.", "..s.sSSSSSS.s.", ".ss..s...s.ss.", "......s...ss..", "..........s..."],
  snail: [".y..y.........", ".k..k..oooo...", ".y..y.oyyyyo..", ".yyyy.oyooyyo.", ".ykyy.oyoyoyo.", ".yyyy.oyyyoyo.", "..yyyyyooooo..", "..YYYYYYYYYYYY"],
  dragon: ["..G.G..........", "..gggg.....G...", ".gwkggg...GG...", "gggggggg.GGG.G.", "rgrggggGGGGGG..", "...gggggggggGG.", "....gYYYgggg.G.", "....gYYYYgg..GG", "...gg...ggg...G", "...G.....GG...."],
};

type Ctx = CanvasRenderingContext2D;

export function drawRows(ctx: Ctx, rows: string[], x: number, y: number) {
  rows.forEach((row, dy) => {
    for (let dx = 0; dx < row.length; dx++) {
      const color = COLORS[row[dx]!];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x) + dx, Math.round(y) + dy, 1, 1);
    }
  });
}

export const TUCK = { width: 17, height: 16 };

/** Draws Tuck with his feet at y and his middle at x. */
export function drawTuck(ctx: Ctx, x: number, y: number, mood: Mood, hat: string, frame: number) {
  const left = Math.round(x - TUCK.width / 2);
  const droop = mood === "sad" ? 1 : 0;
  const top = Math.round(y) - TUCK.height;
  drawRows(ctx, BODY, left, top + HEAD.length);
  const [upper, lower] = EYES[mood];
  const face = HEAD.map((row, i) => row.replaceAll("EE", i === 6 ? upper : lower).replace("M", mood === "happy" ? "r" : "k"));
  drawRows(ctx, face, left, top + droop);
  const poses = PAWS[mood];
  for (const [px, py] of poses[frame % poses.length]!) drawRows(ctx, mood === "happy" ? PAW_UP : PAW, left + px, top + py);
  const wear = Object.hasOwn(HATS, hat) ? HATS[hat]! : HATS.lamp!;
  drawRows(ctx, wear.rows, left + 1 + wear.x, top + wear.y + droop);
}

/** Tuck rolled up: how he digs. */
export function drawBall(ctx: Ctx, x: number, y: number, turn: number) {
  const radius = 9;
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const far = dx * dx + dy * dy;
      if (far > radius * radius + 4) continue;
      const across = dx * cos + dy * sin;
      const along = dy * cos - dx * sin;
      const seam = Math.abs(across + along * along * 0.04) % 4 < 1;
      const tail = along > 6 && Math.abs(across) < 3;
      ctx.fillStyle = far > radius * radius - 12 ? COLORS.K! : tail ? COLORS.f! : seam ? COLORS.Q! : COLORS.q!;
      ctx.fillRect(Math.round(x) + dx, Math.round(y) - radius + dy, 1, 1);
    }
  }
}
