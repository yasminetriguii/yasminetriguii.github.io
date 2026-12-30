// The opening. Pointing anywhere starts a cloud service there, and the queueing model decides where it goes.
import { follow } from "./phase.js";
import m from "./phase-data.js";

const W = 1000, H = 860, ALIVE = 26, DRAW = 1100, FADE = 2600;
const still = matchMedia("(prefers-reduced-motion: reduce)");

export default function (stream) {
  if (!stream) return;
  const canvas = stream.querySelector("canvas"), c = canvas.getContext("2d");
  let scale, runs = [], frame, last = [-99, -99];

  function size() {
    const { width, height } = stream.getBoundingClientRect(), d = Math.min(2, devicePixelRatio);
    canvas.width = width * d; canvas.height = height * d;
    scale = Math.max(width / W, height / H) * d; // the same crop as object-fit: cover from the lower left
    c.lineCap = c.lineJoin = "round";
    draw(performance.now());
  }

  function start(px, py) { // position in CSS pixels
    const d = canvas.width / stream.clientWidth;
    const q = px * d / scale / W * m.qMax, o = (canvas.height - py * d) / scale / H * m.oMax;
    const { path, recovers } = follow(q, Math.max(0, o));
    runs.push({ recovers, born: performance.now(), points: path.filter((_, i) => i % 5 === 0).map(([a, b]) => [a / m.qMax * W * scale, canvas.height - b / m.oMax * H * scale]) });
    if (runs.length > ALIVE) runs.shift();
    frame ??= requestAnimationFrame(draw);
  }

  function draw(now) {
    frame = null;
    c.clearRect(0, 0, canvas.width, canvas.height);
    if (!still.matches) runs = runs.filter(r => now - r.born < DRAW + FADE);
    for (const r of runs) {
      const t = still.matches ? 1 : Math.min(1, (now - r.born) / DRAW), n = Math.max(2, Math.ceil(r.points.length * (1 - (1 - t) ** 2)));
      c.globalAlpha = still.matches ? 1 : Math.min(1, (DRAW + FADE - (now - r.born)) / FADE);
      c.strokeStyle = c.fillStyle = r.recovers ? "#fff" : "#ff7d5c";
      c.lineWidth = 4 * scale;
      c.beginPath(); r.points.slice(0, n).forEach(([x, y]) => c.lineTo(x, y)); c.stroke();
      c.beginPath(); c.arc(...r.points[0], 9 * scale, 0, 7); c.fill();
    }
    if (runs.length && !still.matches) frame = requestAnimationFrame(draw);
  }

  stream.addEventListener("pointermove", e => {
    const box = stream.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top;
    if (e.pointerType !== "touch" && !still.matches && Math.hypot(x - last[0], y - last[1]) > 46) start(...last = [x, y]);
  });
  stream.addEventListener("click", e => { const box = stream.getBoundingClientRect(); start(e.clientX - box.left, e.clientY - box.top); });
  new ResizeObserver(size).observe(stream);
  size();
  const { width: w, height: h } = stream.getBoundingClientRect();
  [[.18, .55], [.34, .3], [.3, .72], [.55, .42], [.7, .2], [.62, .7]].forEach(([x, y], i) =>
    setTimeout(start, still.matches ? 0 : 500 + i * 260, x * w, y * h));
}
