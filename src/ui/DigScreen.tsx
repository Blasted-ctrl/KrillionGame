import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { METRE } from "../fx/scene";
import { sound } from "../fx/sound";
import { today } from "../game/days";
import type { Dig } from "../game/deal";
import { judge, tierAt, type Hit } from "../game/judge";
import { digPath } from "../game/path";
import { getSave, recordDig, recordRound, scoreOf, update, useSave, type Round } from "../game/save";
import { ERAS, LATE_LINES, TIERS } from "../theme";
import type { Go } from "./App";
import { Button, Counter, SoundToggle } from "./bits";
import { Results } from "./Results";
import { useStage } from "./Stage";

type Phase = "ready" | "ask" | "dig" | "landed" | "done";

const LANDED_MS = 3400;
const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)]!;
/** Silver or better, over and over. */
const streakOf = (rounds: Round[]) => rounds.length - 1 - rounds.findLastIndex((round) => round.tier < 3);
const eraOf = (dig: Dig, round: number) => ERAS.findIndex((era) => era.tag === dig.questions[round]?.tag);

/** What is saved for a dated dig. Another tab may have got further than this one. */
const savedFor = ({ day }: Dig): Round[] => (day ? getSave().digs[day] ?? getSave().open[day]?.rounds ?? [] : []);

export function DigScreen({ dig, go }: { dig: Dig; go: Go }) {
  const { scene, world } = useStage();
  const save = useSave();
  const [saved] = useState(() => savedFor(dig));
  const [xpBefore] = useState(() => getSave().xp);
  const [rounds, setRounds] = useState<Round[]>(saved);
  const [phase, setPhase] = useState<Phase>(getSave().digs[dig.day] ? "done" : "ready");
  const [count, setCount] = useState(3);
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const [choices, setChoices] = useState<Hit[]>([]);
  const [refused, setRefused] = useState("");
  const [seconds, setSeconds] = useState<number>(save.timer);
  const [left, setLeft] = useState(0);
  const [line, setLine] = useState("");
  const [near, setNear] = useState("");
  const [friend, setFriend] = useState("");
  const [missed, setMissed] = useState("");
  /** Nobody answered, so nobody may be there: wait for a tap before the next clock starts. */
  const [idle, setIdle] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const depth = useRef<HTMLElement>(null);
  const asked = useId();

  // One for each dated dig, and one a day for all the rest.
  const overruled = dig.day ? rounds.some((round) => round.overruled) : save.overruledOn === today();

  // The depth runs live while Tuck falls.
  useEffect(() => {
    const show = () => void (depth.current && (depth.current.textContent = `${Math.round(scene.depth)} m`));
    show();
    if (phase !== "dig") return;
    const timer = setInterval(show, 40);
    return () => clearInterval(timer);
  }, [scene, phase]);

  const landed = phase === "landed";
  const waits = idle || !seconds;
  // While Tuck is still falling, the round he is falling for is already in the list.
  const at = phase === "dig" || landed ? rounds.length - 1 : rounds.length;
  const question = dig.questions[Math.min(at, dig.questions.length - 1)]!;
  const settled = phase === "dig" ? rounds.slice(0, -1) : rounds;
  const last = rounds.at(-1);
  const start = scoreOf(rounds.slice(0, at));
  // Goes by the questions, so racing a friend's trip still travels through time.
  const trip = dig.questions.every((x) => x.pack === "way-back");
  const era = trip ? ERAS[eraOf(dig, at)] : undefined;

  useEffect(() => {
    scene.setWorld(trip ? Math.max(0, eraOf(dig, 0)) : null);
    scene.goTo(scoreOf(saved), saved.length === 0);
    if (!trip) scene.bury(dig.questions[saved.length]?.pack);
    return () => {
      scene.heat = 0;
      scene.setWorld(null);
    };
  }, [scene, dig, saved, trip]);

  // The countdown before the first question.
  useEffect(() => {
    if (phase !== "ready") return;
    sound.count(count);
    const timer = setTimeout(() => (count ? setCount(count - 1) : setPhase("ask")), count ? 750 : 420);
    return () => clearTimeout(timer);
  }, [phase, count]);

  const clearAnswer = () => {
    setChoices([]);
    setRefused("");
    setNote("");
  };

  /** Carries on from wherever another tab got to, instead of writing over it. */
  const catchUp = useCallback(() => {
    const ahead = savedFor(dig);
    if (ahead.length <= rounds.length) return false;
    clearAnswer();
    setText("");
    setRounds(ahead);
    scene.goTo(scoreOf(ahead));
    setPhase(ahead.length >= dig.questions.length ? "done" : "ask");
    return true;
  }, [dig, rounds, scene]);

  const keep = (next: Round[], askedAt: number, timer = getSave().timer) =>
    dig.day && update({ open: { ...getSave().open, [dig.day]: { rounds: next, askedAt, timer, daily: dig.kind === "daily" } } });

  const finish = useCallback((round: Round) => {
    if (catchUp()) return;
    // One treasure they walked past, so every landing teaches something.
    const deep = question.items.filter((_, i) => tierAt(question, i) === TIERS.length - 1);
    setMissed(round.tier < 3 && deep.length ? pick(deep)[0]! : "");
    const next = [...rounds, round];
    setRounds(next);
    clearAnswer();
    const tier = TIERS[round.tier];
    setFriend(tier && !round.overruled && !getSave().met.includes(tier.critter) ? tier.found : "");
    recordRound(round);
    scene.heat = streakOf(next);
    // Saved before the drop, so closing the tab cannot buy another try.
    keep(next, 0);
    if (next.length >= dig.questions.length) recordDig(dig, next);
    if (round.tier < 0) {
      scene.miss();
      return setPhase("landed");
    }
    setPhase("dig");
    sound.submit();
    scene.dig(digPath(round.tier), round.tier, () => setPhase("landed"));
  }, [rounds, dig, scene, catchUp, question]);

  // The clock. It follows the wall clock, so a hidden tab cannot stretch it.
  useEffect(() => {
    if (phase !== "ask" || catchUp()) return;
    const open = dig.day ? getSave().open[dig.day] : undefined;
    // A question that was already ticking keeps the time it was asked with.
    const { askedAt, timer: limit } = open?.askedAt ? open : { askedAt: Date.now(), timer: getSave().timer };
    setSeconds(limit);
    keep(rounds, askedAt, limit);
    scene.mood = "idle";
    input.current?.focus();
    if (!limit) return;
    let shown = limit + 1;
    const tick = () => {
      const now = Math.max(0, askedAt + limit * 1000 - Date.now());
      const whole = Math.ceil(now / 1000);
      setLeft(now);
      if (whole === shown) return;
      shown = whole;
      if (whole <= 5 && whole > 0) {
        sound.hurry(whole);
        scene.mood = "worried";
      }
      if (!whole) {
        setLine(pick(LATE_LINES));
        setIdle(true);
        finish({ q: question.q, answer: "", tier: -1 });
      }
    };
    tick();
    const timer = setInterval(tick, 100);
    return () => clearInterval(timer);
    // Only a new question restarts the clock.
  }, [phase, rounds.length]);

  const accept = (hit: Hit, overruled = false) => {
    const tier = TIERS[hit.tier]!;
    const above = TIERS[hit.tier + 1];
    setLine(overruled ? "Fine. We'll take your word for it." : pick(tier.lines));
    setNear(hit.near && above ? `${hit.near === 1 ? "One answer" : "Two answers"} off ${above.name}` : "");
    finish({ q: question.q, answer: hit.answer, tier: hit.tier, ...(overruled && { overruled }) });
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (phase !== "ask") return;
    const verdict = judge(question, text);
    if (verdict.kind === "hit") return accept(verdict.hit);
    sound.reject();
    scene.reject();
    input.current?.select();
    if (verdict.kind === "unsure") {
      setNote(verdict.hits.length > 1 ? "Which one did you mean?" : "Is this what you meant?");
      return setChoices(verdict.hits);
    }
    setChoices([]);
    setNote(verdict.why);
    setRefused(text.trim());
  };

  const skip = () => {
    setLine("Skipped. Tuck pretends not to notice.");
    finish({ q: question.q, answer: "", tier: -1 });
  };

  const overrule = () => {
    sound.overrule();
    update({ ...(!dig.day && { overruledOn: today() }), appeals: [...save.appeals, { q: question.q, text: refused }].slice(-60) });
    accept({ answer: refused, tier: 1 }, true);
  };

  const next = useCallback(() => {
    if (rounds.length >= dig.questions.length) {
      sound.finish(scoreOf(rounds) >= 300);
      return setPhase("done");
    }
    setText("");
    setNear("");
    setIdle(false);
    if (trip) scene.enterEra(Math.max(0, eraOf(dig, rounds.length)));
    else scene.bury(dig.questions[rounds.length]!.pack);
    setPhase("ask");
  }, [rounds, dig, scene, trip]);

  useEffect(() => {
    if (!landed) return;
    const timer = waits ? 0 : setTimeout(() => (document.hidden ? setIdle(true) : next()), LANDED_MS);
    const skip = (event: KeyboardEvent) => {
      if (event.key !== "Enter" || (event.target as Element).closest?.(".hud")) return;
      // Otherwise the same key press would submit the next question's empty box.
      event.preventDefault();
      if (!event.repeat) next();
    };
    // The Enter that sent the answer should not also skip the result.
    const arm = setTimeout(() => addEventListener("keydown", skip), 500);
    return () => {
      clearTimeout(timer);
      clearTimeout(arm);
      removeEventListener("keydown", skip);
    };
  }, [landed, waits, next]);

  if (phase === "done") return <Results dig={dig} rounds={rounds} xpBefore={xpBefore} go={go} />;

  const low = phase === "ask" && seconds > 0 && left <= 5000;
  const rivalTier = dig.rival?.tiers[question.q];
  const tier = TIERS[last?.tier ?? -1];
  const hot = streakOf(rounds);
  const pills = [
    hot > 1 && `Hot streak, ${hot} rare in a row`,
    friend && `You met ${friend}`,
    near,
    rivalTier === -1 && `${dig.rival!.name} got nothing here`,
    missed && `${missed} was a ${TIERS.at(-1)!.name}`,
  ].filter(Boolean).slice(0, 2);

  return (
    <main className={`dig ${low ? "low" : ""}`}>
      <header className="hud">
        <div className="side">
          <div className="box"><small>Depth</small><b ref={depth} /></div>
          <Button look="quiet" onClick={go.home}>Leave</Button>
          <SoundToggle />
        </div>
        <div className="progress">
          <ol aria-label={`Question ${at + 1} of ${dig.questions.length}`}>
            {dig.questions.map((_, i) => (
              <li key={i} className={i === at ? "now" : ""} style={{ color: settled[i] && (TIERS[settled[i].tier]?.color ?? "#a58a78") }}>
                {settled[i] && <><i data-tier={settled[i].tier} /><span className="unseen">{TIERS[settled[i].tier]?.name ?? "Missed"}</span></>}
              </li>
            ))}
          </ol>
          <span>{era ? era.name : dig.title}</span>
        </div>
        <div className="side right">
          <div className="box"><small>Score</small><b><Counter value={scoreOf(settled)} loud /></b></div>
          {phase === "ask" && <Button look="quiet" onClick={skip}>Skip</Button>}
        </div>
      </header>
      <p className="unseen" role="status">{landed ? `${tier?.name ?? "Missed"}. ${last!.answer} ${tier ? `${tier.points} points.` : ""} Score ${scoreOf(rounds)}` : ""}</p>

      {createPortal(
        <>
          {phase !== "ready" && TIERS.map((x, i) => (
            <div key={`${at}-${i}`} data-line={i} className="line" style={{ top: (start + x.points) * METRE, "--tier": x.color } as CSSProperties}>
              <span>{x.name} {x.points}</span>
            </div>
          ))}
          {rivalTier !== undefined && rivalTier >= 0 && landed && (
            <div className="line rival" style={{ top: (start + TIERS[rivalTier]!.points) * METRE }}><span>{dig.rival!.name}<em> stopped here</em></span></div>
          )}
        </>, world)}
      {phase === "dig" && createPortal(<div className="chip">{last!.answer}</div>, document.getElementById("chip")!)}

      {phase === "ready" && <div className="count" key={count} aria-live="polite">{count || "Dig"}</div>}

      {phase === "ask" && (
        <>
          <section className="prompt" key={at}>
            {era && <small>{era.line}</small>}
            <h2 id={asked}>{question.q}</h2>
          </section>
          <form className="dock" onSubmit={submit}>
            <p className={`note ${note ? "shown" : ""}`} role="status">
              {note}
              {refused && !choices.length && (overruled
                ? <small>Overrule used</small>
                : <button type="button" onClick={overrule}>Overrule</button>)}
            </p>
            {choices.length > 0 && <div className="choices">{choices.map((hit) => <Button key={hit.answer} onClick={() => accept(hit)}>{hit.answer}</Button>)}</div>}
            <div className="answer">
              {seconds > 0 && <b className="clock" role="timer">{Math.ceil(left / 1000)}</b>}
              <input
                ref={input} value={text} maxLength={60} placeholder="Name one" aria-label="Your answer" aria-describedby={asked}
                autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} enterKeyHint="go"
                onKeyDown={(event) => event.key === "Enter" && event.repeat && event.preventDefault()}
                onChange={(event) => {
                  sound.key();
                  scene.peck();
                  clearAnswer();
                  setText(event.target.value);
                }}
              />
              <button className="button main" type="submit">Dig</button>
            </div>
            {seconds > 0 && <div className="fuse-bar"><i style={{ transform: `scaleX(${left / seconds / 1000})` }} /></div>}
          </form>
        </>
      )}

      {landed && (
        <button type="button" className={`landing tier-${last!.tier}`} onClick={next} style={{ "--tier": tier?.color ?? "#e8d3b8" } as CSSProperties}>
          <strong>{tier?.name ?? "Cave-in"}</strong>
          {tier && last!.answer && <span className="said">{last!.answer} <b>+{tier.points}</b></span>}
          <span>{line}</span>
          <span className="pills">
            {pills.map((pill) => <span key={String(pill)} className={String(pill).startsWith("Hot") ? "hot" : "near"}>{pill}</span>)}
            {waits && <span className="near">Tap or press Enter to go on</span>}
          </span>
        </button>
      )}
      <div className="flash" key={landed ? `${at}-${last!.tier}` : "none"} data-tier={landed ? last!.tier : ""} style={{ "--tier": tier?.color } as CSSProperties} />
    </main>
  );
}
