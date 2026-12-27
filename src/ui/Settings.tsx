import { useEffect, useRef } from "react";
import { update, useSave, type Timer } from "../game/save";
import { Button } from "./bits";

const TIMERS: [Timer, string][] = [[20, "20 seconds"], [60, "60 seconds"], [0, "No timer"]];

export function Settings({ onClose }: { onClose: () => void }) {
  const { sound, calm, timer, name } = useSave();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current!.showModal();
    // Not the name box, or a phone opens its keyboard.
    dialog.current!.focus();
  }, []);
  return (
    <dialog ref={dialog} tabIndex={-1} className="settings" onClose={onClose} aria-label="Settings">
      <h2>Settings</h2>
      <label className="field">Your name<input value={name} maxLength={14} placeholder="Digger" onChange={(event) => update({ name: event.target.value })} /></label>
      <fieldset className="tags">
        <legend>Time for each question</legend>
        {TIMERS.map(([value, label]) => <button key={value} type="button" aria-pressed={timer === value} onClick={() => update({ timer: value })}>{label}</button>)}
      </fieldset>
      <label className="switch"><input type="checkbox" checked={sound} onChange={(event) => update({ sound: event.target.checked })} />Sound and vibration</label>
      <label className="switch"><input type="checkbox" checked={calm} onChange={(event) => update({ calm: event.target.checked })} />Less movement, no shaking</label>
      <Button look="main" onClick={() => dialog.current!.close()}>Done</Button>
    </dialog>
  );
}
