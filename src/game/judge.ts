import type { Question } from "../data/lists";
import { TIERS } from "../theme";

const strip = (text: string) =>
  text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ").replace(/\bsaint\b/g, "st").replace(/\bmount\b/g, "mt")
    .replace(/^\s*(the|an?)\s+(?=\S)/, "").replace(/\band\b/g, "").replace(/[^\p{L}\p{N}+#]/gu, "");

/** An answer that is all emoji or symbols has nothing left after stripping, so it stays as it is. */
export const norm = (text: string) => strip(text) || text.trim().toLowerCase().replace(/\uFE0F/g, "");

/** Edit distance, counting a swapped pair of letters as one slip. */
function slips(a: string, b: string): number {
  let before: number[] = [];
  let last = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      let n = Math.min(last[j]! + 1, row[j - 1]! + 1, last[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) n = Math.min(n, before[j - 2]! + 1);
      row.push(n);
    }
    before = last;
    last = row;
  }
  return last[b.length]!;
}

export function tierAt(question: Question, index: number): number {
  const share = (index + 1) / question.items.length;
  // The two ends always pay out as the two ends, however short the list is.
  if (index === 0) return 0;
  if (index === question.items.length - 1) return TIERS.length - 1;
  return TIERS.findIndex((tier) => share <= tier.upTo);
}

export interface Hit {
  answer: string;
  tier: number;
  /** How many answers short of the next tier, when it was truly close. */
  near?: number;
}

export type Verdict =
  | { kind: "hit"; hit: Hit }
  /** A typo that could be either of these, so the player says which they meant. */
  | { kind: "unsure"; hits: Hit[] }
  | { kind: "miss"; why?: string };

/** Digits, and a Roman numeral on the end. A sequel is never a typo of another sequel. */
const numbers = (text: string) => (text.toLowerCase().match(/\d+|\b[ivx]+$/g) ?? []).join();

/** Words people write more than one way. Each group turns into its first word, so numbers all become digits. */
const SAME = new Map(
  "dr doctor,mr mister,mrs missus,prof professor,capt captain,jr junior,vs versus,st saint,mt mount,ft fort,1st first,2nd second,3rd third,1 one,2 two ii,3 three iii,4 four iv,5 five v,6 six vi,7 seven vii,8 eight viii,9 nine ix,10 ten x,11 eleven xi,12 twelve xii,13 thirteen xiii"
    .split(",").flatMap((group) => group.split(" ").map((word) => [word, group.split(" ")[0]!] as const)),
);
const SMALL = "the a an of and or in from".split(" ");
/** Prompts about people, where a surname is enough. */
const PEOPLE = /^some(one|body)\b|\b(actor|artist|athlete|boxer|captain|celebrity|character|cricketer|cyclist|detective|fighter|footballer|goalkeeper|golfer|idol|manager|musician|ninja|person|pirate|player|president|rapper|rider|singer|streamer|student|villain|wrestler|writer)\b/i;

const split = (text: string) =>
  text.toLowerCase().replace(/['’.]/g, "").replace(/(?<=\S) n (?=\S)/g, " and ").replace(/\$/g, "s").split(/[^\p{L}\p{M}\p{N}+#]+/u).filter(Boolean);

/** Letters that sound the same count as the same, and so do doubled ones. */
const heard = new Map<string, string>();
function sound(key: string): string {
  let kept = heard.get(key);
  if (kept === undefined) heard.set(key, kept = key.replace(/ph/g, "f").replace(/ck|c(?![eihy])|q/g, "k").replace(/z/g, "s").replace(/(\p{L})\1+/gu, "$1").replace(/y/g, "i"));
  return kept;
}
/** Slips by eye or by ear, whichever is kinder. */
const apart = (a: string, b: string) => (sound(a) === sound(b) ? 0 : Math.min(slips(a, b), slips(sound(a), sound(b))));

interface Form { key: string; words: string[] }
/** One name: as it was written, and `bare`, spelled one way and without small words or any the prompt already says. */
interface Reading { full: Form; bare: Form; anyOrder: string; number: string; sequel: string }

/** Added when it is close but could easily be another name, so the player is asked. */
const ASK = 9;

/** How far a typed name is from a listed one, or Infinity when it is another name altogether. */
function gap(typed: Reading, name: Reading, form: "full" | "bare"): number {
  const [{ key: a, words }, { key: b, words: against }] = [typed[form], name[form]];
  const length = Math.min(a.length, b.length);
  if (length < 3 || Math.max(a.length, b.length) < 4 || Math.abs(a.length - b.length) > 3) return Infinity;
  if (typed.number !== name.number && (typed.number || typed.sequel !== name.sequel)) return Infinity;
  const n = apart(a, b);
  if (n > (length < 7 ? 1 : length < 13 ? 2 : 3)) return Infinity;
  // Word by word when they line up, so North Korea is not a typo of South Korea.
  if (against.length > 1 && words.length === against.length && against.some((word, i) => apart(words[i]!, word) > (word.length > 4 && sound(word)[0] === sound(words[i]!)[0] ? 2 : 1))) return Infinity;
  // The right letters in the wrong order are always a typo. Otherwise people rarely miss the first letter, so Sandy is probably not Randy.
  if (!n || [...a].sort().join() === [...b].sort().join()) return n;
  const start = sound(a)[0] === sound(b)[0];
  if (length < 5) return start ? ASK + n : Infinity;
  return length < 9 && (!start || slips(a, b) > 1) ? ASK + n : n;
}

interface Book { names: Reading[][]; extra: Reading[][]; wrong: Reading[]; read: (text: string) => Reading }
const books = new WeakMap<Question, Book>();

/** Every answer, taken apart once per question. */
function open(question: Question): Book {
  const kept = books.get(question);
  if (kept) return kept;
  const said = new Set([...SMALL, ...split(question.q).flatMap((word) => [word, word.replace(/s$/, "")])]);
  const read = (text: string): Reading => {
    const words = split(text);
    const plain = words.map((word, i) => SAME.get(word) ?? (word === "i" && i && i === words.length - 1 ? "1" : word));
    const bare = plain.filter((word, i) => !said.has(word) && !said.has(words[i]!));
    return {
      full: { key: norm(text), words: words.filter((word) => !SMALL.includes(word)) }, bare: { key: norm(bare.join(" ")), words: bare },
      anyOrder: norm(plain.filter((word) => !SMALL.includes(word)).sort().join(" ")), number: plain.join(" ").match(/\d+/g)?.join() ?? "", sequel: numbers(text.trim()),
    };
  };
  const names = question.items.map((spellings) => spellings.map(read));
  // A name in brackets can be left out, and a subtitle is enough.
  const extra = question.items.map((spellings, i) =>
    [...names[i]!, ...spellings.flatMap((name) => [/ \(/.test(name) && name.replace(/\s*\(.*?\)/g, ""), name.split(": ")[1]]).filter((name) => !!name).map((name) => read(name as string))]);
  const book = { names, extra, wrong: question.wrong.map(read), read };
  books.set(question, book);
  return book;
}

export function judge(question: Question, text: string): Verdict {
  const { names, extra, wrong, read } = open(question);
  const typed = read(text);
  const { full: { key, words: [first, last, more] }, bare, anyOrder } = typed;
  if (!key) return { kind: "miss" };
  const hit = (index: number): Hit => {
    const tier = tierAt(question, index);
    const near = [1, 2].find((gap) => question.items[index + gap] && tierAt(question, index + gap) > tier);
    return { answer: question.items[index]![0]!, tier, ...(near && { near }) };
  };
  const refuse: Verdict = { kind: "miss" };
  const several: Verdict = { kind: "miss", why: "Which one?" };

  const forms = [
    key, key.replace(/s$/, ""), key.replace(/es$/, ""), key.replace(/ies$/, "y"), `${key}s`, key.replace(/y$/, "ies"), bare.key,
    // Parmesan cheese is still Parmesan when the prompt only says food.
    norm(text.replace(/\s(cheese|film|fruit|movie|tree)s?\s*$/i, "")),
    // Mount Katmai is Katmai, quack quack is a quack, and a year on the end only says which one.
    norm(text.replace(/^\s*(mount|mt\.?|dame|sir)\s+/i, "")), norm(text.replace(/^\s*(\S{3,})(\s+\1)+\s*$/i, "$1")), norm(text.replace(/(\S)\s+\(?(19\d\d|20[0-2]\d)\)?\s*$/, "$1")),
  ];
  for (const [i, form] of forms.entries()) {
    const index = form ? names.findIndex((list) => list.some((name) => name.full.key === form)) : -1;
    if (index >= 0) return { kind: "hit", hit: hit(index) };
    if (!i && wrong.some((name) => name.full.key === key)) return refuse;
  }
  if (anyOrder && wrong.some((name) => name.anyOrder === anyOrder)) return refuse;

  // The same words another way round, then a surname, a first name, or an initial or title and a surname.
  const where = (ok: unknown, test: (name: Reading, a: string, b: string) => boolean) =>
    ok ? extra.flatMap((list, index) => (list.some((name) => test(name, name.full.words[0] ?? "", name.full.words.length === 2 ? name.full.words[1]! : "")) ? [index] : [])) : [];
  const people = PEOPLE.test(question.q);
  const alone = people && !last && key.length > 2;
  for (const found of [
    where(anyOrder, (name) => name.anyOrder === anyOrder),
    where(bare.key, (name) => name.bare.key === bare.key),
    where(alone, (_, __, b) => b === first),
    where(alone && question.q.includes("character"), (_, a, b) => !!b && a === first),
    // Erik Karlfeldt is Erik Axel Karlfeldt.
    where(people && last && !more, ({ full: { words } }) => words.length > 2 && words[0] === first && words.at(-1) === last),
    where(last && !more, (_, a, b) => !!b && (a[0] === first || (people && /^(dr|mrs?|ms|miss|sir|lord|lady|prof|professor|doctor|captain)$/.test(first!))) && sound(b) === sound(last!)),
  ]) {
    if (found.length === 1) return { kind: "hit", hit: hit(found[0]!) };
    if (found.length) return several;
  }

  const nearest = (list: Reading[]) => Math.min(...list.map((name) => Math.min(gap(typed, name, "full"), gap(typed, name, "bare"))));
  let closest = Infinity;
  let found: number[] = [];
  extra.forEach((list, index) => {
    const n = nearest(list);
    if (n === Infinity || n > closest) return;
    if (n < closest) found = [];
    closest = n;
    found.push(index);
  });
  if (found.length && nearest(wrong) < closest) return refuse;
  if (found.length === 1 && closest < ASK) return { kind: "hit", hit: hit(found[0]!) };
  if (found.length > 3) return several;
  if (found.length) return { kind: "unsure", hits: found.map(hit) };
  return { kind: "miss" };
}
