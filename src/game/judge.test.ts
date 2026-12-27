import { expect, test } from "vitest";
import { list } from "../data/lists";
import { judge, tierAt } from "./judge";

const cheese = list("A cheese", "Cheddar, Brie, Gouda, Parmesan/Parmigiano, Cheshire, Stilton, Limburger, Casu martzu", "Chester");
const places = list("A country in Africa", "Egypt, Zambia, Gambia, Côte d'Ivoire/Ivory Coast");
const answer = (question: typeof cheese, text: string) => {
  const verdict = judge(question, text);
  return verdict.kind === "hit" ? verdict.hit.answer : verdict.kind;
};

test("accepts spelling slips, other names, plurals and the prompt's own noun", () => {
  expect(answer(cheese, "  the PARMEZAN ")).toBe("Parmesan");
  expect(answer(cheese, "cheshire cheese")).toBe("Cheshire");
  expect(answer(cheese, "bries")).toBe("Brie");
  expect(answer(places, "cote divoire")).toBe("Côte d'Ivoire");
});

test("asks when a slip could mean two answers", () => {
  expect(judge(places, "Xambia")).toMatchObject({ kind: "unsure", hits: [{ answer: "Zambia" }, { answer: "Gambia" }] });
});

test("rejects blanks, known wrong answers and strangers", () => {
  for (const text of ["", "  ", "cheese", "Chester", "Volvo"]) expect(answer(cheese, text)).toBe("miss");
});

test("the first answer is always the shallowest and the last is always the deepest", () => {
  expect(tierAt(cheese, 0)).toBe(0);
  expect(tierAt(cheese, 7)).toBe(5);
});

test("a different number is a different answer, never a typo", () => {
  const sequels = list("A sequel", "Water 7, Rocky II, Tetsujin 28, Final Fantasy VII");
  for (const text of ["Water 8", "Rocky III", "Tetsujin 29", "Final Fantasy VI"]) expect(answer(sequels, text)).toBe("miss");
  expect(answer(sequels, "Tetsujen 28")).toBe("Tetsujin 28");
});

test("forgives slips in short names and slips next to the prompt's own noun", () => {
  const dogs = list("A dog breed", "Labrador, Dalmatian, Pug, Akita, Borzoi");
  const gods = list("A figure from Greek myth", "Zeus, Hera, Ares, Hades");
  expect(answer(dogs, "Dalmation dog")).toBe("Dalmatian");
  expect(answer(gods, "Zues")).toBe("Zeus");
  expect(judge(gods, "Aries")).toMatchObject({ kind: "unsure", hits: [{ answer: "Ares" }] });
});

test("an initial is never read as a typo of somewhere else", () => {
  const korea = list("A country in Asia", "South Korea, Japan, North Korea, Sudan, South Sudan");
  expect(answer(korea, "N Korea")).toBe("North Korea");
  expect(answer(korea, "S Sudan")).toBe("South Sudan");
});

test("sequels can be written with words, digits or numerals, but never invented", () => {
  const films = list("A film with a sequel number", "Shrek, Shrek 2, Rocky IV, Toy Story 3");
  expect(answer(films, "shrek two")).toBe("Shrek 2");
  expect(answer(films, "Rocky 4")).toBe("Rocky IV");
  expect(answer(films, "Shrek Nine")).toBe("miss");
});

test("a title, a year or saying it twice changes nothing", () => {
  const peaks = list("A volcano", "Etna, Katmai, Vesuvius");
  const noises = list("A noise an animal makes", "Moo, Quack, Baa");
  const films = list("A haunted house film", "The Haunting, Psycho, Blade Runner 2049");
  const winners = list("A person who won a Nobel Prize", "Erik Axel Karlfeldt, Marie Curie, Pierre Curie");
  expect(answer(peaks, "Mount Katmai")).toBe("Katmai");
  expect(answer(noises, "quack quack")).toBe("Quack");
  expect(answer(films, "The Haunting 1963")).toBe("The Haunting");
  expect(answer(films, "Blade Runner")).toBe("miss");
  expect(answer(winners, "Erik Karlfeldt")).toBe("Erik Axel Karlfeldt");
});
