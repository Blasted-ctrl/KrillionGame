import { dateOf, today } from "../game/days";
import { scoreOf, useSave } from "../game/save";
import type { Go } from "./App";
import { Button, Screen } from "./bits";

export function Archive({ go }: { go: Go }) {
  const { digs, open } = useSave();
  const days = Array.from({ length: today() - 1 }, (_, i) => today() - 1 - i);
  return (
    <Screen title="Past days" onBack={go.home}>
      {days.length ? (
        <div className="days">
          {days.map((day) => (
            <Button key={day} onClick={() => go.daily(day)}>{dateOf(day)}<small>{digs[day] ? `${scoreOf(digs[day])} points` : open[day] ? "Half dug" : "Not played"}</small></Button>
          ))}
        </div>
      ) : <p className="lead">Today is the first dig. Come back tomorrow and it will be waiting here.</p>}
    </Screen>
  );
}
