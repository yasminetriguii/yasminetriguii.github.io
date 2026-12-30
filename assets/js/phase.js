// The figure in the Separatrix project. Integrates the queueing model from wherever the visitor clicks
// and draws the path it takes. Model and parameters: scripts/make_figures.py.
import m from "./phase-data.js";

const W = 1000, H = 860, STEP = 0.02, LIMIT = 60, KEEP = 14;
const still = matchMedia("(prefers-reduced-motion: reduce)");
const NS = "http://www.w3.org/2000/svg";

function timeout(q) {
  const x = Math.max(0, q) / m.step, i = Math.floor(x);
  if (i >= m.p.length - 1) return 1;
  return m.p[i] + (m.p[i + 1] - m.p[i]) * (x - i);
}

function rate(q, o) {
  const offered = m.lam + m.theta * o;
  return [offered - m.mu * Math.min(Math.max(q, 0), m.c), m.gamma * timeout(q) * offered - m.theta * o];
}

/** Follow the model from (q, o). Returns the path, whether it recovers, and after how long. */
export function follow(q, o) {
  const path = [[q, o]];
  let seconds = null;
  for (let t = 0; t < LIMIT; t += STEP) {
    const [a, b] = rate(q, o);
    const [c, d] = rate(q + a * STEP / 2, o + b * STEP / 2); // midpoint rule
    q = Math.max(0, q + c * STEP);
    o = Math.max(0, o + d * STEP);
    path.push([q, o]);
    if (seconds === null && q <= m.c && o <= m.saddle[1] / 2) seconds = t; // retries now fit in spare capacity
    if (seconds !== null && o < 0.5) break;
    if (q > m.qMax * 1.6 || o > m.oMax * 2) break;
  }
  return { path, recovers: seconds !== null, seconds };
}

export default function (figure) {
  const svg = figure.querySelector("svg"), runs = svg.querySelector(".runs");
  const fate = figure.querySelector(".fate");
  const boundary = figure.querySelector("[data-act=boundary]");
  svg.setAttribute("preserveAspectRatio", "xMinYMax slice");
  const x = q => q / m.qMax * W, y = o => H - o / m.oMax * H;

  function run(q, o, speak = true) {
    const { path, recovers, seconds } = follow(q, o);
    const g = document.createElementNS(NS, "g");
    if (!recovers) g.classList.add("lost");
    const line = document.createElementNS(NS, "path"), dot = document.createElementNS(NS, "circle");
    line.setAttribute("d", "M" + path.filter((_, i) => i % 4 === 0 || i === path.length - 1)
      .map(([a, b]) => `${x(a).toFixed(1)} ${y(b).toFixed(1)}`).join("L"));
    dot.setAttribute("cx", x(q)); dot.setAttribute("cy", y(o)); dot.setAttribute("r", 11);
    g.append(line, dot);
    runs.append(g);
    while (runs.children.length > KEEP) runs.firstChild.remove();
    if (!still.matches) {
      const n = line.getTotalLength();
      line.animate([{ strokeDasharray: `${n} ${n}`, strokeDashoffset: n }, { strokeDasharray: `${n} ${n}`, strokeDashoffset: 0 }],
        { duration: 1100, easing: "ease-out" });
    }
    if (speak) {
      const start = `${Math.round(q)} requests waiting and ${Math.round(o)} clients about to retry.`;
      fate.textContent = recovers
        ? `${start} It recovers in ${Math.max(1, Math.round(seconds))} seconds.`
        : `${start} It never recovers.`;
    }
  }

  svg.addEventListener("click", e => {
    const at = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    run(at.x / W * m.qMax, Math.max(0, (H - at.y) / H * m.oMax));
  });
  figure.querySelector("[data-act=random]").addEventListener("click", () =>
    run(20 + Math.random() * 220, 10 + Math.random() * 260));
  boundary.addEventListener("click", () => {
    const on = svg.classList.toggle("bounded");
    boundary.setAttribute("aria-pressed", on);
    boundary.textContent = on ? "Hide the boundary" : "Show the boundary";
  });

  run(112, 104, false);
  run(176, 92, false);
}
