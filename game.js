const SECONDS = 30;
const ROUNDS = 6;
const OVERRULED = 3;
const $ = (id) => document.getElementById(id);
const panel = $("panel");

// ---- judging ----

const norm = (text) => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .replace(/&/g, " and ").replace(/\bsaint\b/g, "st").replace(/\bmount\b/g, "mt")
  .replace(/^\s*(the|an?)\s+(?=\S)/, "").replace(/\band\b/g, "").replace(/[^a-z0-9+#]/g, "");

// Edit distance, counting a swapped pair of letters as one slip.
function slips(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

const magnitude = (prompt, i) => Math.round(10 + (50 * i) / (prompt.items.length - 1)) / 10;

function judge(prompt, text) {
  const typed = norm(text);
  if (!typed) return null;
  const all = prompt.items.flatMap((names, i) => names.map((name) => ({ name, i, key: norm(name) })));
  const found = ({ name, i }) => ({ name, i, mag: magnitude(prompt, i) });
  for (const form of [typed, typed.replace(/s$/, ""), typed.replace(/es$/, ""), typed.replace(/ies$/, "y")]) {
    const exact = form && all.find((a) => a.key === form);
    if (exact) return found(exact);
  }
  if (prompt.wrong.some((name) => norm(name) === typed)) return null;
  const allowed = typed.length < 5 ? 0 : typed.length < 9 ? 1 : 2;
  let best = null;
  for (const a of all) {
    if (a.key.length < 5) continue;
    const n = slips(typed, a.key);
    if (n <= allowed && (!best || n < best.n)) best = { ...a, n };
  }
  return best && found(best);
}

// ---- nights ----

function random(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(items, rand) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Deals the whole list before anything repeats.
function deal(items, night, count) {
  const nights = Math.floor(items.length / count);
  const at = (night % nights) * count;
  return shuffle(items, random(Math.floor(night / nights) + items.length)).slice(at, at + count);
}

function tonight() {
  const now = new Date();
  return Math.max(1, Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(2026, 11, 25)) / 864e5));
}

const promptsFor = (night) => shuffle([...deal(PLACES, night, 2), ...deal(OTHERS, night, 4)], random(night));

// ---- saved results ----

const load = () => { try { return JSON.parse(localStorage.faintest) || {}; } catch { return {}; } };
const save = (data) => { try { localStorage.faintest = JSON.stringify(data); } catch { /* private mode */ } };

// ---- the sea ----

let sky;

function newSky(seed) {
  const rand = random(seed * 7919);
  const spots = [];
  for (let gap = 46; spots.length < ROUNDS; gap -= 0.1) {
    const p = [rand() * 136 - 62, rand() * 104 - 72];
    if (spots.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) > gap)) spots.push(p);
  }
  return spots.sort((a, b) => a[0] - b[0]);
}

const escape = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

function drawChart(mood = "") {
  const caught = game.results.map((r, i) => ({ ...r, at: sky[i] })).filter((r) => r.mag);
  const next = game.playing ? sky[game.round] : null;
  const light = ({ at: [x, y], name, mag }) => {
    const size = 5.4 - mag * 0.7;
    return `<circle class="glow" cx="${x}" cy="${y}" r="${size * 2.2}"/><circle class="light" cx="${x}" cy="${y}" r="${size}"/>
      ${mag >= 5 ? `<path class="rare" d="M${x} ${y - 6}v3m0 6v3m-6-6h3m6 0h3"/>` : ""}
      <text x="${Math.max(-62, Math.min(62, x))}" y="${y - 9}" text-anchor="middle">${escape(name)}</text>`;
  };
  $("lights").innerHTML = `
    ${caught.length > 1 ? `<polyline class="link" points="${caught.map((r) => r.at.join()).join(" ")}"/>` : ""}
    ${caught.map(light).join("")}${next && game.held ? light({ ...game.held, at: next }) : ""}`;
  // Glim is drawn with the tip of the lure at 0,0, so it lands on the light.
  const [x, y] = next || (!game.over && sky[game.round - 1]) || [18, 54];
  $("glim").style.transform = `translate(${x}px, ${y}px)`;
  $("glim").setAttribute("class", mood);
}

// ---- play ----

let game;
let ticker;

function start(night, daily) {
  game = { night, daily, prompts: promptsFor(night), results: [], round: 0, overrules: 1, playing: false, over: false };
  sky = newSky(night);
}

function say(text) {
  if ($("note")) $("note").textContent = text;
  $("live").textContent = text;
}

function show(html, actions = {}) {
  panel.innerHTML = html;
  for (const [id, run] of Object.entries(actions)) if ($(id)) $(id).onclick = run;
}

function home() {
  start(tonight(), true);
  const saved = load();
  if (saved.last?.night === game.night) {
    game.results = saved.last.results;
    game.title = saved.last.title;
    return finish(false);
  }
  drawChart();
  show(`
    <h1>Faintest</h1>
    <p>Glim hunts the faintest lights in the sea. Help out: six questions, lots of right answers, and the rarer yours is, the more it scores, up to 6.</p>
    <p>Once you have a light you can keep it, or go for a fainter one. Get that wrong and the first one swims off.</p>
    <p class="soft">${SECONDS} seconds each. Typos are forgiven.</p>
    <div class="row"><button id="go">Start tonight's hunt</button><button id="extra" class="plain">Practice</button></div>`,
  { go: ask, extra: practice });
}

function practice() {
  start(1000 + Math.floor(Math.random() * 1e6), false);
  ask();
}

function ask() {
  Object.assign(game, { playing: true, held: null, lost: new Set(), rejected: "", ends: Date.now() + SECONDS * 1000 });
  drawChart();
  show(`
    <p class="top"><span>${game.daily ? `Night ${game.night}` : "Practice"}, light ${game.round + 1} of ${ROUNDS}</span><span id="clock">${SECONDS}</span></p>
    <div class="bar"><i id="time"></i></div>
    <h2 id="q">${game.prompts[game.round].q}</h2>
    <form id="form"><input id="answer" aria-labelledby="q" placeholder="Type an answer" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go"></form>
    <p class="note" id="note"></p>
    <div class="row" id="choices"></div>`);
  $("form").onsubmit = (e) => { e.preventDefault(); answer($("answer").value); };
  choices();
  $("answer").focus();
  clearInterval(ticker);
  ticker = setInterval(tick, 100);
  tick();
}

function tick() {
  const left = Math.max(0, game.ends - Date.now()) / 1000;
  $("clock").textContent = Math.ceil(left);
  $("clock").className = left <= 5 ? "low" : "";
  $("time").style.transform = `scaleX(${left / SECONDS})`;
  $("bulb").style.opacity = 0.25 + (0.75 * left) / SECONDS;
  if (!left) settle();
}

function choices() {
  $("choices").innerHTML = `
    ${game.held ? `<button id="keep">Keep it</button>` : `<button id="skip" class="plain">Skip</button>`}
    ${game.rejected && game.overrules ? `<button id="overrule" class="plain">Overrule: it counts</button>` : ""}`;
  if ($("keep")) $("keep").onclick = settle;
  if ($("skip")) $("skip").onclick = settle;
  if ($("overrule")) $("overrule").onclick = overrule;
}

function answer(text) {
  text = text.trim();
  if (!text) return;
  const hit = judge(game.prompts[game.round], text);
  const held = game.held;
  $("answer").value = "";
  if (hit && held && hit.i === held.i) return say(`You already have ${held.name}.`);
  if (hit && game.lost.has(hit.i)) return say(`You lost ${hit.name}. Try another.`);
  game.rejected = "";

  if (hit && (!held || hit.mag > held.mag)) {
    game.held = hit;
    say(`${hit.name} is worth ${hit.mag.toFixed(1)}. ${hit.mag === 6 ? "Nothing is rarer." : "Keep it, or type something rarer."}`);
  } else {
    if (held) {
      if (held.i >= 0) game.lost.add(held.i);
      game.held = null;
    }
    if (!hit) game.rejected = text.slice(0, 40);
    game.dropped = held;
    const why = hit ? `${hit.name} is only ${hit.mag.toFixed(1)}.` : `"${text.slice(0, 40)}" isn't on Glim's list.`;
    say(held ? `${why} You lost ${held.name}.` : why);
  }
  drawChart(game.held ? "happy" : "sad");
  tick();
  choices();
  $("answer").focus();
}

// One a night: the player outranks the list. It also restores a light lost to the bad call.
function overrule() {
  const mine = { name: game.rejected, i: -1, mag: OVERRULED, overruled: true };
  game.overrules--;
  game.held = game.dropped && game.dropped.mag > mine.mag ? game.dropped : mine;
  if (game.held.i >= 0) game.lost.delete(game.held.i);
  game.rejected = "";
  say(game.held === mine ? `Fine, ${mine.name} counts as ${OVERRULED.toFixed(1)}.` : `Fine. You get ${game.held.name} back.`);
  drawChart("happy");
  tick();
  choices();
  $("answer").focus();
}

function settle() {
  clearInterval(ticker);
  const prompt = game.prompts[game.round];
  const { name, mag, overruled } = game.held || { name: "", mag: 0 };
  game.results.push({ q: prompt.q, name, mag, overruled });
  game.round++;
  game.held = game.dropped = null;
  game.playing = false;
  drawChart(mag ? "happy" : "sad");
  const faint = prompt.items.slice(-4).map((names) => names[0]).filter((n) => n !== name).slice(-3);
  const last = game.round === ROUNDS;
  show(`
    <p class="top"><span>${prompt.q}</span></p>
    <p class="big">${mag ? mag.toFixed(1) : "0"}</p>
    <h2>${mag ? escape(name) : "Nothing caught"}</h2>
    <p>The most obvious was ${prompt.items[0][0]}. Among the rarest: ${faint.join(", ")}.</p>
    <div class="row"><button id="next">${last ? "See your catch" : "Next light"}</button></div>`,
  { next: last ? () => finish(true) : ask });
  $("live").textContent = mag ? `${name}, worth ${mag.toFixed(1)}` : "Nothing caught";
  $("next").focus();
}

const total = () => game.results.reduce((sum, r) => sum + r.mag, 0).toFixed(1);

function finish(fresh) {
  game.over = true;
  game.round = ROUNDS;
  const saved = load();
  if (fresh && game.daily) {
    saved.streak = saved.last?.night === game.night - 1 ? saved.streak + 1 : 1;
    saved.best = Math.max(saved.best || 0, total());
    saved.last = { night: game.night, results: game.results, title: "" };
    save(saved);
  }
  drawChart("happy");
  show(`
    <p class="top"><span>${game.daily ? `Night ${game.night}` : "Practice"}</span></p>
    <p class="big">${total()} <small>out of 36</small></p>
    ${game.daily ? `<p class="soft">Best ${saved.best?.toFixed(1) ?? total()}. Streak ${saved.streak ?? 1}.</p>` : ""}
    <label class="hidden" for="title">Name your catch</label>
    <input id="title" maxlength="30" placeholder="Name your catch" autocomplete="off">
    <table>${game.results.map((r) => `<tr><td>${escape(r.name) || "Nothing"}<span>${r.q}</span></td><td>${r.mag ? r.mag.toFixed(1) : "0"}${r.overruled ? "*" : ""}</td></tr>`).join("")}</table>
    ${game.results.some((r) => r.overruled) ? `<p class="soft">* You overruled Glim.</p>` : ""}
    <div class="row"><button id="share">Copy result</button><button id="extra" class="plain">Practice</button></div>`,
  { share, extra: practice });
  $("title").value = game.title || "";
  $("title").oninput = (e) => {
    game.title = e.target.value;
    if (game.daily) { const s = load(); if (s.last) { s.last.title = game.title; save(s); } }
  };
}

async function share() {
  const marks = game.results.map((r) => (!r.mag ? "✕" : r.mag >= 5 ? "◎" : r.mag >= 3 ? "•" : "●") + (r.overruled ? "*" : "")).join(" ");
  const link = location.protocol === "file:" ? "" : `\n${location.href}`;
  const text = `Faintest ${game.daily ? `night ${game.night}` : "practice"}: ${total()}/36\n${game.title ? `${game.title}\n` : ""}${marks}${link}`;
  try {
    await navigator.clipboard.writeText(text);
    $("share").textContent = "Copied";
  } catch {
    prompt("Copy your result", text);
  }
}

home();
