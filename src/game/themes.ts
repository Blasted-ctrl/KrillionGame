import type { Question } from "../data/lists";
import { shuffle } from "./days";

export interface Theme {
  id: string;
  name: string;
  about: string;
  packs: string[];
}

export const THEMES: Theme[] = [
  { id: "anime", name: "Anime", about: "Dragon Ball to Tokyo Ghoul", packs: ["anime-classic", "anime-new", "anime-dark", "anime-wide", "deep-tokyo-titan", "deep-dragonball-onepiece", "deep-jjk-slayer"] },
  { id: "games", name: "Video games", about: "Shooters, classics and Minecraft", packs: ["gaming", "games-wide", "online-games", "nintendo-minecraft"] },
  { id: "pokemon", name: "Pokémon", about: "Every generation", packs: ["pokemon"] },
  { id: "tv", name: "TV shows", about: "Friends to Squid Game", packs: ["tv-shows", "tv-cartoons", "tv-reality-kids"] },
  { id: "screen", name: "Films", about: "Oscar winners to monster movies", packs: ["movies", "film-stars"] },
  { id: "disney", name: "Disney and Pixar", about: "Villains, songs and sidekicks", packs: ["disney-pixar"] },
  { id: "heroes", name: "Marvel and DC", about: "Capes, villains and sidekicks", packs: ["superheroes"] },
  { id: "fantasy", name: "Fantasy worlds", about: "Star Wars, Hogwarts, Middle-earth", packs: ["fantasy-worlds"] },
  { id: "music", name: "Music", about: "Bands, rap, pop and musicals", packs: ["music", "pop-rap", "musicals-legends"] },
  { id: "football", name: "Football", about: "Clubs, players and World Cups", packs: ["football", "football-deep"] },
  { id: "sport", name: "All sport", about: "NBA to cheese rolling", packs: ["sport-usa", "sport-world", "sport-motors-fighting"] },
  { id: "countries", name: "Countries", about: "Cities, food and famous places", packs: ["countries-europe", "countries-asia-africa", "countries-americas"] },
  { id: "world", name: "Maps and flags", about: "Capitals, rivers and borders", packs: ["world", "places", "capitals-flags"] },
  { id: "food", name: "Food", about: "Anything you can eat or drink", packs: ["food", "world-food"] },
  { id: "animals", name: "Animals and plants", about: "Beasts, birds and beetles", packs: ["animals", "nature", "wild-things"] },
  { id: "science", name: "Science and space", about: "Stars, bones and big numbers", packs: ["science", "body-health", "space-earth"] },
  { id: "history", name: "History", about: "Rulers, wars and lost jobs", packs: ["history"] },
  { id: "people", name: "Famous people", about: "By name, job and nickname", packs: ["famous-people"] },
  { id: "words", name: "Words", about: "Wordplay and odd names", packs: ["words", "names-language", "dictionary", "word-games", "another-word"] },
  { id: "life", name: "Everyday life", about: "Pencil cases, jobs and brands", packs: ["everyday", "everyday-brands", "jobs-money", "things-that", "out-and-about", "doing-things"] },
  { id: "parties", name: "Parties and holidays", about: "Christmas, Halloween and birthdays", packs: ["parties"] },
  { id: "toys", name: "Toys and games", about: "Chess, Lego and the playground", packs: ["toys-games"] },
  { id: "tech", name: "Tech and transport", about: "Phones, cars and planes", packs: ["tech", "transport"] },
  { id: "internet", name: "The internet", about: "Memes, creators and dead apps", packs: ["internet"] },
  { id: "art", name: "Art and style", about: "Paintings, buildings and hats", packs: ["art-design"] },
  { id: "stories", name: "Myths and stories", about: "Gods, monsters and books", packs: ["myths", "books", "culture"] },
  { id: "silly", name: "Silly", about: "Sideways questions", packs: ["silly"] },
];

/** The themes a player chose. A theme with no tags listed means all of it. No themes means everything. */
export type Picks = Record<string, string[]>;

const files = import.meta.glob<{ default: Question[] }>("../data/packs/*.ts");

export const loadPack = async (id: string): Promise<Question[]> => ((await files[`../data/packs/${id}.ts`]?.())?.default ?? []).map((question) => ({ ...question, pack: id }));

export const loadTheme = async (theme: Theme) => (await Promise.all(theme.packs.map(loadPack))).flat();

export function tagsOf(questions: Question[]): [tag: string, count: number][] {
  const counts = new Map<string, number>();
  for (const { tag } of questions) if (tag) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  return [...counts].sort(([a], [b]) => a.localeCompare(b));
}

export function labelOf(picks: Picks): string {
  const chosen = THEMES.filter((theme) => picks[theme.id]);
  if (!chosen.length) return "Everything";
  const names = chosen.map((theme) => {
    const tags = picks[theme.id]!;
    return tags.length && tags.length < 3 ? tags.join(" and ") : theme.name;
  });
  return names.length > 2 ? `${names.slice(0, 2).join(", ")} and ${names.length - 2} more` : names.join(" and ");
}

/**
 * Takes turns between groups, so one big theme cannot crowd out a small one. Prompts in `seen`,
 * oldest first, only come back once a group has nothing new left.
 */
export function spread(groups: Question[][], count: number, rand: () => number, seen: string[] = []): Question[] {
  const last = new Map(seen.map((q, i) => [q, i]));
  const age = (question: Question) => last.get(question.q) ?? -1;
  const queues = shuffle(groups.filter((group) => group.length), rand).map((group) => shuffle(group, rand).sort((a, b) => age(b) - age(a)));
  const out: Question[] = [];
  while (out.length < count && queues.some((queue) => queue.length)) {
    for (const queue of queues) {
      const next = queue.pop();
      if (next && out.length < count) out.push(next);
    }
  }
  return out;
}

/** Enough for one dig. A narrower choice than that is topped up from the rest of its theme. */
const LEAST = 7;

export async function pickQuestions(picks: Picks, count: number, seen: string[] = []) {
  const chosen = THEMES.filter((theme) => picks[theme.id]);
  // Everything is a lot to download, so take one pack each from a handful of themes. Still a mix.
  const some = () => shuffle(THEMES, Math.random).slice(0, Math.min(count + 1, 10)).map((theme) => loadPack(shuffle(theme.packs, Math.random)[0]!));
  const others: Question[][] = [];
  const groups = await Promise.all(chosen.length ? chosen.map(async (theme) => {
    const questions = await loadTheme(theme);
    const wanted = questions.filter((x) => picks[theme.id]!.includes(x.tag ?? ""));
    if (!wanted.length) return questions;
    others.push(questions.filter((x) => !wanted.includes(x)));
    return wanted;
  }) : some());
  const out = spread(groups, count, Math.random, seen);
  return [...out, ...spread(others, Math.min(count, LEAST) - out.length, Math.random, seen)];
}
