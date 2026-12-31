// An invented cohort, a forecaster with adjustable faults, and the usual measurements of both.
import { random, normal } from "./kit.js";
export const sigmoid = x => 1 / (1 + Math.exp(-x)), logit = p => Math.log(p / (1 - p));

/** Patients with a true risk of death within six months and a time of death drawn to match it. */
export function cohort(n, seed) {
  const r = random(seed);
  return Array.from({ length: n }, () => {
    const x = 1.5 * normal(r) - .1, risk = sigmoid(x), days = -180 * Math.log(1 - r()) / -Math.log(1 - risk);
    return { x, risk, days, died: days <= 180, noise: normal(r), leave: 360 * r() };
  });
}
/** `insight` 0 to 1, `drama` stretches the stated odds, `gloom` shifts them. */
export const stated = (p, { insight, drama, gloom }) => {
  const signal = insight * p.x + Math.sqrt(1 - insight ** 2) * 1.35 * p.noise - .1;
  const honest = signal * (insight || 1) / Math.sqrt(1 + .63 * (1 - insight ** 2)); // what is still unknown pulls an honest estimate towards one half
  return sigmoid(drama * honest + gloom);
};

export function auc(said, died) {
  const a = said.map((s, i) => [s, died[i]]).sort((p, q) => p[0] - q[0]);
  let rank = 0, pos = 0;
  for (let i = 0; i < a.length;) { let j = i; while (j < a.length && a[j][0] === a[i][0]) j++; for (let k = i; k < j; k++) if (a[k][1]) { rank += (i + j + 1) / 2; pos++; } i = j; }
  return (rank - pos * (pos + 1) / 2) / (pos * (a.length - pos));
}
export function slope(said, died) { // logistic regression of the outcome on the stated log-odds
  let a = 0, b = 0;
  for (let it = 0; it < 25; it++) {
    let g0 = 0, g1 = 0, h00 = 0, h01 = 0, h11 = 0;
    said.forEach((s, i) => { const x = logit(Math.min(.9999, Math.max(.0001, s))), p = sigmoid(a + b * x), e = died[i] - p, w = p * (1 - p); g0 += e; g1 += e * x; h00 += w; h01 += w * x; h11 += w * x * x; });
    const d = h00 * h11 - h01 * h01; a += (h11 * g0 - h01 * g1) / d; b += (h00 * g1 - h01 * g0) / d;
  }
  return b;
}
export const brier = (said, died) => said.reduce((t, s, i) => t + (s - died[i]) ** 2, 0) / said.length;
export function groups(said, died, k = 10) {
  const a = said.map((s, i) => [s, +died[i]]).sort((p, q) => p[0] - q[0]);
  return Array.from({ length: k }, (_, g) => { const s = a.slice(Math.floor(g * a.length / k), Math.floor((g + 1) * a.length / k)), n = s.length; return { n, said: s.reduce((t, x) => t + x[0], 0) / n, seen: s.reduce((t, x) => t + x[1], 0) / n }; });
}
/** Kaplan and Meier's estimate of survival, for people who may leave before anything happens. */
export function survival(people) {
  const a = people.map(p => ({ t: Math.min(p.days, p.until), died: p.days <= p.until })).sort((p, q) => p.t - q.t);
  let s = 1, left = a.length; const out = [[0, 1]];
  for (const p of a) { if (p.t > 180) break; if (p.died) { s *= 1 - 1 / left; out.push([p.t, s]); } left--; }
  return out.concat([[180, s]]);
}
