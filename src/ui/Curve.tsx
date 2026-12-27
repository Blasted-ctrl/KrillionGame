import type { CSSProperties } from "react";
import { beats, bell } from "../game/curve";
import { Tuck } from "./bits";

const STEPS = 68;
/** The hill is cut into blocks, like the rest of the ground. */
const height = (share: number) => Math.round((6 + bell(share) * 94) / 3) * 3;
const HILL = Array.from({ length: STEPS }, (_, i) => `V${100 - height((i + 0.5) / STEPS)}H${i + 1}`).join("");

export function Curve({ score, top, hat, rival }: { score: number; top: number; hat: string; rival?: { name: string; score: number } }) {
  const share = score / top;
  const at = (x: number) => `${Math.min(97, Math.max(3, x * 100))}%`;
  const hill = <svg viewBox={`0 0 ${STEPS} 100`} preserveAspectRatio="none" shapeRendering="crispEdges" aria-hidden="true"><path d={`M0 100${HILL}V100Z`} /></svg>;
  return (
    <figure className="curve">
      <figcaption>Better than {beats(share)}% of digs<small>Estimate</small></figcaption>
      <div className="hill" style={{ "--at": at(share), "--cut": `${share * 100}%`, "--up": `${height(share)}%` } as CSSProperties}>
        {hill}
        <div className="beaten">{hill}</div>
        {rival && <u style={{ left: at(rival.score / top) }}><span className={rival.score / top > 0.5 ? "back" : ""}>{rival.name}</span></u>}
        <div className="you"><Tuck hat={hat} mood={share >= 0.3 ? "happy" : "idle"} scale={2} /></div>
      </div>
      <p aria-hidden="true"><span>0</span><span>{top}</span></p>
    </figure>
  );
}
