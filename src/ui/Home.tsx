import { useEffect, useState } from "react";
import { dateOf, today } from "../game/days";
import { lateDig, pastOpensIn } from "../game/deal";
import type { Challenge } from "../game/links";
import { dropChallenge, levelOf, liveStreak, scoreOf, unlockedHats, useSave } from "../game/save";
import { NAME, TAGLINE, TIERS } from "../theme";
import type { Go } from "./App";
import { Button, useHeading } from "./bits";
import { useStage } from "./Stage";

interface Props {
  go: Go;
  onSettings: () => void;
}

/** The day number, kept right for a page left open past midnight. */
function useToday() {
  const [day, setDay] = useState(today);
  useEffect(() => {
    const check = () => setDay(today());
    const timer = setInterval(check, 15000);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, []);
  return day;
}

function Friend({ friend, first, day, go }: { friend: Challenge; first: boolean; day: number; go: Go }) {
  const { digs } = useSave();
  const early = friend.day > day;
  const score = friend.tiers.reduce((sum, tier) => sum + (TIERS[tier]?.points ?? 0), 0);
  return (
    <div className="challenge">
      <Button look={first ? "main" : "plain"} className="wide" disabled={early} onClick={() => go.race(friend)}>
        {digs[friend.day] ? `Compare with ${friend.name}` : `Race ${friend.name}'s dig`}
        <small>{early ? `Opens ${dateOf(friend.day)}` : `Same questions. ${friend.name} got ${score}`}</small>
      </Button>
      <Button look="quiet" aria-label={`Dismiss ${friend.name}'s dig`} onClick={() => dropChallenge(friend)}>Dismiss</Button>
    </div>
  );
}

export function Home({ go, onSettings }: Props) {
  const { scene } = useStage();
  const save = useSave();
  const day = useToday();
  const heading = useHeading();
  const done = save.digs[day];
  const open = save.open[day];
  const late = lateDig(day);
  const about = done ? `You scored ${scoreOf(done)}. A new one opens at midnight`
    : open?.askedAt && open.timer ? `Question ${open.rounds.length + 1} is still ticking`
    : `Dig ${day}, seven questions${liveStreak(save, day) ? `, ${liveStreak(save, day)} day streak` : ""}`;
  const wait = pastOpensIn(day);
  const newHats = unlockedHats(save).filter((hat) => !save.hatsSeen.includes(hat.id)).length;

  useEffect(() => {
    scene.setWorld(null);
    scene.mood = "idle";
    scene.stand = 0.36;
    scene.goTo(0, scene.depth > 0);
    return () => void (scene.stand = 0.62);
  }, [scene]);

  return (
    <main className="home">
      <nav className="home-top">
        <Button look="quiet" onClick={() => go.to({ at: "album" })}>Level {levelOf(save.xp)}{newHats ? `, ${newHats} new` : ""}</Button>
        <Button look="quiet" onClick={onSettings}>Settings</Button>
      </nav>
      <header className="title">
        <h1 ref={heading} tabIndex={-1}>{NAME}</h1>
        <p>{TAGLINE}</p>
      </header>

      <div className="home-menu">
        {save.challenges.map((friend, i) => <Friend key={JSON.stringify(friend)} friend={friend} first={!i} day={day} go={go} />)}
        {late > 0 && <Button className="wide" onClick={() => go.daily(late)}>Finish yesterday's dig<small>It still counts for your streak</small></Button>}
        <Button look={save.challenges.length ? "plain" : "main"} className="wide" onClick={() => go.daily()}>
          {done ? "See today's dig" : open ? "Carry on digging" : "Start today's dig"}
          <small>{about}</small>
        </Button>
        <Button className="wide fuse-card" onClick={() => go.to({ at: "party" })}>
          Short Fuse<small>Answer to pass the dynamite. 2 to 8 friends</small>
        </Button>
        <div className="pair">
          <Button onClick={() => go.to({ at: "themes" })}>Pick a theme<small>Anime, games, football</small></Button>
          <Button className="past-card" disabled={wait > 0} onClick={go.past}>
            Way Back<small>{wait ? `Opens in ${wait} ${wait === 1 ? "day" : "days"}` : "Event: dig through time"}</small>
          </Button>
        </div>
        <nav className="links">
          <Button look="quiet" onClick={() => go.free({})}>Free dig</Button>
          <Button look="quiet" onClick={() => go.to({ at: "archive" })}>Past days</Button>
          <Button look="quiet" onClick={() => go.to({ at: "packs" })}>Your packs</Button>
          <Button look="quiet" onClick={() => go.to({ at: "album" })}>Hats and finds</Button>
        </nav>
        <details>
          <summary>How to play</summary>
          <p>You get a prompt, like a type of cheese. Name one thing that fits before the lamp runs out.</p>
          <p>Any right answer counts. The fewer people who would say it, the deeper Tuck digs.</p>
          <ol className="tier-list">{TIERS.map((tier) => <li key={tier.name} style={{ color: tier.color }}><span>{tier.name}</span><span>{tier.points}</span></li>)}</ol>
        </details>
      </div>
    </main>
  );
}
