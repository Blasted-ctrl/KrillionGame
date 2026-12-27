import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { METRE, Scene, zoom } from "../fx/scene";
import { lampFor, useSave } from "../game/save";
import { FACTS } from "../theme";

interface Stage {
  scene: Scene;
  world: HTMLElement;
}

const StageContext = createContext<Stage | null>(null);
export const useStage = () => useContext(StageContext)!;

/** The living background. Screens are drawn over it once it exists. */
export function StageProvider({ children }: { children: ReactNode }) {
  const save = useSave();
  const canvas = useRef<HTMLCanvasElement>(null);
  const shaker = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const chip = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<Stage | null>(null);

  useEffect(() => {
    const scene = new Scene(canvas.current!, shaker.current!, world.current!, chip.current!);
    setStage({ scene, world: world.current! });
    return () => scene.destroy();
  }, []);

  // Everything CSS moves has to calm down too.
  useEffect(() => void document.documentElement.classList.toggle("calm", save.calm || matchMedia("(prefers-reduced-motion: reduce)").matches), [save.calm]);

  // A phone keyboard covers the page instead of resizing it, so screens follow the part you can see.
  useEffect(() => {
    const view = visualViewport!;
    const fit = () => {
      const { style, classList } = document.documentElement;
      const big = zoom();
      // Pinching to zoom is not a keyboard opening, so it must not change the layout.
      const height = view.height * view.scale;
      style.zoom = String(big);
      style.setProperty("--vh", `${innerHeight / big / 100}px`);
      style.setProperty("--view", `${height / big}px`);
      style.setProperty("--view-top", `${view.scale > 1.01 ? 0 : view.offsetTop / big}px`);
      classList.toggle("short", height < 560);
      classList.toggle("tiny", height < 260);
    };
    fit();
    addEventListener("resize", fit);
    view.addEventListener("resize", fit);
    view.addEventListener("scroll", fit);
    return () => {
      removeEventListener("resize", fit);
      view.removeEventListener("resize", fit);
      view.removeEventListener("scroll", fit);
    };
  }, []);

  if (stage) {
    stage.scene.hat = save.hat;
    stage.scene.lamp = lampFor(save).color;
    stage.scene.calm = save.calm;
  }

  return (
    <StageContext value={stage}>
      <div className="stage" ref={shaker} aria-hidden="true">
        <canvas ref={canvas} />
        <div className="world" ref={world}>
          {FACTS.map(([depth, text]) => <p key={depth} className="fact" style={{ top: depth * METRE }}>{depth} m, {text}</p>)}
        </div>
        <div className="chip-spot" ref={chip} id="chip" />
      </div>
      {stage && children}
    </StageContext>
  );
}
