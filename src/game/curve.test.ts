import { expect, test } from "vitest";
import { beats, bell } from "./curve";

test("a better score never beats fewer digs", () => {
  const all = Array.from({ length: 141 }, (_, i) => beats(i / 140));
  expect(all).toEqual([...all].sort((a, b) => a - b));
  expect([all[0], all.at(-1)]).toEqual([1, 99]);
});

test("the middle of the hill beats about half", () => {
  const top = Array.from({ length: 101 }, (_, i) => i / 100).reduce((a, b) => (bell(b) > bell(a) ? b : a));
  expect(Math.abs(beats(top) - 50)).toBeLessThan(5);
});
