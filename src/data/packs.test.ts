import { expect, test } from "vitest";
import { norm } from "../game/judge";
import { THEMES } from "../game/themes";
import type { Question } from "./lists";
import schedule from "./schedule.json";

const packs = import.meta.glob<{ default: Question[] }>("./packs/*.ts");

for (const [path, load] of Object.entries(packs)) {
  const id = path.replace("./packs/", "").replace(".ts", "");

  test(`pack ${id}`, async () => {
    const { default: questions } = await load();
    const problems: string[] = [];
    if (new Set(questions.map((x) => norm(x.q))).size < questions.length) problems.push("two prompts are the same");
    for (const { q, items, wrong } of questions) {
      if (items.length < 12) problems.push(`${q}: only ${items.length} answers`);
      const owner = new Map<string, number>();
      items.forEach((names, index) => {
        for (const key of new Set(names.map(norm))) {
          if (!key) problems.push(`${q}: "${names[0]}" has an empty spelling`);
          else if (owner.has(key)) problems.push(`${q}: "${names[0]}" clashes with "${items[owner.get(key)!]![0]}"`);
          else owner.set(key, index);
        }
      });
      for (const name of wrong) if (owner.has(norm(name))) problems.push(`${q}: "${name}" is both right and wrong`);
    }
    expect(problems).toEqual([]);
  });
}

test("every day in the schedule asks questions that exist", async () => {
  const missing: string[] = [];
  for (const [pack, prompt] of (schedule as [string, string][][]).flat()) {
    const { default: questions } = await packs[`./packs/${pack}.ts`]!();
    if (!questions.some((x) => x.q === prompt)) missing.push(`${pack}: ${prompt}`);
  }
  expect(missing).toEqual([]);
});

test("every pack belongs to a theme, and every theme has its packs", () => {
  const used = [...THEMES.flatMap((theme) => theme.packs), "way-back"].map((id) => `./packs/${id}.ts`);
  expect(used.sort()).toEqual(Object.keys(packs).sort());
});
