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

// ---- chart ----

let sky;

function newSky(seed) {
  const rand = random(seed * 7919);
  const inside = (r) => {
    const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * r;
    return [Math.cos(a) * d, Math.sin(a) * d];
  };
  const spots = [];
  for (let gap = 46; spots.length < ROUNDS; gap -= 0.1) {
    const p = inside(72);
    if (spots.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) > gap)) spots.push(p);
  }
  spots.sort((a, b) => a[0] - b[0]);
  const dust = Array.from({ length: 170 }, () => [...inside(94), 0.15 + rand() ** 4 * 0.75]);
  return { spots, dust, tilt: rand() * 180 };
}

const escape = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

function drawChart() {
  const { spots, dust, tilt } = sky;
  const lines = Array.from({ length: 12 }, (_, i) => `<path class="grid" d="M0-24V-96" transform="rotate(${i * 30})"/>`).join("");
  const charted = game.results.map((r, i) => ({ ...r, at: spots[i] })).filter((r) => r.mag);
  const star = ({ at: [x, y], name, mag }, held) => {
    const size = 5.2 - mag * 0.7;
    const tx = Math.max(-62, Math.min(62, x));
    return `<circle class="star ${held ? "held" : ""}" cx="${x}" cy="${y}" r="${size}"/>
      ${mag >= 5 ? `<circle class="ring" cx="${x}" cy="${y}" r="4"/>` : ""}
      <text x="${tx}" y="${y + 10.5}" text-anchor="middle">${escape(name)}</text>`;
  };
  const next = game.round < ROUNDS && !game.over && game.playing ? spots[game.round] : null;
  $("chart").innerHTML = `
    <clipPath id="disc"><circle r="96"/></clipPath>
    <g clip-path="url(#disc)"><path class="band" d="M-110 24Q-30-26 110 6" transform="rotate(${tilt})"/></g>
    <circle class="grid" r="24"/><circle class="grid" r="48"/><circle class="grid" r="72"/>${lines}
    ${dust.map(([x, y, r]) => `<circle class="dust" cx="${x}" cy="${y}" r="${r}"/>`).join("")}
    <circle class="rim" r="96"/>
    <circle class="time" id="time" r="99" pathLength="1" stroke-dasharray="0 1" transform="rotate(-90)"/>
    ${charted.length > 1 ? `<polyline class="link" points="${charted.map((r) => r.at.join()).join(" ")}"/>` : ""}
    ${next && !game.held ? `<path class="spot" d="M${next[0] - 4} ${next[1]}h8m-4-4v8"/>` : ""}
    ${charted.map((r) => star(r)).join("")}
    ${next && game.held ? star({ ...game.held, at: next }, true) : ""}`;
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
    <p>Six questions with lots of right answers. Obvious answers are bright stars, worth little. The rare ones are faint, worth up to 6.</p>
    <p>Once you find a star you can chart it, or look deeper for a fainter one. Get that wrong and you lose the star you had.</p>
    <p class="soft">${SECONDS} seconds each. Typos are forgiven.</p>
    <div class="row"><button id="go">Start tonight's sky</button><button id="extra" class="plain">Practice</button></div>`,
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
    <p class="top"><span>${game.daily ? `Night ${game.night}` : "Practice"}, star ${game.round + 1} of ${ROUNDS}</span><span id="clock">${SECONDS}</span></p>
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
  $("time").setAttribute("stroke-dasharray", `${left / SECONDS} 1`);
  if (!left) settle();
}

function choices() {
  $("choices").innerHTML = `
    ${game.held ? `<button id="keep">Chart it</button>` : `<button id="skip" class="plain">Skip</button>`}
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
    say(`${hit.name} is magnitude ${hit.mag.toFixed(1)}. ${hit.mag === 6 ? "Nothing is fainter." : "Chart it, or type something fainter."}`);
  } else {
    if (held) {
      if (held.i >= 0) game.lost.add(held.i);
      game.held = null;
    }
    if (!hit) game.rejected = text.slice(0, 40);
    game.dropped = held;
    const why = hit ? `${hit.name} is only ${hit.mag.toFixed(1)}.` : `"${text.slice(0, 40)}" isn't on the chart.`;
    say(held ? `${why} You lost ${held.name}.` : why);
  }
  drawChart();
  tick();
  choices();
  $("answer").focus();
}

// One a night: the player outranks the list. It also restores a star lost to the bad call.
function overrule() {
  const mine = { name: game.rejected, i: -1, mag: OVERRULED, overruled: true };
  game.overrules--;
  game.held = game.dropped && game.dropped.mag > mine.mag ? game.dropped : mine;
  if (game.held.i >= 0) game.lost.delete(game.held.i);
  game.rejected = "";
  say(game.held === mine ? `Fine, ${mine.name} counts as ${OVERRULED.toFixed(1)}.` : `Fine. You get ${game.held.name} back.`);
  drawChart();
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
  drawChart();
  const faint = prompt.items.slice(-4).map((names) => names[0]).filter((n) => n !== name).slice(-3);
  const last = game.round === ROUNDS;
  show(`
    <p class="top"><span>${prompt.q}</span></p>
    <p class="big">${mag ? mag.toFixed(1) : "0"}</p>
    <h2>${mag ? escape(name) : "No star charted"}</h2>
    <p>The brightest was ${prompt.items[0][0]}. Among the faintest: ${faint.join(", ")}.</p>
    <div class="row"><button id="next">${last ? "See your constellation" : "Next star"}</button></div>`,
  { next: last ? () => finish(true) : ask });
  $("live").textContent = mag ? `${name}, magnitude ${mag.toFixed(1)}` : "No star charted";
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
  drawChart();
  show(`
    <p class="top"><span>${game.daily ? `Night ${game.night}` : "Practice"}</span></p>
    <p class="big">${total()} <small>out of 36</small></p>
    ${game.daily ? `<p class="soft">Best ${saved.best?.toFixed(1) ?? total()}. Streak ${saved.streak ?? 1}.</p>` : ""}
    <label class="hidden" for="title">Name your constellation</label>
    <input id="title" maxlength="30" placeholder="Name your constellation" autocomplete="off">
    <table>${game.results.map((r) => `<tr><td>${escape(r.name) || "No star"}<span>${r.q}</span></td><td>${r.mag ? r.mag.toFixed(1) : "0"}${r.overruled ? "*" : ""}</td></tr>`).join("")}</table>
    ${game.results.some((r) => r.overruled) ? `<p class="soft">* You overruled the chart.</p>` : ""}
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
