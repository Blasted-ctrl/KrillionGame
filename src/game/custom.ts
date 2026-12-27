import type { Question } from "../data/lists";
import { norm } from "./judge";
import type { CustomPack } from "./save";

export const LEAST_ANSWERS = 3;
/** As much as the answer box holds. */
const LONGEST = 60;

/** Answers as a player typed them: any kind of comma, blanks and repeats dropped. */
export function parseOwn(text: string): string[][] {
  const taken = new Set<string>();
  return text.split(/[,،，、\n]/).flatMap((entry) => {
    const names = entry.split("/").map((name) => name.trim().slice(0, LONGEST).trim()).filter((name) => {
      const fresh = name && !taken.has(norm(name));
      if (fresh) taken.add(norm(name));
      return fresh;
    });
    return names.length ? [names] : [];
  });
}

/** What a shared link carries: only the questions that are ready, as they were typed. */
export const finished = (questions: CustomPack["questions"]) => questions.filter((x) => playable({ questions: [x] }).length);

/** The questions in a pack that are finished enough to play. */
export const playable = ({ questions }: Pick<CustomPack, "questions">): Question[] =>
  questions.map(({ q, answers }) => ({ q: q.trim(), items: parseOwn(answers), wrong: [] })).filter((x) => x.q && x.items.length >= LEAST_ANSWERS);
