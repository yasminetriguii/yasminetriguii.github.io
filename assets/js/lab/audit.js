import { slider, choice, controls, fmt, INK, BLUE, RUST, MID } from "./kit.js";
import { offices, score, flag } from "./audit-model.js";

const WHY = {
  everyone: "You compared every office with the average of all of them. That finds the unusual offices, which is not the same as the ones in trouble.",
  history: "You compared each office with its own last year. That forgives an odd office for being odd in its usual way.",
  peers: "You compared each office with the twelve whose last year looked most like its own.",
  size: "You sent people to the biggest budgets. Large offices are no likelier to have a problem here, so this does about as well as chance.",
  hand: "You chose by eye. Click any office to see what was going on there.",
};
export default function (el) {
  el.innerHTML = `<div class="view"><p class="headline" role="status"></p><div class="offices" role="group" aria-label="160 offices. Choose the ones to visit."></div><p class="reading"></p></div>
  <div class="dials">${choice("method", "Choose by", [["hand", "My own eye"], ["size", "Largest budget"], ["everyone", "Unlike everybody"], ["history", "Unlike last year"], ["peers", "Unlike its peers"]])}
    ${slider("visits", "Visits you can afford", 4, 40, 8)}${slider("planted", "Offices with a real problem", 0, 12, 8)}
    <p class="acts"><button type="button" class="main">Send the reviewers</button> <button type="button" class="again">New year</button></p></div>`;
  const $ = s => el.querySelector(s), grid = $(".offices"), COUNT = 160; let seed = 11, list, picked = new Set(), open = false;
  const read = controls($(".dials"), { visits: x => `${x} of ${COUNT}`, planted: x => x ? x : "none" }, (v, name) => { if (name === "planted") fresh(); else { open = false; if (name === "visits" && v.method === "hand") picked = new Set([...picked].slice(0, v.visits)); choose(); } });
  const spark = o => { const t = Math.max(.24, ...o.now), Y = v => 26 - 24 * v / t, d = a => a.map((v, m) => `${m ? "L" : "M"}${(m * 5.2 + 2).toFixed(1)} ${Y(v).toFixed(1)}`).join(""); return `<svg viewBox="0 0 61 28" aria-hidden="true"><path class="last" d="${d(o.last)}"/><path d="${d(o.now)}"/></svg>`; };
  function choose() { const v = read(); if (v.method !== "hand") picked = flag(score(list, v.method), v.visits); show(); }
  function show() {
    const v = read(), real = list.filter(o => o.problem), hit = real.filter(o => picked.has(o.id)).length;
    [...grid.children].forEach((b, i) => { b.setAttribute("aria-pressed", picked.has(i)); b.classList.toggle("real", open && !!list[i].problem); b.classList.toggle("miss", open && picked.has(i) && !list[i].problem); });
    $(".headline").innerHTML = open
      ? real.length ? `<b>${hit} of ${real.length}</b> problems found in ${picked.size} visits. ${fmt(picked.size - hit)} of the visits were to offices with nothing wrong.` : `<b>There was nothing to find.</b> You still had a list of ${picked.size} suspects, in order of suspicion.`
      : `<b>${picked.size} of ${v.visits}</b> visits planned. Each square is one office. The dark line is this year's spending by month and the pale one is last year's.`;
    $(".reading").textContent = open ? WHY[v.method] : "";
  }
  function fresh() {
    open = false; list = offices(COUNT, read().planted, seed); if (read().method === "hand") picked = new Set();
    grid.innerHTML = list.map(o => `<button type="button" aria-pressed="false" aria-label="Office ${o.id + 1}">${spark(o)}</button>`).join(""); choose();
  }
  grid.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return; const i = [...grid.children].indexOf(b);
    if (open) { $(".reading").textContent = `Office ${i + 1}: ${list[i].problem ?? "nothing wrong"}. Its usual pattern is ${{ steady: "even spending", project: "one project in the middle of the year", grants: "two large payments", "year end": "a rush in the final months" }[list[i].kind]}.`; return; }
    if (read().method !== "hand") { el.querySelector("[value=hand]").checked = true; }
    picked = new Set(picked); if (picked.has(i)) picked.delete(i); else if (picked.size < read().visits) picked.add(i); show();
  });
  $(".main").onclick = () => { if (picked.size) { open = true; show(); } else $(".reading").textContent = "Choose some offices first. Click the ones that look wrong to you."; }; $(".again").onclick = () => { seed++; fresh(); };
  fresh();
}
