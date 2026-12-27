import { expect, test, vi } from "vitest";
import { list } from "../data/lists";
import { playable } from "./custom";
import { judge } from "./judge";
import { challengeLink, packLink, readLink, type Challenge } from "./links";
import { spread } from "./themes";

vi.stubGlobal("location", { origin: "https://x.test", pathname: "/" });
const hashOf = (link: string) => link.slice(link.indexOf("#"));
const dig: Challenge = { name: "Zoë", day: 3, refs: [["food", "A cheese"]], tiers: [4] };
const ours = { id: "1", name: "Ours", questions: [{ q: "A place", answers: "Here, There, Nowhere" }] };

test("reads a challenge, a pack and a room code", async () => {
  expect(await readLink(hashOf(await challengeLink(dig)))).toEqual({ challenge: dig });
  expect(await readLink(`${hashOf(await challengeLink(dig))}).`)).toEqual({ challenge: dig });
  expect(await readLink(hashOf(await packLink(ours)))).toEqual({ pack: { name: "Ours", questions: ours.questions } });
  expect(await readLink("#fuse=abCD")).toEqual({ room: "ABCD" });
});

test("ignores links somebody has tampered with", async () => {
  const bad = [{ ...dig, tiers: [9] }, { ...dig, tiers: [] }, { ...dig, name: 4 }, { ...dig, refs: [], tiers: [] }] as Challenge[];
  for (const value of bad) expect(await readLink(hashOf(await challengeLink(value)))).toBeNull();
  const unfinished = await packLink({ ...ours, questions: [{ q: "A place", answers: "Here" }] });
  for (const hash of ["", "#dig=%%%", "#dig=abc", "#fuse=toolong", hashOf(unfinished)]) expect(await readLink(hash)).toBeNull();
});

test("your own packs take any comma, drop repeats and allow emoji", () => {
  const [question] = playable({ questions: [{ q: "Lunch", answers: "🍕، شاورما، pizza, Pizza , ,Mum/ Mom" }] });
  expect(question!.items).toEqual([["🍕"], ["شاورما"], ["pizza"], ["Mum", "Mom"]]);
  expect(judge(question!, "🍕")).toMatchObject({ kind: "hit" });
});

test("questions you have just seen come back last", () => {
  const all = ["a", "b", "c", "d"].map((q) => list(q, "x, y"));
  const order = spread([all], 4, Math.random, ["b", "d"]).map((x) => x.q);
  expect(order.slice(2)).toEqual(["b", "d"]);
});
