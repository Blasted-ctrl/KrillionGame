import { useEffect } from "react";
import { sound } from "../fx/sound";
import { levelOf, unlockedHats, update, useSave } from "../game/save";
import { HATS, LAMPS, TIERS } from "../theme";
import type { Go } from "./App";
import { Critter, LevelBar, Screen, Tuck } from "./bits";

export function Album({ go }: { go: Go }) {
  const save = useSave();
  const mine = unlockedHats(save);
  const level = levelOf(save.xp);
  useEffect(() => update({ hatsSeen: mine.map((hat) => hat.id) }), [mine.length]);

  return (
    <Screen title="Hats and finds" onBack={go.home}>
      <section className="level">
        <LevelBar xp={save.xp} />
        <p><span>Best dig {save.best}</span><span>Best streak {save.bestStreak}</span><span>Motherlodes {save.motherlodes}</span></p>
      </section>
      <h2>Hats</h2>
      <div className="shelf">
        {HATS.map((hat) => {
          const owned = mine.includes(hat);
          return (
            <button key={hat.id} type="button" disabled={!owned} aria-pressed={save.hat === hat.id} onClick={() => { sound.unlock(); update({ hat: hat.id }); }}>
              <span className={owned ? "" : "shadowed"}><Tuck hat={hat.id} mood={save.hat === hat.id ? "happy" : "idle"} /></span>
              {hat.name}<small>{hat.how}</small>
            </button>
          );
        })}
      </div>
      <h2>Lamps</h2>
      <div className="shelf">
        {LAMPS.map((lamp, i) => (
          <button key={lamp.name} type="button" disabled={level < lamp.level} aria-pressed={save.lamp === i} onClick={() => { sound.tap(); update({ lamp: i }); }}>
            <i className="bulb" style={{ background: lamp.color }} />{lamp.name}<small>Level {lamp.level}</small>
          </button>
        ))}
      </div>
      <h2>Creatures</h2>
      <div className="shelf">
        {TIERS.map((tier) => {
          const met = save.met.includes(tier.critter);
          return <div key={tier.critter}><Critter id={tier.critter} known={met} />{met ? tier.found : "Not met yet"}<small>Lives in {tier.name}</small></div>;
        })}
      </div>
    </Screen>
  );
}
