import { slider, choice, controls, canvas, fmt, font, random, normal, shuffle, INK, BLUE, MID, RUST, SOFT, PALE } from "./kit.js";
import { round, running, total, pairwise, kahan } from "./sum-model.js";

const LISTS = {
  bills: r => Array.from({ length: 200 }, () => Math.round(100 * Math.exp(3 + 1.2 * normal(r))) / 100),
  cancel: r => { const a = Array.from({ length: 100 }, () => Math.round(1e3 * normal(r)) / 10); return a.concat(a.map(x => -x + .1)); },
  ones: () => Array(4096).fill(1),
  mixed: r => Array.from({ length: 200 }, (_, i) => i < 4 ? 1e4 : Math.round(100 * r()) / 100),
};
const NAMED = { 4: "", 8: "BF16, common in AI chips", 11: "FP16", 24: "ordinary single precision", 53: "ordinary double precision" };

export default function (el) {
  el.innerHTML = `<div class="view"><p class="headline" role="status"></p><canvas class="spread" role="img" aria-label="Every answer found by adding the same numbers in five hundred different orders"></canvas>
    <canvas class="walk" role="img" aria-label="The running total in the order chosen"></canvas></div>
  <div class="dials">${choice("list", "Add up", [["bills", "200 restaurant bills"], ["mixed", "4 large numbers, 196 small"], ["cancel", "Gains and losses"], ["ones", "The number 1, 4,096 times"]])}
    ${slider("bits", "Digits kept, in binary", 4, 24, 11)}
    ${choice("order", "Order", [["given", "As they come"], ["up", "Smallest first"], ["down", "Largest first"], ["pairs", "In pairs"], ["kahan", "Carry the crumbs"]])}
    <p class="acts"><button type="button" class="again">Different numbers</button></p></div>`;
  const $ = s => el.querySelector(s); let seed = 7, a, orders, answers, exact, picked, path;
  const read = controls($(".dials"), { bits: x => `${x}${NAMED[x] ? ", " + NAMED[x] : ""}` }, (v, name) => { if (name === "list") fresh(); else work(); });
  const cost = x => Math.abs(x) < 1e5 ? fmt(x, Number.isInteger(x) ? 0 : 2) : fmt(x);
  const sorted = v => v.order === "up" ? [...a].sort((p, q) => Math.abs(p) - Math.abs(q)) : v.order === "down" ? [...a].sort((p, q) => Math.abs(q) - Math.abs(p)) : a;
  function work() {
    const v = read(); exact = a.reduce((s, x) => s + Math.round(x * 100), 0) / 100;
    answers = orders.map(o => total(o, v.bits));
    picked = v.order === "pairs" ? pairwise(a, v.bits) : v.order === "kahan" ? kahan(a, v.bits) : total(sorted(v), v.bits);
    path = running(sorted(v), v.bits);
    const n = new Set(answers).size;
    $(".headline").innerHTML = `<b>${n === 1 ? "One answer" : `${n} different answers`}</b> from ${orders.length} orders of the same ${fmt(a.length)} numbers. The true total is ${cost(exact)}, and your order gives ${cost(picked)}.`;
    spread(); walk();
  }
  const spread = canvas($(".spread"), (c, w, h) => {
    const all = [...answers, exact, picked], lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo || Math.abs(exact) * .02 || 1) * .06, X = v => 14 + (w - 28) * (v - lo + pad) / (hi - lo + 2 * pad), base = h - 44, tally = new Map();
    for (const x of answers) { const k = Math.round(X(x) / 7); tally.set(k, (tally.get(k) ?? 0) + 1); }
    const most = Math.max(...tally.values());
    c.fillStyle = MID; for (const [k, n] of tally) { const t = Math.max(3, (base - 30) * n / most); c.fillRect(k * 7 - 3, base - t, 6, t); }
    c.strokeStyle = SOFT; c.beginPath(); c.moveTo(0, base + .5); c.lineTo(w, base + .5); c.stroke();
    font(c, 14, 500);
    const flagAt = (x, label, colour, y) => { c.strokeStyle = c.fillStyle = colour; c.lineWidth = 2; c.beginPath(); c.moveTo(X(x), y > base ? base - 8 : 18); c.lineTo(X(x), base + (y > base ? 10 : 0)); c.stroke(); c.lineWidth = 1; const t = c.measureText(label).width; c.fillText(label, Math.min(w - t, Math.max(0, X(x) - t / 2)), y); };
    flagAt(exact, "true total", INK, 12); flagAt(picked, `your order: ${cost(picked)}`, RUST, base + 28);
  });
  const walk = canvas($(".walk"), (c, w, h) => {
    const top = 24, all = path.concat(exact, 0), lo = Math.min(...all), hi = Math.max(...all), Y = v => h - 8 - (h - top - 14) * (v - lo) / (hi - lo || 1); let t = 0;
    const line = (f, colour, wide) => { c.strokeStyle = colour; c.lineWidth = wide; c.beginPath(); path.forEach((p, i) => c.lineTo(i / (path.length - 1) * w, Y(f(p, i)))); c.stroke(); };
    const right = sorted(read()); line((_, i) => t += right[i], MID, 1.5); line(p => p, RUST, 2.5);
    font(c, 14, 500); c.fillStyle = SOFT; c.fillText("The running total, one number at a time", 0, 13);
  });
  function fresh() { const r = random(seed); a = LISTS[read().list](r); orders = Array.from({ length: a.length > 1000 ? 40 : 500 }, () => shuffle(a, r)); work(); }
  $(".again").onclick = () => { seed++; fresh(); };
  fresh();
}
