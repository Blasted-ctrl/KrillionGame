import { useEffect, useRef, useState } from "react";
import { sound } from "../fx/sound";
import { today } from "../game/days";
import { dailyDig, freeDig, pastDig, raceDig, type Dig } from "../game/deal";
import { isLink, readLink, type Challenge } from "../game/links";
import { finished } from "../game/custom";
import { addChallenge, dropChallenge, getSave, newId, update } from "../game/save";
import type { Picks } from "../game/themes";
import { lastRoom } from "../party/room";
import { Album } from "./Album";
import { Archive } from "./Archive";
import { mayLeave } from "./bits";
import { DigScreen } from "./DigScreen";
import { Home } from "./Home";
import { Packs } from "./Packs";
import { Party } from "./Party";
import { Settings } from "./Settings";
import { StageProvider } from "./Stage";
import { ThemeScreen } from "./Themes";

export type Place =
  | { at: "home" | "themes" | "album" | "archive" | "packs" }
  | { at: "party"; code?: string; back?: boolean; run?: number }
  | { at: "dig"; dig: Dig; run: number };

export interface Go {
  to: (place: Place) => void;
  home: () => void;
  daily: (day?: number) => void;
  free: (picks: Picks) => void;
  past: () => void;
  dig: (dig: Dig) => void;
  race: (challenge: Challenge) => void;
}

const DEEP = { deep: true };

export function App() {
  const [place, setPlace] = useState<Place>({ at: "home" });
  const [settings, setSettings] = useState(false);
  const [notice, setNotice] = useState("");
  const runs = useRef(0);
  const here = useRef(place);
  here.current = place;

  /** The dig being fetched. Zero when there is none, so a second tap or a slow line changes nothing. */
  const fetching = useRef(0);

  const move = (next: Place) => {
    fetching.current = 0;
    setNotice("");
    // One step of history, so the phone's Back button returns to the surface.
    if (next.at !== "home" && here.current.at === "home") history.pushState(DEEP, "");
    setPlace(next);
  };
  const open = async (make: () => Promise<Dig>) => {
    if (fetching.current) return "busy";
    const mine = fetching.current = ++runs.current;
    const slow = setTimeout(() => fetching.current === mine && setNotice("Fetching questions"), 300);
    let dig: Dig | null = null;
    try {
      dig = await make();
    } catch {
      // Handled below, unless the player has already gone somewhere else.
    }
    clearTimeout(slow);
    if (fetching.current !== mine) return "busy";
    fetching.current = 0;
    if (dig?.questions.length) {
      move({ at: "dig", dig, run: mine });
      return "open";
    }
    setNotice(dig ? "No questions there yet. Pick another theme." : "Those questions didn't load. Check your connection, or reload the page to get the latest version.");
    return dig ? "empty" : "failed";
  };

  const go: Go = {
    to: move,
    home: () => {
      if (history.state?.deep) history.back();
      else if (mayLeave()) move({ at: "home" });
    },
    daily: (day = today()) => {
      const friend = getSave().challenges.find((x) => x.day === day);
      if (friend) go.race(friend);
      else void open(() => dailyDig(day));
    },
    free: (picks) => void open(() => freeDig(picks)),
    past: () => void open(pastDig),
    dig: (dig) => void open(async () => dig),
    race: async (friend) => {
      // A day you can still play, or already have, is shown as itself with the friend alongside.
      const played = getSave().digs[friend.day];
      const result = await open(() => raceDig(friend, friend.day > 0 && friend.day <= today()));
      if (result === "empty") setNotice("Those questions have been taken out of the game.");
      if (result === "empty" || (played && result === "open")) dropChallenge(friend);
    },
  };

  useEffect(() => {
    const read = async () => {
      const { hash } = location;
      if (!isLink(hash)) {
        // A refresh in the middle of a game goes back to the same seat.
        const room = here.current.at === "home" && lastRoom();
        if (room) move({ at: "party", code: room.code, back: true });
        return;
      }
      history.replaceState(null, "", location.pathname + location.search);
      const link = await readLink(hash);
      if (!link) return setNotice("That link is broken or cut off. Ask for it again.");
      const { at } = here.current;
      const busy = at === "dig" || at === "party";
      if ("room" in link) {
        const free = at === "dig" ? confirm(`Leave this and join room ${link.room}?`) : mayLeave();
        if (free) move({ at: "party", code: link.room, run: ++runs.current });
      } else if ("challenge" in link) {
        addChallenge(link.challenge);
        if (at !== "home") setNotice(`${link.challenge.name}'s dig is waiting at the surface`);
      } else {
        const { packs } = getSave();
        const same = packs.some((x) => x.name === link.pack.name && JSON.stringify(finished(x.questions)) === JSON.stringify(link.pack.questions));
        if (!same && !confirm(`Add ${link.pack.name} to your packs?`)) return;
        if (!same) update({ packs: [...packs, { ...link.pack, id: newId() }] });
        if (!busy) move({ at: "packs" });
        if (busy || getSave().draft) setNotice(`${link.pack.name} is in your packs`);
      }
    };
    const back = () => {
      // Pasting a link into the address bar fires this too.
      if (here.current.at === "home" || isLink(location.hash)) return;
      if (mayLeave()) move({ at: "home" });
      else history.pushState(DEEP, "");
    };
    const wake = () => sound.wake();
    const unsaved = () => setNotice("Your browser won't save your progress. It will be gone when you close this page.");
    addEventListener("unsaved", unsaved);
    history.replaceState(null, "");
    void read();
    addEventListener("hashchange", read);
    addEventListener("popstate", back);
    addEventListener("pointerdown", wake);
    addEventListener("keydown", wake);
    return () => {
      removeEventListener("unsaved", unsaved);
      removeEventListener("hashchange", read);
      removeEventListener("popstate", back);
      removeEventListener("pointerdown", wake);
      removeEventListener("keydown", wake);
    };
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 6000);
    return () => clearTimeout(timer);
  }, [notice]);

  return (
    <StageProvider>
      {place.at === "home" && <Home go={go} onSettings={() => {
        fetching.current = 0;
        setSettings(true);
      }} />}
      {place.at === "dig" && <DigScreen key={place.run} dig={place.dig} go={go} />}
      {place.at === "themes" && <ThemeScreen go={go} />}
      {place.at === "party" && <Party key={place.run} go={go} code={place.code} back={place.back} />}
      {place.at === "album" && <Album go={go} />}
      {place.at === "archive" && <Archive go={go} />}
      {place.at === "packs" && <Packs go={go} />}
      {notice && <button type="button" className="notice toast" role="alert" onClick={() => setNotice("")}>{notice}</button>}
      {settings && <Settings onClose={() => setSettings(false)} />}
    </StageProvider>
  );
}
