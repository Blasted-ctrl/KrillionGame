import { useEffect, useId, useRef, useState, useSyncExternalStore, type CSSProperties, type FormEvent } from "react";
import { zoom } from "../fx/scene";
import { buzz, sound } from "../fx/sound";
import { playable } from "../game/custom";
import { roomLink } from "../game/links";
import { earn, getSave, markSeen, update, useSave } from "../game/save";
import type { Picks } from "../game/themes";
import { AIM_MS, AIM_TIER, lampsFor, type FuseView, type Player } from "../party/fuse";
import { hostRoom, joinRoom, MAX_SEATS, REACTIONS, robotRoom, sharedRoom, type Room, type RoomView } from "../party/room";
import { TIERS } from "../theme";
import type { Go } from "./App";
import { Button, CopyButton, mayLeave, Screen, shakeBox, SoundToggle, TierMark, Tuck, useGuard } from "./bits";
import { useStage } from "./Stage";
import { ThemePicker } from "./Themes";

export function Party({ go, code = "", back = false }: { go: Go; code?: string; back?: boolean }) {
  const { scene } = useStage();
  const save = useSave();
  const [room, setRoom] = useState<Room | null>(null);
  const [typed, setTyped] = useState(code);
  const [names, setNames] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [trouble, setTrouble] = useState("");
  const live = useRef<Room | null>(null);
  const gone = useRef(false);

  useEffect(() => {
    scene.setWorld(null);
    scene.hidden = true;
    scene.goTo(150);
    gone.current = false;
    return () => {
      gone.current = true;
      scene.hidden = false;
      live.current?.leave();
    };
  }, [scene]);

  // Straight back in after a refresh.
  useEffect(() => {
    if (back) void online(() => joinRoom(code, save.name || "Digger", save.hat, out));
  }, []);

  const enter = (next: Room) => {
    live.current = next;
    next.setPicks?.(getSave().picks);
    setRoom(next);
    sound.join();
  };
  const out = (why = "") => {
    live.current?.leave();
    live.current = null;
    setRoom(null);
    setTrouble(why);
  };
  const online = async (making: () => Promise<Room>) => {
    setBusy(true);
    setTrouble("");
    try {
      const next = await making();
      if (gone.current) return next.leave();
      enter(next);
    } catch (error) {
      setTrouble(error instanceof Error && !("type" in error) ? error.message : "Couldn't open a room. Check your connection and try again.");
    }
    setBusy(false);
  };
  const join = (event: FormEvent) => {
    event.preventDefault();
    void online(() => joinRoom(typed, save.name || "Digger", save.hat, out));
  };

  if (room) return <RoomScreen room={room} onLeave={() => out()} />;

  if (names) {
    const ready = names.map((name, i) => name.trim() || `Player ${i + 1}`);
    const twin = ready.find((name, i) => ready.findIndex((x) => x.toLowerCase() === name.toLowerCase()) < i);
    return (
      <Screen key="names" title="Pass one phone" onBack={() => setNames(null)}>
        <p className="lead">Sit in a circle and enter names in that order. Answer, then hand the phone to whoever it names.</p>
        <div className="names">
          {names.map((name, i) => (
            <input key={i} value={name} maxLength={14} placeholder={`Player ${i + 1}`} aria-label={`Player ${i + 1}`} onChange={(event) => setNames(names.map((x, j) => (j === i ? event.target.value : x)))} />
          ))}
        </div>
        <div className="pair">
          <Button disabled={names.length >= MAX_SEATS} onClick={() => setNames([...names, ""])}>Add a player</Button>
          <Button look="main" disabled={Boolean(twin)} onClick={() => enter(sharedRoom(ready))}>Sit down{twin && <small>Two players are called {twin}</small>}</Button>
        </div>
      </Screen>
    );
  }

  return (
    <Screen key="start" title="Short Fuse" onBack={go.home}>
      <p className="lead">One stick of dynamite and one prompt. Name something that fits to throw it to the next player. Whoever is holding it when it blows loses a lamp, and every stick burns faster than the last.</p>
      <ul className="rules">
        <li><TierMark tier={3} />You choose who catches it</li>
        <li><TierMark tier={4} />The fuse also burns faster</li>
        <li><TierMark tier={5} />You also get a hard hat that takes one blast</li>
      </ul>
      <label className="field">Your name<input value={save.name} maxLength={14} placeholder="Digger" onChange={(event) => update({ name: event.target.value })} /></label>
      {trouble && <p className="notice" role="alert">{trouble}</p>}
      <form className="join" onSubmit={join}>
        <input value={typed} placeholder="Code" aria-label="Room code" autoComplete="off" autoCapitalize="characters" onChange={(event) => setTyped((event.target.value.match(/fuse=(\w{4})/)?.[1] ?? event.target.value).toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4))} />
        <button className={`button ${typed.length === 4 ? "main" : "plain"}`} type="submit" disabled={busy || typed.length < 4}>{busy ? "Connecting" : "Join a friend"}</button>
      </form>
      <Button look={typed.length === 4 ? "plain" : "main"} className="wide" disabled={busy} onClick={() => online(() => hostRoom(save.name, save.hat))}>Open a room<small>Get a code to send to friends</small></Button>
      <div className="pair">
        <Button onClick={() => setNames(["", ""])}>Pass one phone<small>Everyone in the same place</small></Button>
        <Button onClick={() => enter(robotRoom(save.name, save.hat))}>Against robots<small>Practise on your own</small></Button>
      </div>
      <p className="small">Online rooms connect players' devices directly, so only share codes with people you know.</p>
    </Screen>
  );
}

function RoomScreen({ room, onLeave }: { room: Room; onLeave: () => void }) {
  const view = useSyncExternalStore(room.subscribe, room.view);
  const [lobby, setLobby] = useState(false);
  const reaction = useReaction(view);
  const over = view.game?.phase === "over";
  useEffect(() => {
    if (!over) setLobby(false);
  }, [over]);

  if (!view.game || (over && lobby)) return <Lobby room={room} view={view} onLeave={onLeave} />;
  return <Game room={room} view={view} game={view.game} reaction={reaction} onLobby={() => setLobby(true)} onLeave={onLeave} />;
}

function useReaction(view: RoomView) {
  const [shown, setShown] = useState<RoomView["reaction"]>(null);
  useEffect(() => {
    if (!view.reaction) return;
    setShown(view.reaction);
    const timer = setTimeout(() => setShown(null), 1600);
    return () => clearTimeout(timer);
  }, [view.reaction?.n]);
  return shown;
}

function Lobby({ room, view, onLeave }: { room: Room; view: RoomView; onLeave: () => void }) {
  const { picks, packs: all } = useSave();
  const packs = all.filter((x) => playable(x).length);
  const { pack } = view;
  const count = view.seats.length;
  useGuard(room.isHost && !room.shared && view.seats.some((x) => !x.bot && x.id !== room.me) ? "Close the room for everyone?" : "");
  useEffect(() => sound.join(), [count]);
  const choose = (next: Picks) => {
    update({ picks: next });
    room.setPicks?.(next);
  };
  return (
    <Screen title={view.code ? "Your room" : "Short Fuse"} onBack={() => mayLeave() && onLeave()} escape={false}>
      {view.code && (
        <section className="code">
          <b>{view.code}</b>
          <CopyButton text={roomLink(view.code)}>Copy invite link</CopyButton>
        </section>
      )}
      <ul className="seats">
        {view.seats.map((seat) => (
          <li key={seat.id}>
            <Tuck hat={seat.hat} />
            <span>{seat.name}<small>{seat.bot ? "Robot" : seat.id === view.host && view.code ? "Host" : ""}</small></span>
            {room.isHost && seat.id !== view.host && !room.shared && <Button look="quiet" aria-label={`Remove ${seat.name}`} onClick={() => room.removeSeat!(seat.id)}>Remove</Button>}
          </li>
        ))}
      </ul>
      {view.trouble && <p className="notice" role="alert">{view.trouble}</p>}
      {room.isHost ? (
        <>
          {!room.shared && <Button disabled={count >= MAX_SEATS} onClick={room.addRobot}>Add a robot</Button>}
          <h2>Questions</h2>
          {packs.length > 0 && (
            <label className="field">Your packs
              <select value={pack} onChange={(event) => {
                const mine = packs.find((x) => x.id === event.target.value);
                if (mine) room.setPack!(mine.id, mine.name, playable(mine));
                else room.setPicks!(picks);
              }}>
                <option value="">Use themes</option>
                {packs.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
              </select>
            </label>
          )}
          {!pack && <ThemePicker picks={picks} onChange={choose} />}
          <footer className="dock-bar">
            <Button look="main" className="wide" disabled={count < 2 || view.loading} onClick={room.start}>{view.loading ? "Fetching questions" : "Light the fuse"}<small>{count < 2 ? "You need at least two players" : view.theme}</small></Button>
          </footer>
        </>
      ) : <p className="lead">Playing {view.theme}. Waiting for the host to light the fuse.</p>}
    </Screen>
  );
}

/** Throws the stick from one player to the next in an arc. */
function fly(ring: HTMLElement | null, from: string, to: string) {
  const seat = (id: string) => [...(ring?.children ?? [])].find((x) => (x as HTMLElement).dataset.id === id);
  const start = seat(from)?.getBoundingClientRect();
  const end = seat(to)?.getBoundingClientRect();
  if (!start || !end) return;
  const x = (start.x - end.x) / zoom();
  const y = (start.y - end.y) / zoom();
  seat(to)!.querySelector(".stick")?.animate([
    { transform: `translate(${x}px, ${y}px) rotate(-540deg)`, easing: "cubic-bezier(0.2, 0.6, 0.5, 1)" },
    { transform: `translate(${x / 2}px, ${y / 2 - 110}px) rotate(-250deg) scale(1.7)`, easing: "cubic-bezier(0.5, 0, 0.8, 0.5)" },
    { transform: "none" },
  ], 420);
}

/** One colour a seat, so a shared phone visibly changes hands. */
const SEATS = ["#ff7a4a", "#5fd8f0", "#9be86a", "#ff9ac0", "#ffd23e", "#b79cff", "#5ff0d2", "#fff1d6"];

const TICK_MS = [620, 420, 260, 140];

function Game({ room, view, game, reaction, onLobby, onLeave }: { room: Room; view: RoomView; game: FuseView; reaction: RoomView["reaction"]; onLobby: () => void; onLeave: () => void }) {
  const { scene } = useStage();
  const [text, setText] = useState("");
  const [bad, setBad] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const ring = useRef<HTMLOListElement>(null);
  const me = room.shared ? game.holder : room.me;
  const mine = game.holder === me && !game.players.find((x) => x.id === me)?.bot;
  const nameOf = (id: string) => (id === me && !room.shared ? "You" : game.players.find((x) => x.id === id)?.name ?? "Someone");
  const { event, phase } = game;
  const asked = useId();
  const over = phase === "over";
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), [over]);
  /** Has this screen seen the game being played, and not only how it ended? */
  const watched = useRef(false);
  const playing = room.shared || game.players.some((x) => x.id === room.me);
  const company = room.shared || view.seats.some((x) => !x.bot && x.id !== room.me);
  useGuard(over || !company ? "" : room.isHost ? "End the game for everyone?" : "Leave this game?");
  const holding = phase === "lit" || phase === "aim";

  // One reaction for each thing that happens.
  useEffect(() => {
    if (!over) watched.current = true;
    if (event?.kind === "lit") sound.submit();
    if (event?.kind === "aim") sound.land(event.tier);
    if (event?.kind === "pass") {
      sound.toss();
      if (event.tier >= AIM_TIER) scene.burst(150, [TIERS[event.tier]!.color, "#fff6e0"], 40, 4);
      if (event.to === me) buzz(60);
      if (!scene.quiet()) fly(ring.current, event.from, event.to);
    }
    if (event?.kind === "miss" && event.from === me) {
      sound.reject();
      scene.shake(3, 180);
      setBad(true);
      if (!scene.quiet()) shakeBox(input.current);
      input.current?.select();
    }
    if (event?.kind === "clear") sound.saved();
    if (phase === "ready" && game.final) sound.showdown();
    if (event?.kind === "boom") {
      sound.boom();
      if (event.saved) setTimeout(sound.saved, 500);
      buzz([200, 60, 120]);
      scene.explode(150);
    }
    if (event?.kind === "over") {
      const won = event.winner === room.me && !room.shared;
      sound.finish(won || room.shared);
      if (won || room.shared) scene.celebrate();
      if (!room.shared && playing && watched.current) {
        watched.current = false;
        if (won && game.players.some((x) => !x.bot && x.id !== me)) update({ wins: getSave().wins + 1 });
        earn(won ? 45 : 30);
      }
    }
  }, [game.beat, phase === "ready"]);

  useEffect(() => {
    if (!holding) return;
    const timer = setInterval(() => document.hidden || sound.tick(game.heat), TICK_MS[game.heat]);
    return () => clearInterval(timer);
  }, [holding, game.heat]);

  useEffect(() => {
    if (phase !== "lit" || !mine) return;
    setText("");
    setBad(false);
    // Scrolling to the box would push the question off a small screen.
    input.current?.focus({ preventScroll: true });
  }, [phase, mine, game.holder]);

  useEffect(() => {
    if (phase === "aim" && mine) ring.current?.querySelector<HTMLElement>(".target")?.focus({ preventScroll: true });
  }, [phase, mine]);

  useEffect(() => void markSeen(game.question), [game.question]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (text.trim()) room.send({ t: "answer", text });
  };

  let news = "";
  /** A quieter second line, for when the first one has to say whose turn it is. */
  let aside = "";
  if (phase === "ready") {
    news = `${nameOf(game.holder)} ${game.holder === me && !room.shared ? "start" : "starts"}`;
    if (game.final) aside = "Silver and better burn the fuse";
  }
  else if (event?.kind === "aim") news = `${event.answer}, ${TIERS[event.tier]!.name}. ${mine ? "Tap who catches it" : `${nameOf(event.from)} is choosing`}`;
  else if (event?.kind === "clear") news = "That's every answer. The fuse fizzled out";
  else if (event?.kind === "pass" && room.shared) {
    news = `${nameOf(event.to)}'s turn`;
    aside = `${nameOf(event.from)} said ${event.answer}`;
  } else if (event?.kind === "pass" && event.to === me) {
    news = "Your turn";
    aside = `${nameOf(event.from)} said ${event.answer}`;
  } else if (event?.kind === "lit") news = game.holder === me && !room.shared ? "Your turn" : `${nameOf(game.holder)}'s turn`;
  else if (event?.kind === "pass") news = `${nameOf(event.from)} said ${event.answer}`;
  else if (event?.kind === "miss") news = event.from !== me ? `${nameOf(event.from)} missed` : event.why ?? (room.shared ? `${nameOf(me)}'s turn` : "Your turn");
  else if (event?.kind === "boom") {
    const lamps = game.players.find((x) => x.id === event.from)?.lamps;
    news = `${nameOf(event.from)} ${event.saved ? "kept a lamp thanks to the hard hat" : lamps ? "lost a lamp" : event.from === me && !room.shared ? "are out" : "is out"}`;
    if (!lamps) aside = `${game.players.filter((x) => x.lamps).length} still in`;
  }

  if (over) {
    const most = (score: (x: Player) => number) => game.players.reduce((top, x) => (score(x) > score(top) ? x : top));
    const busiest = most((x) => x.throws);
    const singed = most((x) => x.blasts);
    const leader = most((x) => view.wins[x.id] ?? 0);
    const rounds = Object.values(view.wins).reduce((sum, n) => sum + n, 0);
    const winner = event?.kind === "over" ? game.players.find((x) => x.id === event.winner) : undefined;
    return (
      <main className="screen results">
        <header className="score">
          {winner && <Tuck hat={winner.hat} mood="happy" scale={7} />}
          <h1 ref={heading} tabIndex={-1}>{!winner ? "Nobody left" : winner.id === room.me && !room.shared ? "You win" : `${winner.name} wins`}</h1>
          <p>Last lamp burning</p>
        </header>
        <ul className="rules honours">
          {game.best && <li><TierMark tier={game.best.tier} /><span>{nameOf(game.best.by)} said {game.best.answer}<small>Rarest answer of the game</small></span></li>}
          {busiest.throws > 0 && <li><b>{busiest.throws}</b><span>{nameOf(busiest.id)}<small>Most throws</small></span></li>}
          {singed.blasts > 1 && <li><b>{singed.blasts}</b><span>{nameOf(singed.id)}<small>Blown up the most</small></span></li>}
          {rounds > 1 && <li><b>{view.wins[leader.id]}</b><span>{nameOf(leader.id)}<small>Most wins out of {rounds} games</small></span></li>}
        </ul>
        {room.isHost && view.trouble && <p className="notice" role="alert">{view.trouble}</p>}
        {room.isHost ? <Button look="main" className="wide" disabled={view.loading || view.seats.length < 2} onClick={room.start}>Play again<small>{view.theme}</small></Button> : <p className="lead">Waiting for the host to start another.</p>}
        <div className="pair"><Button onClick={onLobby}>Back to the room</Button><Button onClick={onLeave}>Leave</Button></div>
      </main>
    );
  }

  return (
    <main
      className={`fuse heat-${holding ? game.heat : 0} ${phase} ${mine && holding ? "mine" : ""} ${game.players.length > 4 ? "crowd" : ""} ${game.final ? "final" : ""}`}
      style={(room.shared ? { "--seat": SEATS[game.players.findIndex((x) => x.id === game.holder)] } : {}) as CSSProperties}
    >
      <div className="fuse-top">
        <Button look="quiet" onClick={() => mayLeave() && onLeave()}>Leave</Button>
        <SoundToggle />
        {holding && game.used.length > 2 && <p className="rally" key={game.used.length}>Rally {game.used.length}</p>}
      </div>
      <section className="prompt" key={game.question}><small>{game.final ? "Final two" : view.theme}</small><h2 id={asked}>{game.question}</h2></section>
      <ol className="ring" ref={ring}>
        {game.players.map((player) => {
          const held = player.id === game.holder && phase !== "boom";
          const target = phase === "aim" && mine && player.id !== game.holder && player.lamps > 0;
          return (
            <li key={player.id} data-id={player.id} className={`${held ? "held" : ""} ${player.lamps ? "" : "out"} ${phase === "boom" && event?.kind === "boom" && event.from === player.id ? "blown" : ""}`}>
              <button type="button" disabled={!target} className={target ? "target" : ""} onKeyDown={(e) => e.repeat && e.preventDefault()} onClick={() => room.send({ t: "aim", id: player.id })}>
                {held && <i className="stick" />}
                <Tuck hat={player.hardHat ? "helmet" : player.hat} mood={!player.lamps ? "sad" : held ? "worried" : "idle"} />
                <span className="name">{nameOf(player.id)}{held && <span className="unseen"> has the dynamite</span>}</span>
                <span className="lamps" role="img" aria-label={`${player.lamps} lamps left`}>{Array.from({ length: lampsFor(game.players.length) }, (_, i) => <i key={i} className={i < player.lamps ? "lit" : ""} />)}</span>
                {player.hardHat && <small className="proof">Blast-proof</small>}
              </button>
              {event?.kind === "pass" && event.from === player.id && <b className="threw" key={game.beat} style={{ color: TIERS[event.tier]!.color }}>{TIERS[event.tier]!.name}</b>}
              {reaction?.from === player.id && <em key={reaction.n}>{reaction.text}</em>}
            </li>
          );
        })}
      </ol>
      {phase === "boom" && <div className="blast" />}
      <div role="status">
        <p className="news" key={game.beat}>{news}{aside && <small>{aside}</small>}</p>
      </div>
      {phase === "aim" && <div className="fuse-bar aim-bar"><i style={{ "--aim": `${AIM_MS}ms` } as CSSProperties} /></div>}
      {phase === "boom" && event?.kind === "boom" && event.couldHave.length > 0 && <p className="lead could">Nobody said {event.couldHave.join(", ")}</p>}
      <div className="dock">
        {mine && phase === "lit" ? (
          <form className="answer" onSubmit={submit}>
            <input ref={input} value={text} maxLength={60} placeholder={room.shared ? `${nameOf(me)}, name one` : "Name one"} aria-label="Your answer" aria-describedby={asked} aria-invalid={bad} autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} enterKeyHint="send" onChange={(e) => { sound.key(); setBad(false); setText(e.target.value); }} />
            <button className="button main" type="submit">Throw</button>
          </form>
        ) : !playing ? <p className="lead">You're in the next game. This one is already going.</p> : !room.shared && <div className="reactions">{REACTIONS.map((label, n) => <button key={label} type="button" onClick={() => room.send({ t: "react", n })}>{label}</button>)}</div>}
        <p className="used">{game.used.length ? `Gone: ${game.used.slice(-8).map((x) => x.answer).join(", ")}` : ""}</p>
      </div>
    </main>
  );
}
