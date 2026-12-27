import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { CRITTERS, drawRows, drawTuck, type Mood } from "../fx/sprites";
import { sound } from "../fx/sound";
import { levelOf, update, useSave, xpFor } from "../game/save";
import { TIERS } from "../theme";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  look?: "main" | "plain" | "quiet";
}

export function Button({ look = "plain", className = "", onClick, ...rest }: ButtonProps) {
  return (
    <button
      type="button"
      className={`button ${look} ${className}`}
      onClick={(event) => {
        sound.tap();
        onClick?.(event);
      }}
      {...rest}
    />
  );
}

export function SoundToggle() {
  const { sound: on } = useSave();
  return <Button look="quiet" onClick={() => update({ sound: !on })}>Sound {on ? "off" : "on"}</Button>;
}

let question = "";
/** Asked before Leave, Back or the browser's own Back button throws something away. */
export const mayLeave = () => !question || confirm(question);
export function useGuard(ask: string) {
  useEffect(() => {
    if (!ask) return;
    question = ask;
    const stay = (event: BeforeUnloadEvent) => event.preventDefault();
    addEventListener("beforeunload", stay);
    return () => {
      question = "";
      removeEventListener("beforeunload", stay);
    };
  }, [ask]);
}

/** Puts keyboard and screen reader users at the top of a new screen. */
export function useHeading() {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);
  return heading;
}

/** Links are squeezed in the background, so that copying one is instant when it is tapped. */
export function useLink(make: () => Promise<string> | string, deps: unknown[]) {
  const [link, setLink] = useState("");
  useEffect(() => {
    let live = true;
    void Promise.resolve(make()).then((made) => live && setLink(made), () => {});
    return () => void (live = false);
  }, deps);
  return link;
}

export function Screen({ title, onBack, escape = true, children }: { title: string; onBack: () => void; escape?: boolean; children: ReactNode }) {
  const heading = useHeading();
  const back = useRef(onBack);
  back.current = onBack;
  useEffect(() => {
    if (!escape) return;
    const leave = (event: KeyboardEvent) => event.key === "Escape" && back.current();
    addEventListener("keydown", leave);
    return () => removeEventListener("keydown", leave);
  }, [escape]);
  return (
    <main className="screen">
      <header className="screen-top">
        <Button look="quiet" onClick={onBack}>Back</Button>
        <h1 ref={heading} tabIndex={-1}>{title}</h1>
      </header>
      {children}
    </main>
  );
}

function Pixels({ width, height, scale, draw, label }: { width: number; height: number; scale: number; draw: (ctx: CanvasRenderingContext2D) => void; label?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvas.current!.getContext("2d")!;
    ctx.clearRect(0, 0, width, height);
    draw(ctx);
  });
  return <canvas ref={canvas} className="pixels" width={width} height={height} style={{ width: width * scale, height: height * scale }} role={label ? "img" : undefined} aria-label={label} aria-hidden={!label} />;
}

/** A wrong answer: the box shakes, and stays red until something is typed. */
export const shakeBox = (box: HTMLElement | null) =>
  void box?.animate({ transform: [0, -10, 9, -6, 4, 0].map((x) => `translateX(${x}px)`) }, 280);

export const Tuck = ({ hat, mood = "idle", scale = 3 }: { hat: string; mood?: Mood; scale?: number }) =>
  <Pixels width={21} height={28} scale={scale} draw={(ctx) => drawTuck(ctx, 10.5, 27, mood, hat, 0)} />;

export const Critter = ({ id, known }: { id: string; known: boolean }) =>
  <span className={known ? "" : "shadowed"}><Pixels width={15} height={12} scale={4} draw={(ctx) => drawRows(ctx, CRITTERS[id]!, 0, 1)} /></span>;

/** A number that runs up to its value, ticking as it goes. */
export function Counter({ value, loud = false }: { value: number; loud?: boolean }) {
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (shown === value) return;
    const timer = setTimeout(() => {
      const step = Math.max(1, Math.ceil(Math.abs(value - shown) / 9));
      setShown(value > shown ? Math.min(value, shown + step) : value);
      if (loud) sound.coin(Math.floor(shown / 10));
    }, 34);
    return () => clearTimeout(timer);
  }, [shown, value, loud]);
  return <>{shown}</>;
}

export const TierMark = ({ tier }: { tier: number }) => (
  <span className="tier-mark" style={{ color: TIERS[tier]?.color ?? "#a58a78" }}>
    <i data-tier={tier} />{TIERS[tier]?.name ?? "Missed"}
  </span>
);

export function CopyButton({ text, children, look = "plain" }: { text: string | (() => string); children: string; look?: "main" | "plain" }) {
  const [done, setDone] = useState<"" | "Copied" | "Copy failed">("");
  useEffect(() => {
    if (!done) return;
    const timer = setTimeout(() => setDone(""), 1800);
    return () => clearTimeout(timer);
  }, [done]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(typeof text === "string" ? text : text());
      setDone("Copied");
    } catch {
      setDone("Copy failed");
    }
  };
  return <Button look={look} onClick={copy}>{done || children}</Button>;
}

export function LevelBar({ xp }: { xp: number }) {
  const level = levelOf(xp);
  const [done, needed] = [xp - xpFor(level), xpFor(level + 1) - xpFor(level)];
  return (
    <>
      <p><span>Level {level}</span><span>{done} of {needed}</span></p>
      <div className="bar"><i style={{ transform: `scaleX(${done / needed})` }} /></div>
    </>
  );
}
