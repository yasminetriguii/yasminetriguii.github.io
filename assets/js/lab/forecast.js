import { slider, controls, canvas, fmt, font, INK, BLUE, MID, RUST, SOFT, PALE } from "./kit.js";
import { cohort, stated, auc, slope, brier, groups, survival } from "./forecast-model.js";

export default function (el) {
  el.innerHTML = `<div class="view"><div class="tallies" role="status"></div><div class="two">
      <figure><canvas class="calib" role="img" aria-label="Stated risk against what happened, in ten groups"></canvas><figcaption>Each dot is a tenth of the patients. On the diagonal, the forecaster means what it says.</figcaption></figure>
      <figure><canvas class="curves" role="img" aria-label="Survival over six months for three groups of patients"></canvas><figcaption>Survival over six months for the lowest, middle and highest third by stated risk.</figcaption></figure></div></div>
  <div class="dials">${slider("insight", "Insight", 0, 100, 80)}${slider("drama", "Confidence", 30, 250, 100, 10)}${slider("gloom", "Mood", -15, 15, 0)}
    ${slider("n", "Patients", 100, 3000, 3000, 100)}${slider("lost", "Lost before six months", 0, 60, 0, 10)}${slider("line", "Treat above a stated risk of", 5, 95, 50, 5)}</div>`;
  const $ = s => el.querySelector(s), everyone = cohort(3000, 4); let v, people, said, died, g;
  const read = controls($(".dials"), {
    insight: x => `${x}%`, drama: x => x === 100 ? "as it should be" : x > 100 ? `${fmt(x / 100, 1)} times too much` : `${fmt(x / 100, 1)} of what it should be`,
    gloom: x => x ? x > 0 ? "pessimistic" : "optimistic" : "neutral", n: x => fmt(x), lost: x => `${x}%`, line: x => `${x}%`,
  }, work);
  function work() {
    v = read(); people = everyone.slice(0, v.n); died = people.map(p => p.died); said = people.map(p => stated(p, { insight: v.insight / 100, drama: v.drama / 100, gloom: v.gloom / 8 })); g = groups(said, died);
    const A = auc(said, died), wrongly = said.reduce((s, x, i) => s + (x >= v.line / 100 && !died[i]), 0), missed = said.reduce((s, x, i) => s + (x < v.line / 100 && died[i]), 0);
    $(".tallies").innerHTML = [["Ranks a pair correctly", `${Math.round(A * 100)}%`, "The AUC. Confidence and mood cannot change it."], ["Calibration slope", v.insight ? fmt(slope(said, died), 2) : "none", "1 is right. Lower means too sure."], ["Treated needlessly", fmt(wrongly), `of ${fmt(died.filter(d => !d).length)} who lived`], ["Missed", fmt(missed), `of ${fmt(died.filter(d => d).length)} who died`]].map(([a, b, c]) => `<div><span>${a}</span><b>${b}</b><small>${c}</small></div>`).join("");
    calib(); curves();
  }
  const frame = (c, w, h, L, B, x, y) => { c.strokeStyle = SOFT; c.lineWidth = 1; c.beginPath(); c.moveTo(L, 24); c.lineTo(L, h - B); c.lineTo(w - 6, h - B); c.stroke(); font(c, 13); c.fillStyle = SOFT; c.fillText(y, 0, 13); c.textAlign = "right"; c.fillText(x, w - 6, h - 6); c.textAlign = "left"; };
  const calib = canvas($(".calib"), (c, w, h) => {
    const L = 8, B = 26, X = p => L + (w - L - 14) * p, Y = p => h - B - (h - B - 28) * p;
    frame(c, w, h, L, B, "Stated risk", "Share who died");
    c.setLineDash([3, 5]); c.strokeStyle = MID; c.beginPath(); c.moveTo(X(0), Y(0)); c.lineTo(X(1), Y(1)); c.stroke(); c.setLineDash([]);
    c.strokeStyle = c.fillStyle = BLUE; c.lineWidth = 2;
    c.strokeStyle = MID; for (const q of g) { const e = 1.96 * Math.sqrt(Math.max(.0004, q.seen * (1 - q.seen)) / q.n); c.beginPath(); c.moveTo(X(q.said), Y(Math.min(1, q.seen + e))); c.lineTo(X(q.said), Y(Math.max(0, q.seen - e))); c.stroke(); }
    c.strokeStyle = INK; c.beginPath(); g.forEach(q => c.lineTo(X(q.said), Y(q.seen))); c.stroke(); c.fillStyle = INK; for (const q of g) { c.beginPath(); c.arc(X(q.said), Y(q.seen), 4.5, 0, 7); c.fill(); }
    c.strokeStyle = RUST; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X(v.line / 100), Y(0)); c.lineTo(X(v.line / 100), Y(1)); c.stroke();
  });
  const curves = canvas($(".curves"), (c, w, h) => {
    const L = 8, B = 26, X = t => L + (w - L - 14) * t / 180, Y = s => h - B - (h - B - 28) * s; frame(c, w, h, L, B, "Six months", "Share alive");
    const order = said.map((s, i) => [s, i]).sort((a, b) => a[0] - b[0]).map(a => a[1]), k = Math.floor(order.length / 3);
    [MID, BLUE, INK].forEach((colour, t) => {
      const line = survival(order.slice(t * k, (t + 1) * k).map(i => { const p = people[i]; return { days: p.days, until: p.leave < 360 * v.lost / 100 ? p.leave / (v.lost / 100) / 2 : 999 }; }));
      c.strokeStyle = colour; c.lineWidth = 2.5; c.beginPath(); let last = 1; for (const [x, s] of line) { c.lineTo(X(x), Y(last)); c.lineTo(X(x), Y(s)); last = s; } c.stroke();
      font(c, 13, 500); c.fillStyle = colour; const say = ["Lowest", "Middle", "Highest"][t]; c.textAlign = "right"; c.fillText(say, w - 12, Y(last) - 13); c.textAlign = "left";
    });
  });
  work();
}
