import { choice, controls, fmt, INK, BLUE } from "./kit.js";
import { HALL, COLUMNS, distances, assign, cable } from "./hall-model.js";
import slots from "./hall-data.js";

const TRAYS = { edges: [600, 23400], a: [3000, 21000], b: [4500, 19500], c: [7500, 16500], d: [9000, 15000] };
const START = 42460, BEST = 21708.4, ANSWER = [82, 41, 85, 62, 63, 84, 86, 64], NAMES = ["Leaf 1", "Leaf 2", "Leaf 3", "Leaf 4", "Spine 1", "Spine 2", "Spine 3", "Spine 4"];
export default function (el) {
  el.innerHTML = `<div class="view"><p class="headline" role="status"></p><svg class="room" viewBox="250 1250 23500 15300" role="group" aria-label="The hall seen from above. The eight dark racks can be moved."><g class="trays"></g><g class="cables"></g><g class="racks"></g><g class="columns"></g><g class="nets"></g></svg>
    <div class="score" aria-hidden="true"><span></span></div><p class="ends"><span>${fmt(START)} m, the usual layout</span><span>${fmt(BEST)} m, the project’s best</span></p></div>
  <div class="dials"><p class="hint">Drag the eight dark racks, or tap one and then tap the place where it should go. Each time you let go, the 127 servers are given the best places that remain, which takes the computer a few milliseconds.</p>
    ${choice("tray", "Cross-trays", [["edges", "At the walls"], ["a", "3 m in"], ["b", "4.5 m in"], ["c", "7.5 m in"], ["d", "9 m in"]])}
    <p class="acts"><button type="button" class="hintme">Make ten small moves for me</button> <button type="button" class="reset">Start again</button> <button type="button" class="reveal">Show the project’s answer</button></p></div>`;
  const $ = s => el.querySelector(s), room = $(".room"); let D, net, home, metres, best = Infinity, held = -1, chosen = -1, moved;
  const read = controls($(".dials"), {}, () => { measure(); solve(); });
  const box = (i, extra = "") => `<rect x="${slots[i].x + 40}" y="${slots[i].y + 40}" width="720" height="1120" ${extra}/>`;
  $(".columns").innerHTML = COLUMNS.map(([x, y]) => `<rect x="${x - 250}" y="${y - 250}" width="500" height="500"/>`).join("");
  const measure = () => { D = distances(slots, TRAYS[read().tray]); };
  function solve(quiet) {
    home = assign(D, net); const r = cable(D, net, home); metres = r.installed; if (quiet) return metres;
    best = Math.min(best, metres);
    const rows = [...new Set(slots.map(s => s.tray))];
    $(".trays").innerHTML = `<path d="${rows.map(y => `M1200 ${y}H22800`).join("")}${TRAYS[read().tray].map(x => `M${x} ${rows[0]}V${rows.at(-1)}`).join("")}"/>`;
    $(".racks").innerHTML = slots.map((_, i) => net.includes(i) ? "" : box(i, `class="u${home.has(i) ? home.get(i) + 1 : 0}"`)).join("");
    $(".cables").innerHTML = `<path d="${[...home].map(([i, g]) => `M${slots[i].cx} ${slots[i].y + 600}L${slots[net[g]].cx} ${slots[net[g]].y + 600}`).join("")}"/><path class="trunk" d="${[0, 1, 2, 3].flatMap(a => [4, 5, 6, 7].map(b => `M${slots[net[a]].cx} ${slots[net[a]].y + 600}L${slots[net[b]].cx} ${slots[net[b]].y + 600}`)).join("")}"/>`;
    $(".nets").innerHTML = net.map((i, k) => `<g tabindex="0" role="button" data-k="${k}" aria-label="${NAMES[k]}, position ${i + 1}. Use the arrow keys to move it."><rect x="${slots[i].x + 30}" y="${slots[i].y - 60}" width="740" height="1320"/><text x="${slots[i].cx}" y="${slots[i].y + 780}">${k < 4 ? k + 1 : "S"}</text></g>`).join("");
    const saved = START - metres;
    $(".headline").innerHTML = `<b>${fmt(metres)} m</b> of cable. ${saved > 50 ? `That is ${fmt(saved)} m less than the usual layout.` : saved < -50 ? `That is ${fmt(-saved)} m more than the usual layout.` : ""} ${r.over ? `${r.over} cables are over the recommended length.` : "Every cable is within the recommended length."} ${metres < BEST - .1 ? "<b>You have beaten the project.</b>" : best < metres - 1 ? `Your best so far is ${fmt(best)} m.` : ""}`;
    $(".score span").style.width = `${Math.max(0, Math.min(100, 100 * (START - metres) / (START - BEST)))}%`;
  }
  const where = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(room.getScreenCTM().inverse()); let k = 0, m = Infinity; slots.forEach((s, i) => { const d = Math.hypot(s.cx - p.x, s.y + 600 - p.y); if (d < m) { m = d; k = i; } }); return k; };
  const move = (k, i) => { if (i < 0 || i >= slots.length) return; const j = net.indexOf(i); net = [...net]; if (j >= 0) net[j] = net[k]; net[k] = i; solve(); };
  const grab = e => { const g = e.target.closest("[data-k]"); return g ? +g.dataset.k : -1; };
  const mark = k => { chosen = k; room.querySelectorAll("[data-k]").forEach(g => g.classList.toggle("chosen", +g.dataset.k === k)); };
  room.addEventListener("pointerdown", e => { held = grab(e); moved = false; if (held < 0) return; e.preventDefault(); room.setPointerCapture(e.pointerId); room.classList.add("held"); });
  room.addEventListener("click", e => { // a tap chooses a rack, and the next tap sends it somewhere
    if (moved) return;
    const i = where(e), k = net.indexOf(i);
    if (chosen >= 0 && net[chosen] !== i) { const c = chosen; mark(-1); move(c, i); } else mark(k === chosen ? -1 : k);
  });
  room.addEventListener("pointermove", e => { if (held < 0) return; const i = where(e); if (i !== net[held]) { moved = true; mark(-1); move(held, i); } });
  for (const end of ["pointerup", "pointercancel"]) room.addEventListener(end, () => { held = -1; room.classList.remove("held"); });
  room.addEventListener("keydown", e => {
    const g = e.target.closest("[data-k]"); if (!g || !e.key.startsWith("Arrow")) return; e.preventDefault();
    const k = +g.dataset.k, s = slots[net[k]], up = { ArrowUp: -1, ArrowDown: 1 }[e.key];
    const near = up ? slots.map((t, i) => [Math.abs(t.cx - s.cx), i]).filter(([, i]) => slots[i].row === s.row + up).sort((a, b) => a[0] - b[0])[0]?.[1] : net[k] + (e.key === "ArrowLeft" ? -1 : 1);
    if (near !== undefined) { move(k, near); room.querySelector(`[data-k="${k}"]`).focus(); }
  });
  const usual = () => { net = ["L1", "L2", "L3", "L4", "S1", "S2", "S3", "S4"].map(n => slots.findIndex(s => s.id === n)); };
  $(".reset").onclick = () => { usual(); el.querySelector("[value=edges]").checked = true; measure(); solve(); };
  $(".reveal").onclick = () => { net = [...ANSWER]; el.querySelector("[value=d]").checked = true; measure(); solve(); };
  $(".hintme").onclick = () => { // plain hill climbing, which is why it gets stuck where you might not
    for (let n = 0; n < 10; n++) {
      const from = [...net]; let low = solve(true), pick = from;
      for (let k = 0; k < 8; k++) for (const d of [-2, -1, 1, 2, -24, 24]) { const i = from[k] + d; if (i < 0 || i >= slots.length || from.includes(i)) continue; net = [...from]; net[k] = i; const m = solve(true); if (m < low - 1e-6) { low = m; pick = net; } }
      net = pick; if (pick === from) break;
    }
    solve();
  };
  usual(); measure(); solve();
}
