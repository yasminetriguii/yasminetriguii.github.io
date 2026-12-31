// Invented offices with invented budgets. Nothing here comes from a real organization.
import { random, normal } from "./kit.js";

const SHAPES = { // share of the year's budget spent each month
  steady: m => 1, project: m => .4 + 1.5 * Math.exp(-((m - 6) ** 2) / 6), grants: m => m === 2 || m === 8 ? 4.2 : .35, "year end": m => .7 + (m > 9 ? 1.5 : 0),
};
const norm = a => { const t = a.reduce((s, x) => s + x); return a.map(x => x / t); };

/** `count` offices, `planted` of which have a genuine problem this year. */
export function offices(count, planted, seed) {
  const r = random(seed), kinds = Object.keys(SHAPES);
  const list = Array.from({ length: count }, (_, id) => {
    const kind = kinds[Math.floor(r() * 4)], size = Math.exp(11.5 + 1.1 * normal(r));
    const year = () => norm(Array.from({ length: 12 }, (_, m) => Math.max(.02, SHAPES[kind](m) * (1 + .22 * normal(r)))));
    return { id, kind, size, last: year(), now: year(), problem: null };
  });
  const order = list.map((_, i) => i).sort(() => r() - .5).slice(0, planted);
  order.forEach((i, k) => {
    const o = list[i], a = [...o.now];
    if (k % 3 === 0) { o.problem = "stopped spending in the autumn"; for (let m = 7; m < 12; m++) a[m] *= .12; }
    if (k % 3 === 1) { o.problem = "one payment entered twice"; const m = 1 + Math.floor(r() * 10); a[m] += .22; }
    if (k % 3 === 2) { o.problem = "money moved to the final month"; const cut = a.slice(0, 9).map(x => x * .4); cut.forEach((x, m) => a[m] -= x); a[11] += cut.reduce((s, x) => s + x); }
    o.now = norm(a);
  });
  return list;
}
const gap = (a, b) => Math.sqrt(a.reduce((s, x, i) => s + (x - b[i]) ** 2, 0));
/** How odd each office looks. Higher is odder. */
export function score(list, method) {
  const typical = norm(Array.from({ length: 12 }, (_, m) => list.reduce((s, o) => s + o.now[m], 0)));
  if (method === "everyone") return list.map(o => gap(o.now, typical));
  if (method === "history") return list.map(o => gap(o.now, o.last));
  if (method === "size") return list.map(o => o.size);
  const near = o => list.filter(p => p !== o).map(p => [gap(p.last, o.last), p]).sort((a, b) => a[0] - b[0]).slice(0, 12).map(p => p[1]);
  return list.map(o => { const n = near(o); return gap(o.now, Array.from({ length: 12 }, (_, m) => n.reduce((s, p) => s + p.now[m], 0) / n.length)); });
}
export const flag = (scores, n) => new Set(scores.map((s, i) => [s, i]).sort((a, b) => b[0] - a[0]).slice(0, n).map(x => x[1]));
