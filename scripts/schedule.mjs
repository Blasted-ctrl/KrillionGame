// Writes src/data/schedule.json: which seven questions each day gets. Days already
// written never change, so adding questions cannot reshuffle the past.
// Run: npm run schedule -- 180
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "vite";

const FILE = "src/data/schedule.json";
const DAYS = Number(process.argv[2] ?? 180);
// How hard each daily-worthy question is: 0 easy, 1 medium, 2 hard.
const GRADES = JSON.parse(readFileSync("scripts/grades.json", "utf8"));
const ORDER = [0, 1, 1, 2, 1, 2, 0];
// Days a question rests before it can come back. Scarce grades are rationed to last that long.
const REST = 90;

const vite = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const { THEMES, loadPack } = await vite.ssrLoadModule("/src/game/themes.ts");
const { random } = await vite.ssrLoadModule("/src/game/days.ts");

const bank = [];
for (const theme of THEMES) {
  for (const pack of theme.packs) {
    for (const { q } of await loadPack(pack)) {
      const grade = GRADES[pack]?.[q];
      if (grade !== undefined) bank.push({ pack, q, grade, theme: theme.id, last: -Infinity });
    }
  }
}

const days = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : [];
days.forEach((day, n) => day.forEach(([pack, q]) => {
  const used = bank.find((x) => x.pack === pack && x.q === q);
  if (used) used.last = n;
}));

const supply = [0, 1, 2].map((grade) => bank.filter((x) => x.grade === grade).length / REST);
const owed = [Infinity, 0, 0];

for (let day = days.length; day < DAYS; day++) {
  for (const grade of [1, 2]) owed[grade] = Math.min(owed[grade] + supply[grade], ORDER.length);
  const rand = random(day * 101 + 7);
  const today = [];
  for (const wanted of ORDER) {
    let grade = wanted;
    while (owed[grade] < 1) grade--;
    owed[grade]--;
    const unused = bank.filter((x) => !today.includes(x));
    const mixed = unused.filter((x) => !today.some((y) => y.theme === x.theme));
    const free = mixed.length ? mixed : unused;
    const fitting = free.filter((x) => x.grade === grade);
    const pool = fitting.length ? fitting : free;
    // Longest unused first, with a little luck so days do not follow a pattern.
    const oldest = Math.min(...pool.map((x) => x.last));
    const ready = pool.filter((x) => x.last === oldest);
    const next = ready[Math.floor(rand() * ready.length)];
    today.push(next);
  }
  today.forEach((x) => (x.last = day));
  days.push(today.map((x) => [x.pack, x.q]));
}

writeFileSync(FILE, `[\n${days.map((day) => JSON.stringify(day)).join(",\n")}\n]\n`);
const seen = new Map();
let soonest = Infinity;
days.forEach((day, n) => day.forEach((ref) => {
  const key = ref.join("|");
  if (seen.has(key)) soonest = Math.min(soonest, n - seen.get(key));
  seen.set(key, n);
}));
console.log(`${days.length} days from ${bank.length} questions. Soonest repeat: ${soonest} days.`);
await vite.close();
