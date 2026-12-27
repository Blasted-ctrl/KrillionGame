// Everything that makes this game about digging lives here and in fx/. Change the theme here.

export const NAME = "Paydirt";
export const TAGLINE = "Dig for the answer nobody else would";

export interface Tier {
  name: string;
  points: number;
  color: string;
  /** Share of a question's list, from the obvious end, that lands in this tier or above. */
  upTo: number;
  critter: string;
  found: string;
  lines: string[];
}

export const TIERS: Tier[] = [
  { name: "Topsoil", points: 10, upTo: 0.06, color: "#c98a5a", critter: "worm", found: "Wendell the worm", lines: ["Everyone says that one.", "Barely scratched the grass.", "Wendell lives here. Wendell is not impressed."] },
  { name: "Clay", points: 20, upTo: 0.2, color: "#f0744e", critter: "beetle", found: "Bumble the beetle", lines: ["A popular pick.", "Sticky, but you got through.", "You and half the room."] },
  { name: "Copper", points: 35, upTo: 0.42, color: "#ffa14a", critter: "bat", found: "Nibs the bat", lines: ["Now that's worth hauling up.", "Good solid digging.", "Proper ore. Keep going."] },
  { name: "Silver", points: 55, upTo: 0.68, color: "#cfe3ee", critter: "newt", found: "Pewter the newt", lines: ["Shiny. Few people get here.", "That took some digging.", "Tuck is taking notes."] },
  { name: "Gold", points: 75, upTo: 0.9, color: "#ffd23e", critter: "snail", found: "Auric the snail", lines: ["Gold! Who even thinks of that?", "The good stuff.", "Tuck is doing a little dance."] },
  { name: "Motherlode", points: 100, upTo: 1, color: "#5ff0d2", critter: "dragon", found: "Ember the dragon", lines: ["You hit the motherlode.", "Nobody digs this deep. Except you.", "Ember has never had a visitor before."] },
];

export const LATE_LINES = ["The lamp went out first.", "Out of time down here.", "Shift's over on that one."];

export const RANKS: [min: number, name: string, line: string][] = [
  [0, "Lawn scuffer", "There's a whole planet under there."],
  [120, "Shoveller", "You've got a decent hole going."],
  [220, "Prospector", "You know where to look."],
  [330, "Vein hunter", "People should follow you around with a cart."],
  [450, "Ore whisperer", "The rocks tell you things."],
  [570, "Core dweller", "It's warm down here, isn't it?"],
];
export const rankFor = (score: number) => RANKS.findLast(([min]) => score >= min)!;

/** True things found at that many metres down, one metre per point. */
export const FACTS: [depth: number, text: string][] = [
  [20, "the Paris Catacombs"],
  [58, "London's deepest Tube platforms, Hampstead"],
  [93, "the Statue of Liberty would fit in this hole"],
  [105, "Arsenalna metro station, Kyiv"],
  [120, "the deepest tree roots ever found, a wild fig"],
  [139, "you could bury the Great Pyramid"],
  [240, "the Big Hole in Kimberley, dug by hand"],
  [327, "the bottom of the Wieliczka salt mine"],
  [392, "Woodingdean Well, the deepest dug by hand"],
  [443, "the Empire State Building, antenna and all"],
  [525, "the Mir diamond mine"],
  [632, "Shanghai Tower, upside down"],
  [700, "where 33 Chilean miners waited 69 days"],
];

export interface Hat {
  id: string;
  name: string;
  how: string;
  unlocked: (s: { bestStreak: number; best: number; motherlodes: number; wins: number; trips: number }) => boolean;
}

export const HATS: Hat[] = [
  { id: "lamp", name: "Head torch", how: "Standard issue", unlocked: () => true },
  { id: "helmet", name: "Hard hat", how: "Beat a friend at Short Fuse", unlocked: (s) => s.wins >= 1 },
  { id: "party", name: "Party hat", how: "3 day streak", unlocked: (s) => s.bestStreak >= 3 },
  { id: "cowboy", name: "Cowboy hat", how: "7 day streak", unlocked: (s) => s.bestStreak >= 7 },
  { id: "viking", name: "Viking helm", how: "14 day streak", unlocked: (s) => s.bestStreak >= 14 },
  { id: "crown", name: "Crown", how: "30 day streak", unlocked: (s) => s.bestStreak >= 30 },
  { id: "top", name: "Top hat", how: "Score 400 in one dig", unlocked: (s) => s.best >= 400 },
  { id: "wizard", name: "Wizard hat", how: "Strike a motherlode", unlocked: (s) => s.motherlodes >= 1 },
  { id: "gold", name: "Gold hard hat", how: "Strike 10 motherlodes", unlocked: (s) => s.motherlodes >= 10 },
  { id: "bone", name: "Rex skull", how: "Finish a Way Back trip", unlocked: (s) => s.trips >= 1 },
];

/** Lamp colours, earned by level. */
export const LAMPS: { level: number; name: string; color: string }[] = [
  { level: 1, name: "Candle", color: "#ffd678" },
  { level: 3, name: "Ember", color: "#ff8a5a" },
  { level: 6, name: "Glow-worm", color: "#9be86a" },
  { level: 10, name: "Deep sea", color: "#5fd8f0" },
  { level: 15, name: "Rose quartz", color: "#ff9ac0" },
  { level: 25, name: "Motherlode", color: "#5ff0d2" },
];

export interface Era {
  tag: string;
  name: string;
  line: string;
}

/** The Way Back event: one question from each stop, newest first. The tags match the way-back pack. */
export const ERAS: Era[] = [
  { tag: "2000s", name: "The 2000s", line: "Flip phones at the ready" },
  { tag: "90s", name: "The 90s", line: "Be kind, rewind" },
  { tag: "80s", name: "The 80s", line: "Insert coin" },
  { tag: "Swinging sixties and seventies", name: "The 60s and 70s", line: "Mind the lava lamp" },
  { tag: "Victorians", name: "Victorian times", line: "Steam, soot and moustaches" },
  { tag: "Castles and knights", name: "Castles and knights", line: "Watch the moat" },
  { tag: "Ancient Rome and Greece", name: "Rome and Greece", line: "Togas are optional" },
  { tag: "Ancient Egypt", name: "Ancient Egypt", line: "Do not wake anybody" },
  { tag: "Ice Age", name: "The Ice Age", line: "Wrap up warm" },
  { tag: "Dinosaurs", name: "Dinosaurs", line: "Walk softly" },
];
