import { useEffect, useState } from "react";
import { sound } from "../fx/sound";
import { dateOf, today } from "../game/days";
import { customDig, type Dig, type Ref } from "../game/deal";
import { tierAt } from "../game/judge";
import { challengeLink } from "../game/links";
import { levelOf, liveStreak, scoreOf, unlockedHats, update, useSave, type Round } from "../game/save";
import { LAMPS, NAME, rankFor, TIERS } from "../theme";
import type { Go } from "./App";
import { Button, CopyButton, Counter, LevelBar, TierMark, Tuck, useHeading, useLink } from "./bits";
import { useStage } from "./Stage";

const untilMidnight = () => {
  const next = new Date();
  next.setHours(24, 0, 0, 0);
  const minutes = Math.ceil((next.getTime() - Date.now()) / 60000);
  return minutes > 60 ? `${Math.floor(minutes / 60)} h ${minutes % 60} min` : `${minutes} min`;
};

function RoundRow({ dig, round, index }: { dig: Dig; round: Round; index: number }) {
  // Usually in the same place, which matters when a pack asks the same thing twice.
  const question = dig.questions[index]?.q === round.q ? dig.questions[index] : dig.questions.find((x) => x.q === round.q);
  const [open, setOpen] = useState(false);
  return (
    <li>
      <button type="button" className="round" aria-expanded={open} onClick={() => { sound.key(); setOpen(!open); }}>
        <span>{round.q}<b>{round.answer || "No answer"}</b></span>
        <TierMark tier={round.tier} />
      </button>
      {open && question && (
        <dl className="answers">
          {TIERS.map((tier, t) => {
            // The deepest answers stay a secret, so they are still worth hunting for.
            if (t === TIERS.length - 1) return <div key={tier.name}><dt style={{ color: tier.color }}>{tier.name}</dt><dd>{round.tier === t ? `${round.answer}. The rest are still buried` : "Still buried"}</dd></div>;
            const names = question.items.filter((_, i) => tierAt(question, i) === t).map((item) => item[0]);
            return names.length > 0 && <div key={tier.name}><dt style={{ color: tier.color }}>{tier.name}</dt><dd>{names.join(", ")}</dd></div>;
          })}
        </dl>
      )}
    </li>
  );
}

export function Results({ dig, rounds, xpBefore, go }: { dig: Dig; rounds: Round[]; xpBefore: number; go: Go }) {
  const { scene } = useStage();
  const save = useSave();
  const heading = useHeading();
  const [nameless] = useState(!save.name);
  const [shown, setShown] = useState(0);
  const score = scoreOf(rounds);
  const [, rank, line] = rankFor((score / rounds.length) * 7);
  const tiers = rounds.map((round) => round.tier);
  const level = levelOf(save.xp);
  const risen = level > levelOf(xpBefore);
  const lamp = risen && LAMPS.findLast((x) => x.level <= level && x.level > levelOf(xpBefore));
  const fresh = unlockedHats(save).filter((hat) => !save.hatsSeen.includes(hat.id));
  const rivalPoints = rounds.map((round) => TIERS[dig.rival?.tiers[round.q] ?? -1]?.points ?? 0);
  const rivalScore = rivalPoints.reduce((sum, points) => sum + points, 0);
  const dated = dig.kind === "daily" || dig.kind === "archive";

  useEffect(() => {
    setShown(score);
    scene.mood = score >= 220 ? "happy" : "idle";
    if (risen || score >= 400) scene.celebrate();
    if (fresh.length || risen) {
      const timer = setTimeout(sound.unlock, 1300);
      return () => clearTimeout(timer);
    }
  }, []);

  // A question may have left the bank since this was played.
  const kept = rounds.filter((round) => dig.questions.find((x) => x.q === round.q)?.pack);
  const refs = kept.map((round): Ref => [dig.questions.find((x) => x.q === round.q)!.pack!, round.q]);
  const link = useLink(() => (refs.length ? challengeLink({ name: save.name || "A friend", day: dated ? dig.day : 0, refs, tiers: kept.map((round) => round.tier) }) : ""), [save.name]);
  const words = tiers.map((tier) => TIERS[tier]?.name ?? "Missed").join(", ");
  const share = `${NAME}, ${dig.title}: ${score} points\n${words}${link ? `\nBeat my dig: ${link}` : ""}`;

  return (
    <main className="screen results">
      <header className="score">
        <p>{dig.title}{dated ? `, ${dateOf(dig.day)}` : ""}</p>
        <h1 ref={heading} tabIndex={-1} aria-label={`${score} of ${rounds.length * 100}`}><Counter value={shown} loud /><small>of {rounds.length * 100}</small></h1>
        <h2>{rank}</h2>
        <p>{line}</p>
      </header>

      <figure className="log" aria-label={`How deep each answer went: ${words}`}>
        {rounds.map((round, i) => (
          <div key={i} style={{ animationDelay: `${i * 90}ms` }}>
            <i style={{ height: `${Math.max(4, TIERS[round.tier]?.points ?? 0)}%`, background: TIERS[round.tier]?.color ?? "#6b4a3c" }} />
            {dig.rival && <u style={{ top: `${rivalPoints[i] || 2}%` }} />}
          </div>
        ))}
      </figure>
      {dig.rival && (
        <p className="versus">{score === rivalScore ? `You and ${dig.rival.name} drew on ${score}` : score > rivalScore ? `You beat ${dig.rival.name} by ${score - rivalScore}` : `${dig.rival.name} wins by ${rivalScore - score}`}</p>
      )}

      {link && nameless && <label className="field">Your name, so friends know whose dig to beat<input value={save.name} maxLength={14} placeholder="A friend" onChange={(event) => update({ name: event.target.value })} /></label>}
      <div className="pair">
        <CopyButton look="main" text={share}>{link ? "Copy result and challenge" : "Copy result"}</CopyButton>
        <Button onClick={() => sound.replay(tiers)}>Play your dig as a tune</Button>
      </div>

      {risen && (
        <button type="button" className="unlock" onClick={() => go.to({ at: "album" })}>
          <b className="level-up">{level}</b>
          <span>Level up<small>{lamp ? `New lamp: ${lamp.name}` : "Tuck digs a little prouder"}</small></span>
        </button>
      )}
      {fresh.length > 0 && (
        <button type="button" className="unlock" onClick={() => go.to({ at: "album" })}>
          <Tuck hat={fresh[0]!.id} mood="happy" />
          <span>New hat: {fresh.map((hat) => hat.name).join(", ")}<small>Try it on</small></span>
        </button>
      )}

      <section className="level">
        <LevelBar xp={save.xp} />
        {dated && <p><span>{liveStreak(save)} day streak, best {save.bestStreak}</span>{save.digs[today()] && <span>Next dig in {untilMidnight()}</span>}</p>}
      </section>

      <section>
        <h2>Your answers</h2>
        <ol className="rounds">{rounds.map((round, i) => <RoundRow key={i} dig={dig} round={round} index={i} />)}</ol>
      </section>

      {dated && !save.digs[today()] && <Button look="main" className="wide" onClick={() => go.daily()}>Today's dig is ready</Button>}
      <div className="pair">
        {dig.kind === "free" ? <Button look="main" onClick={() => go.free(dig.picks ?? {})}>Dig again</Button> : dig.kind === "past" ? <Button look="main" onClick={go.past}>Go back again</Button> : dig.pool ? <Button look="main" onClick={() => go.dig(customDig(dig.title, dig.pool!))}>Dig again</Button> : <Button onClick={() => go.to({ at: "themes" })}>Pick a theme</Button>}
        <Button onClick={go.home}>Back to the surface</Button>
      </div>
    </main>
  );
}
