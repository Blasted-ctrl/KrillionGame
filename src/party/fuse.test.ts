import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { list } from "../data/lists";
import { Fuse, lampsFor, type Seat } from "./fuse";

const letters = "alpha, bravo, charlie, delta, echo, foxtrot, golf, hotel, india, juliet, kilo, lima, mike, november, oscar, papa, quebec, romeo, sierra, tango";
const questions = [list("A code word", letters)];
const seat = (id: string, bot = false): Seat => ({ id, name: id, hat: "lamp", bot });
const start = (...seats: Seat[]) => new Fuse(seats, questions, () => {}, () => 0.5);
const player = (fuse: Fuse, id: string) => fuse.view().players.find((x) => x.id === id)!;

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

test("a right answer passes the stick on, and it cannot be used twice", () => {
  const fuse = start(seat("a"), seat("b"));
  vi.advanceTimersByTime(3300);
  const first = fuse.view().holder;
  fuse.answer(first === "a" ? "b" : "a", "alpha");
  expect(fuse.view().holder).toBe(first);
  fuse.answer(first, "alpha");
  const second = fuse.view().holder;
  expect(second).not.toBe(first);
  fuse.answer(second, "alpha");
  expect(fuse.view()).toMatchObject({ holder: second, event: { kind: "miss" } });
});

test("a silver answer lets you choose who catches it", () => {
  const fuse = start(seat("a"), seat("b"), seat("c"));
  vi.advanceTimersByTime(3300);
  const from = fuse.view().holder;
  const others = ["a", "b", "c"].filter((id) => id !== from);
  for (const target of others) {
    const game = start(seat("a"), seat("b"), seat("c"));
    vi.advanceTimersByTime(3300);
    game.answer(from, "juliet");
    expect(game.view().phase).toBe("aim");
    game.aim(from, target);
    expect(game.view().holder).toBe(target);
  }
});

test("the deepest answer earns a hard hat, which takes one blast", () => {
  const fuse = start(seat("a"), seat("b"));
  vi.advanceTimersByTime(3300);
  const lucky = fuse.view().holder;
  fuse.answer(lucky, "tango");
  expect(player(fuse, lucky).hardHat).toBe(true);
  fuse.answer(fuse.view().holder, "alpha");
  expect(fuse.view().holder).toBe(lucky);
  vi.advanceTimersByTime(40000 - 3300 - 2000);
  expect(player(fuse, lucky)).toMatchObject({ lamps: lampsFor(2), hardHat: false });
});

test("holding it when it blows costs a lamp, and the last one lit wins", () => {
  const fuse = start(seat("a"), seat("b"));
  vi.advanceTimersByTime(200000);
  const { phase, event, players } = fuse.view();
  expect(phase).toBe("over");
  expect(event).toMatchObject({ kind: "over", winner: players.find((x) => x.lamps > 0)!.id });
});

test("robots play a whole game without help", () => {
  const fuse = start(seat("a", true), seat("b", true), seat("c", true));
  vi.advanceTimersByTime(15 * 60000);
  expect(fuse.view().phase).toBe("over");
});

test("leaving hands the stick on, and one player left ends the game", () => {
  const fuse = start(seat("a"), seat("b"), seat("c"));
  vi.advanceTimersByTime(3300);
  const gone = fuse.view().holder;
  fuse.leave(gone);
  expect(fuse.view().holder).not.toBe(gone);
  fuse.leave(fuse.view().holder);
  expect(fuse.view().phase).toBe("over");
});

test("the stick always goes off, even when a timer fires early or the burn is not a whole number", () => {
  for (const roll of [0.1234567, 0.30750007, 0.987654321]) {
    const fuse = new Fuse([seat("a"), seat("b")], questions, () => {}, () => roll);
    vi.advanceTimersByTime(300000);
    expect(fuse.view().phase).toBe("over");
  }
});

test("nobody is blown up while choosing who catches it", () => {
  const fuse = start(seat("a"), seat("b"), seat("c"));
  vi.advanceTimersByTime(3200 + 27000);
  fuse.answer(fuse.view().holder, "tango");
  vi.advanceTimersByTime(3000);
  expect(fuse.view().phase).toBe("aim");
});

test("saying every answer ends the stick without a blast", () => {
  const fuse = new Fuse([seat("a"), seat("b")], [list("One of three", "one, two, three")], () => {}, () => 0.5);
  vi.advanceTimersByTime(3300);
  for (const word of ["one", "two", "three"]) fuse.answer(fuse.view().holder, word);
  expect(fuse.view().phase).toBe("clear");
  vi.advanceTimersByTime(2700);
  expect(fuse.view()).toMatchObject({ phase: "ready", used: [] });
  expect(fuse.view().players.every((x) => x.lamps === lampsFor(2))).toBe(true);
});

test("the game ends once only robots are left", () => {
  const fuse = start(seat("a"), seat("b", true), seat("c", true));
  fuse.leave("a");
  expect(fuse.view()).toMatchObject({ phase: "over", event: { kind: "over" } });
});

test("a shared phone keeps the order people are sitting in", () => {
  const names = ["a", "b", "c", "d"];
  const fuse = new Fuse(names.map((x) => seat(x)), questions, () => {}, Math.random, true);
  expect(fuse.view().players.map((x) => x.id)).toEqual(names);
});

test("whoever catches it gets time to answer", () => {
  const fuse = start(seat("a"), seat("b"));
  vi.advanceTimersByTime(3200 + 27400);
  fuse.answer(fuse.view().holder, "alpha");
  vi.advanceTimersByTime(2300);
  expect(fuse.view().phase).toBe("lit");
  vi.advanceTimersByTime(400);
  expect(fuse.view().phase).toBe("boom");
});

test("somebody else starts after a blast, and the game remembers the highlights", () => {
  const fuse = start(seat("a"), seat("b"), seat("c"));
  vi.advanceTimersByTime(3300);
  const first = fuse.view().holder;
  fuse.answer(first, "alpha");
  const hit = fuse.view().holder;
  vi.advanceTimersByTime(33000);
  expect(player(fuse, hit).blasts).toBe(1);
  expect(player(fuse, first).throws).toBe(1);
  expect(fuse.view().best).toMatchObject({ by: first, answer: "alpha" });
  expect(fuse.view().holder).not.toBe(hit);
});

test("when the holder leaves, the next player gets a fair turn and is asked for an answer", () => {
  const again = start(seat("a"), seat("b"), seat("c"));
  vi.advanceTimersByTime(3300);
  const holder = again.view().holder;
  again.answer(holder, "juliet");
  expect(again.view().phase).toBe("aim");
  again.leave(holder);
  expect(again.view()).toMatchObject({ phase: "lit", event: { kind: "lit" } });
  vi.advanceTimersByTime(2000);
  expect(again.view().phase).toBe("lit");
});

test("a blast is only announced once", () => {
  const fuse = start(seat("a"), seat("b"), seat("c"));
  while (fuse.view().phase !== "boom") vi.advanceTimersByTime(50);
  while (fuse.view().phase === "boom") vi.advanceTimersByTime(50);
  expect(fuse.view().event).toBeNull();
});
