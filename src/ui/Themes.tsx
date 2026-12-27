import { Fragment, useEffect, useState } from "react";
import { sound } from "../fx/sound";
import { update, useSave } from "../game/save";
import { labelOf, loadTheme, tagsOf, THEMES, type Picks, type Theme } from "../game/themes";
import type { Go } from "./App";
import { Button, Screen } from "./bits";

function Tags({ theme, chosen, onChange }: { theme: Theme; chosen: string[]; onChange: (tags: string[]) => void }) {
  const [tags, setTags] = useState<[tag: string, count: number][]>([]);
  const [tries, setTries] = useState(0);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    setFailed(false);
    loadTheme(theme).then((questions) => live && setTags(tagsOf(questions)), () => live && setFailed(true));
    return () => void (live = false);
  }, [theme, tries]);
  if (failed) return <Button className="wide" onClick={() => setTries(tries + 1)}>Couldn't load the choices<small>Tap to try again</small></Button>;
  if (tags.length < 2) return null;
  const count = tags.reduce((sum, [tag, n]) => sum + (chosen.includes(tag) ? n : 0), 0);
  const about = !chosen.length ? "all of it, or choose" : `${count} question${count === 1 ? "" : "s"}${count < 7 ? `, then more ${theme.name}` : ""}`;
  const toggle = (tag: string) => {
    sound.key();
    onChange(chosen.includes(tag) ? chosen.filter((x) => x !== tag) : [...chosen, tag]);
  };
  return (
    <fieldset className="tags">
      <legend>{theme.name}: {about}</legend>
      {tags.map(([tag, count]) => <button key={tag} type="button" aria-pressed={chosen.includes(tag)} onClick={() => toggle(tag)}>{tag} <span>{count}</span></button>)}
    </fieldset>
  );
}

export function ThemePicker({ picks, onChange }: { picks: Picks; onChange: (picks: Picks) => void }) {
  const toggle = (id: string) => {
    sound.tap();
    const { [id]: had, ...rest } = picks;
    onChange(had ? rest : { ...picks, [id]: [] });
  };
  return (
    <div className="themes">
        <button type="button" aria-pressed={!Object.keys(picks).length} onClick={() => { sound.tap(); onChange({}); }}>Everything<small>Full random</small></button>
        {THEMES.map((theme) => (
          <Fragment key={theme.id}>
            <button type="button" aria-pressed={Boolean(picks[theme.id])} onClick={() => toggle(theme.id)}>{theme.name}<small>{theme.about}</small></button>
            {picks[theme.id] && <Tags theme={theme} chosen={picks[theme.id]!} onChange={(tags) => onChange({ ...picks, [theme.id]: tags })} />}
          </Fragment>
        ))}
    </div>
  );
}

export function ThemeScreen({ go }: { go: Go }) {
  const { picks } = useSave();
  return (
    <Screen title="Pick a theme" onBack={go.home}>
      <p className="lead">Choose one or mix a few. Then narrow it to the shows, games or teams you know.</p>
      <ThemePicker picks={picks} onChange={(next) => update({ picks: next })} />
      <footer className="dock-bar">
        <Button look="main" className="wide" onClick={() => go.free(picks)}>Dig<small>{labelOf(picks)}</small></Button>
      </footer>
    </Screen>
  );
}
