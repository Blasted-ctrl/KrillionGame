import type { DataConnection, Peer } from "peerjs";
import type { Question } from "../data/lists";
import { labelOf, pickQuestions, type Picks } from "../game/themes";
import { shuffle } from "../game/days";
import { getSave, newId } from "../game/save";
import { HATS } from "../theme";
import { Fuse, type FuseView, type Seat } from "./fuse";

export const MAX_SEATS = 8;
export const REACTIONS = ["Ooh", "Ha", "No way", "Hurry up", "Phew", "Good one"];
/** Goes up whenever what the host sends changes, so old and new versions never meet. */
const PREFIX = "paydirt-fuse-2-";
/** What the game calls you and people who left. */
const RESERVED = ["you", "someone"];
// No letters that look or sound alike when somebody reads the code out.
const CODE = "ABCDEFGHJKMNPQRSTUVWXYZ";
const ROBOTS = ["Rusty", "Sprocket", "Clank", "Bolt", "Gizmo", "Widget", "Cog"];

export interface RoomView {
  code: string;
  host: string;
  seats: Seat[];
  theme: string;
  loading: boolean;
  /** Id of the custom pack in play, if any. */
  pack: string;
  trouble: string;
  game: FuseView | null;
  reaction: { from: string; text: string; n: number } | null;
  /** Games won in this room, by seat. */
  wins: Record<string, number>;
}

type Action =
  | { t: "hello"; name: string; hat: string; key: string }
  | { t: "bye" }
  | { t: "answer"; text: string }
  | { t: "aim"; id: string }
  | { t: "react"; n: number };

export interface Room {
  me: string;
  isHost: boolean;
  /** Everyone is round one screen, so whoever holds the stick is "me". */
  shared: boolean;
  view: () => RoomView;
  subscribe: (listener: () => void) => () => void;
  send: (action: Action) => void;
  leave: () => void;
  start?: () => void;
  setPicks?: (picks: Picks) => void;
  /** Plays somebody's own questions instead of the themes. */
  setPack?: (id: string, name: string, questions: Question[]) => void;
  addRobot?: () => void;
  removeSeat?: (id: string) => void;
}

const text = (value: unknown, max: number) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);

/** The one copy of the game that counts. It lives in the host's browser. */
class Host implements Room {
  me = "host";
  isHost = true;
  private seats: Seat[];
  private picks: Picks = {};
  private pack: { id: string; name: string; questions: Question[] } | null = null;
  private loading = false;
  private trouble = "";
  private fuse: Fuse | null = null;
  private reaction: RoomView["reaction"] = null;
  private wins: RoomView["wins"] = {};
  private counted: FuseView["event"] = null;
  private current!: RoomView;
  private listeners = new Set<() => void>();
  onChange: (view: RoomView) => void = () => {};
  onLeave: () => void = () => {};
  onRemove: (id: string) => void = () => {};

  constructor(private code: string, seats: Seat[], public shared: boolean) {
    this.seats = seats;
    this.refresh();
  }

  view = () => this.current;
  has = (id: string) => this.seats.some((seat) => seat.id === id);
  playing = () => Boolean(this.fuse && this.fuse.view().phase !== "over");

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };

  send = (action: Action) => this.receive(this.shared ? this.fuse?.view().holder ?? this.me : this.me, action);

  receive(from: string, action: Action) {
    if (action.t === "answer") this.fuse?.answer(from, text(action.text, 60));
    if (action.t === "aim") this.fuse?.aim(from, String(action.id));
    if (action.t === "react" && Number.isInteger(action.n) && REACTIONS[action.n]) {
      this.reaction = { from, text: REACTIONS[action.n]!, n: (this.reaction?.n ?? 0) + 1 };
      this.refresh();
    }
  }

  /** False when the room is full. */
  sit(seat: Seat): boolean {
    if (this.seats.some((x) => x.id === seat.id)) return true;
    if (this.seats.length >= MAX_SEATS) return false;
    const taken = [...RESERVED, ...this.seats.map((x) => x.name.toLowerCase())];
    const name = seat.name || "Digger";
    let unique = name;
    for (let n = 2; taken.includes(unique.toLowerCase()); n++) unique = `${name} ${n}`;
    const hat = HATS.some((x) => x.id === seat.hat) ? seat.hat : "lamp";
    this.seats = [...this.seats, { ...seat, name: unique, hat }];
    this.refresh();
    return true;
  }

  removeSeat = (id: string) => {
    this.seats = this.seats.filter((seat) => seat.id !== id);
    this.fuse?.leave(id);
    this.onRemove(id);
    this.refresh();
  };

  addRobot = () => {
    const name = ROBOTS.find((robot) => !this.has(`robot-${robot}`));
    if (name) this.sit({ id: `robot-${name}`, name, hat: ["cowboy", "party", "viking", "top", "wizard", "crown", "bone"][this.seats.length % 7]!, bot: true });
  };

  setPicks = (picks: Picks) => {
    this.picks = picks;
    this.pack = null;
    this.refresh();
  };

  setPack = (id: string, name: string, questions: Question[]) => {
    this.pack = { id, name, questions };
    this.refresh();
  };

  start = async () => {
    if (this.loading || this.seats.length < 2) return;
    this.loading = true;
    this.trouble = "";
    this.refresh();
    let questions: Question[] = [];
    try {
      questions = this.pack ? shuffle(this.pack.questions, Math.random) : await pickQuestions(this.picks, 40, getSave().seen);
    } catch {
      // Offline, most likely. The room stays open so the host can try again.
    }
    this.loading = false;
    if (!questions.length) {
      this.trouble = "Those questions didn't load. Check your connection, or reload the page to get the latest version.";
      return this.refresh();
    }
    this.fuse?.stop();
    this.fuse = this.seats.length > 1 ? new Fuse(this.seats, questions, () => this.moved(), Math.random, this.shared) : null;
    this.refresh();
  };

  leave = () => {
    this.seats = [];
    this.fuse?.stop();
    this.onLeave();
  };

  private moved() {
    // The first change comes while the game is still being built.
    const event = this.fuse?.view().event;
    if (event?.kind === "over" && event !== this.counted) {
      this.counted = event;
      if (event.winner) this.wins = { ...this.wins, [event.winner]: (this.wins[event.winner] ?? 0) + 1 };
    }
    this.refresh();
  }

  private refresh() {
    this.current = {
      code: this.code, host: this.me, seats: this.seats, theme: this.pack?.name ?? labelOf(this.picks), loading: this.loading,
      pack: this.pack?.id ?? "", trouble: this.trouble,
      game: this.fuse?.view() ?? null, reaction: this.reaction, wins: this.wins,
    };
    this.listeners.forEach((listener) => listener());
    this.onChange(this.current);
  }
}

export const sharedRoom = (names: string[]): Room =>
  new Host("", names.map((name, i) => ({ id: i ? `p${i}` : "host", name, hat: ["lamp", "cowboy", "party", "viking", "crown", "top", "wizard", "bone"][i]! })), true);

export function robotRoom(name: string, hat: string): Room {
  const host = new Host("", [{ id: "host", name: name || "You", hat }], false);
  for (let i = 0; i < 3; i++) host.addRobot();
  return host;
}

async function connect(id?: string): Promise<Peer> {
  const { Peer } = await import("peerjs").catch(() => {
    throw new Error("Couldn't connect. Check your connection, or refresh the page.");
  });
  return new Promise((resolve, reject) => {
    const peer = id ? new Peer(id) : new Peer();
    const failed = (error: Error) => {
      peer.destroy();
      reject(error);
    };
    peer.once("error", failed);
    peer.once("open", () => {
      // From here on a lost matchmaking server must not end the game.
      peer.off("error", failed);
      resolve(peer);
    });
  });
}

/** A browser that dies says no goodbye, and the library never notices. This does, after about 20 seconds. */
const watch = (link: DataConnection, lost: () => void) =>
  link.peerConnection.addEventListener("connectionstatechange", () => link.peerConnection.connectionState === "failed" && lost());

/** How long a player who dropped out of a game can come back to the same seat. */
const HOLD_MS = 20000;

export async function hostRoom(name: string, hat: string): Promise<Room> {
  const code = Array.from({ length: 4 }, () => CODE[Math.floor(Math.random() * CODE.length)]).join("");
  const peer = await connect(PREFIX + code);
  const host = new Host(code, [{ id: "host", name: RESERVED.includes(name.trim().toLowerCase()) ? "Digger" : name || "Digger", hat }], false);
  /** Seat ids are made here, never taken from a guest, or somebody could ask for the host's. */
  const links = new Map<DataConnection, string>();
  const keys = new Map<string, string>();
  const held = new Map<string, ReturnType<typeof setTimeout>>();
  const linkTo = (id: string) => [...links].find(([, seat]) => seat === id)?.[0];
  let guests = 0;

  peer.on("connection", (link) => {
    const last = { react: 0, other: 0 };
    link.on("open", () => watch(link, () => link.close()));
    link.on("data", (data) => {
      const action = data as Action;
      if (typeof action !== "object" || !action) return;
      const id = links.get(link);
      if (action.t !== "hello") {
        if (!id) return;
        if (action.t === "bye") return host.removeSeat(id);
        // Nobody types this fast, and every message redraws every screen.
        const clock = action.t === "react" ? "react" : "other";
        if (Date.now() - last[clock] < (clock === "react" ? 300 : 100)) return;
        last[clock] = Date.now();
        return host.receive(id, action);
      }
      if (id) return;
      const key = text(action.key, 40);
      const old = keys.get(key);
      if (key && old && host.has(old)) {
        const before = linkTo(old);
        if (before) links.delete(before);
        before?.close();
        clearTimeout(held.get(old));
        held.delete(old);
        links.set(link, old);
        void link.send({ you: old });
        return void link.send(host.view());
      }
      const [name, hat] = [text(action.name, 14), text(action.hat, 12)];
      const seat = `guest-${++guests}`;
      void link.send({ you: seat });
      links.set(link, seat);
      if (host.sit({ id: seat, name, hat })) return void keys.set(key, seat);
      links.delete(link);
      void link.send({ full: true });
    });
    link.on("close", () => {
      const id = links.get(link);
      links.delete(link);
      if (!id) return;
      if (host.playing()) held.set(id, setTimeout(() => host.removeSeat(id), HOLD_MS));
      else host.removeSeat(id);
    });
  });
  // The matchmaking server can drop without hurting the game, but new friends need it.
  peer.on("disconnected", () => setTimeout(() => peer.destroyed || !peer.disconnected || peer.reconnect(), 2000));

  host.onChange = (view) => links.forEach((_, link) => void link.send(view));
  host.onLeave = () => {
    held.forEach(clearTimeout);
    peer.destroy();
  };
  host.onRemove = (id) => {
    const link = linkTo(id);
    clearTimeout(held.get(id));
    held.delete(id);
    if (!link) return;
    links.delete(link);
    void link.send({ removed: true });
    link.close();
  };
  return host;
}

const MEMO = "paydirt-room";
/** The room this tab was in when it was refreshed, and the key to the seat there. */
export function lastRoom(): { code: string; key: string } | null {
  try {
    return JSON.parse(sessionStorage.getItem(MEMO) ?? "null");
  } catch {
    return null;
  }
}
function remember(room: { code: string; key: string } | null) {
  try {
    if (room) sessionStorage.setItem(MEMO, JSON.stringify(room));
    else sessionStorage.removeItem(MEMO);
  } catch {
    // Storage is blocked, so a refresh means joining again.
  }
}
export const forgetRoom = () => remember(null);

export async function joinRoom(code: string, name: string, hat: string, closed: (why: string) => void): Promise<Room> {
  const peer = await connect();
  const before = lastRoom();
  const key = before?.code === code ? before.key : newId();
  const link = peer.connect(PREFIX + code.toUpperCase(), { reliable: true });
  let me = "";
  let current: RoomView | null = null;
  let left = false;
  const listeners = new Set<() => void>();
  const end = (why: string) => {
    if (left) return;
    left = true;
    peer.destroy();
    closed(why);
  };

  return new Promise((resolve, reject) => {
    const fail = (why: string) => {
      left = true;
      forgetRoom();
      peer.destroy();
      reject(new Error(why));
    };
    const slow = setTimeout(() => fail("Couldn't reach that room. Check the code, or try another network."), 12000);
    peer.on("error", (error) => {
      if (current) return;
      clearTimeout(slow);
      fail(error.type === "peer-unavailable" ? "No room with that code. If it's right, ask your friend to refresh their page." : "Couldn't connect. Try again in a moment.");
    });
    link.on("open", () => {
      watch(link, () => end("Lost the connection to the host"));
      void link.send({ t: "hello", name, hat, key });
    });
    link.on("close", () => end("The host closed the room"));
    link.on("data", (data) => {
      const { full, removed, you } = data as { full?: boolean; removed?: boolean; you?: string };
      if (you) return void (me = you);
      if (removed) {
        forgetRoom();
        return end("The host removed you from the room");
      }
      if (full) {
        clearTimeout(slow);
        return fail("That room is full");
      }
      const first = !current;
      current = data as RoomView;
      listeners.forEach((listener) => listener());
      if (!first) return;
      clearTimeout(slow);
      remember({ code, key });
      resolve({
        me, isHost: false, shared: false,
        view: () => current!,
        subscribe: (listener) => {
          listeners.add(listener);
          return () => void listeners.delete(listener);
        },
        send: (action) => void link.send(action),
        leave: () => {
          if (left) return;
          left = true;
          forgetRoom();
          void link.send({ t: "bye" });
          // Long enough for the goodbye to get out.
          setTimeout(() => peer.destroy(), 300);
        },
      });
    });
  });
}
