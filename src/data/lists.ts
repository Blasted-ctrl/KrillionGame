// Every list runs from the most obvious answer to the most obscure: position sets the
// score. "/" separates accepted spellings; the first one is what players see.
export interface Question {
  q: string;
  items: string[][];
  /** Real things that are not answers, so they are never forgiven as typos. */
  wrong: string[];
  /** What it is about within its theme, such as a show, so players can filter by it. */
  tag?: string;
  pack?: string;
}

export const parse = (text: string): string[][] =>
  text.trim().split(/\s*[,\n]\s*/).filter(Boolean).map((entry) => entry.split("/"));

export const list = (q: string, text: string, wrong = "", tag = ""): Question => ({
  q,
  items: parse(text),
  wrong: parse(wrong).flat(),
  tag,
});
