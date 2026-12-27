import { memo, useDeferredValue } from "react";
import { LEAST_ANSWERS, parseOwn, playable } from "../game/custom";
import { customDig } from "../game/deal";
import { packLink } from "../game/links";
import { getSave, newId, update, useSave, type CustomPack } from "../game/save";
import type { Go } from "./App";
import { Button, CopyButton, Screen, useLink } from "./bits";

const blank = (): CustomPack => ({ id: newId(), name: "", questions: [{ q: "", answers: "" }] });
const count = (n: number, thing: string) => `${n} ${thing}${n === 1 ? "" : "s"}`;
const setDraft = (draft: CustomPack | null) => update({ draft });

type Written = CustomPack["questions"][number];
const edit = (index: number, change: Partial<Written>) => {
  const draft = getSave().draft!;
  setDraft({ ...draft, questions: draft.questions.map((x, i) => (i === index ? { ...x, ...change } : x)) });
};

/** Only the question being typed in is drawn again, which keeps big packs quick. */
const Maker = memo(function Maker({ question, index, alone }: { question: Written; index: number; alone: boolean }) {
  const answers = parseOwn(question.answers).length;
  const remove = () => {
    const draft = getSave().draft!;
    setDraft({ ...draft, questions: draft.questions.filter((_, i) => i !== index) });
  };
  return (
    <fieldset className="maker">
      <label className="field">Question {index + 1}<input value={question.q} maxLength={120} placeholder="A place we got lost" onChange={(event) => edit(index, { q: event.target.value })} /></label>
      <label className="field">Answers<textarea value={question.answers} maxLength={6000} rows={3} placeholder="The mall, Ikea, That car park" onChange={(event) => edit(index, { answers: event.target.value })} /></label>
      <p className="small">{answers < LEAST_ANSWERS ? `Needs ${count(LEAST_ANSWERS - answers, "more answer")}` : count(answers, "answer")}</p>
      {!alone && <Button look="quiet" onClick={remove}>Remove</Button>}
    </fieldset>
  );
});

/** Kept in the save as it is typed, so a refresh or a stray Back loses nothing. */
function Editor({ draft }: { draft: CustomPack }) {
  const { packs } = useSave();
  const old = packs.find((x) => x.id === draft.id);
  const written = draft.questions.filter((x) => x.q.trim() || x.answers.trim());
  const ready = playable(useDeferredValue(draft)).length;
  const back = () => {
    const changed = old ? JSON.stringify(old) !== JSON.stringify(draft) : draft.name || written.length;
    if (!changed || confirm("Leave without saving this pack?")) setDraft(null);
  };
  const store = () => {
    const done = { ...draft, name: draft.name.trim(), questions: written };
    update({ packs: old ? packs.map((x) => (x.id === done.id ? done : x)) : [...packs, done], draft: null });
  };
  return (
    <Screen title={old ? "Edit pack" : "New pack"} onBack={back}>
      <label className="field">Pack name<input value={draft.name} maxLength={40} placeholder="Things Sam says" onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label>
      <p className="lead">Put answers from most obvious to rarest, with commas between them. Use a slash for other spellings, like Mum/Mom.</p>
      {draft.questions.map((question, i) => <Maker key={i} question={question} index={i} alone={draft.questions.length < 2} />)}
      <div className="pair">
        <Button disabled={draft.questions.length >= 60} onClick={() => setDraft({ ...draft, questions: [...draft.questions, { q: "", answers: "" }] })}>Add a question</Button>
        <Button look="main" disabled={!draft.name.trim() || !written.length} onClick={store}>Save<small>{draft.name.trim() ? `${ready} of ${count(written.length, "question")} ready to play` : "Give it a name first"}</small></Button>
      </div>
    </Screen>
  );
}

function PackCard({ pack, go }: { pack: CustomPack; go: Go }) {
  const questions = playable(pack);
  const link = useLink(() => (questions.length ? packLink(pack) : ""), [pack]);
  const remove = () => {
    if (confirm(`Delete ${pack.name}? This can't be undone.`)) update({ packs: getSave().packs.filter((x) => x.id !== pack.id) });
  };
  return (
    <article className="pack">
      <h2>{pack.name}</h2>
      <p>{count(questions.length, "question")}{questions.length < pack.questions.length ? `, ${pack.questions.length - questions.length} unfinished` : ""}</p>
      <div className="row">
        <Button look="main" disabled={!questions.length} onClick={() => go.dig(customDig(pack.name, questions))}>Dig</Button>
        {link && <CopyButton text={link}>Copy link</CopyButton>}
        <Button onClick={() => setDraft(pack)}>Edit</Button>
        <Button look="quiet" onClick={remove}>Delete</Button>
      </div>
    </article>
  );
}

export function Packs({ go }: { go: Go }) {
  const { packs, draft } = useSave();
  if (draft) return <Editor draft={draft} />;
  return (
    <Screen title="Your packs" onBack={go.home}>
      <p className="lead">Write your own questions, then play them alone or in Short Fuse. Send the link and friends get a copy.</p>
      {packs.map((pack) => <PackCard key={pack.id} pack={pack} go={go} />)}
      <Button look={packs.length ? "plain" : "main"} className="wide" onClick={() => setDraft(blank())}>Make a pack</Button>
    </Screen>
  );
}
