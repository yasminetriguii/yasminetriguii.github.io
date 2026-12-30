// Interactive figures for the essays. A figure asks for its code with data-fig="name".
const still = matchMedia("(prefers-reduced-motion: reduce)");
const NS = "http://www.w3.org/2000/svg";

/** Five safeguards against the same surge, one at a time. */
function safeguards(f) {
  f.addEventListener("click", e => {
    const run = e.target.dataset.run;
    if (!run || e.target.tagName !== "BUTTON") return;
    f.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b === e.target));
    f.querySelectorAll(".run, .says").forEach(el => el.classList.toggle("on", el.dataset.run === run));
    const line = f.querySelector(".run.on"), n = line.getTotalLength();
    if (!still.matches) line.animate([{ strokeDasharray: n, strokeDashoffset: n }, { strokeDasharray: n, strokeDashoffset: 0 }], { duration: 1400, easing: "linear" });
  });
}

/** Rounds to a number of significant bits, ties to even. */
export function round(x, bits) {
  if (x === 0) return 0;
  const unit = 2 ** (Math.floor(Math.log2(x)) - bits + 1), n = x / unit, low = Math.floor(n), rest = n - low;
  return (rest > .5 || (rest === .5 && low % 2) ? low + 1 : low) * unit;
}

export function addOnes(bits, lanes, total = 4096) {
  let sum = 0;
  for (let i = 0; i < total; i += lanes) sum = round(sum + lanes, bits);
  return sum;
}

function stagnation(f) {
  const [bits, lanes] = f.querySelectorAll("input");
  const draw = () => {
    const k = 2 ** lanes.value, sum = addOnes(+bits.value, k);
    bits.previousElementSibling.value = bits.value;
    lanes.previousElementSibling.value = k;
    f.querySelector(".big").textContent = sum.toLocaleString("en-CA");
    f.querySelector(".reach span").style.width = `${sum / 40.96}%`;
  };
  f.addEventListener("input", draw);
  draw();
}

function stated(f) {
  f.querySelector("input").addEventListener("input", e => f.querySelectorAll(".said").forEach(d => {
    const [s, o, n] = JSON.parse(d.dataset.groups)[e.target.value];
    d.querySelector("b.s").textContent = `${s}%`; d.querySelector("b.o").textContent = `${o}%`;
    d.querySelector("span.s").style.width = `${s}%`; d.querySelector("span.o").style.width = `${o}%`;
    d.querySelector(".n").textContent = `${n.toLocaleString("en-CA")} patients`;
  }));
}

/** Which edges of a disc with holes an arc of directions can see. */
function edges(f) {
  const BETA = 4.9, svg = f.querySelector("svg"), [arc, from] = f.querySelectorAll("input");
  const outlines = [Array.from({ length: 180 }, (_, i) => [110 * Math.cos(i * Math.PI / 90), 110 * Math.sin(i * Math.PI / 90)])];
  [[-8, -76, 24, 9, 8], [-62, -30, 17, 10, -14], [4, -34, 26, 8, 12], [58, -30, 14, 13, 30], [-66, 22, 12, 14, 8], [-14, 14, 20, 9, -22], [46, 16, 22, 11, 4], [-24, 62, 24, 8, 18], [34, 64, 13, 11, -30]]
    .forEach(([x, y, w, h, turn]) => {
      const t = turn * Math.PI / 180, corner = [[-w, -h], [w, -h * .7], [w * .8, h], [-w, h * .8]].map(([a, b]) => [x + a * Math.cos(t) - b * Math.sin(t), y + a * Math.sin(t) + b * Math.cos(t)]);
      outlines.push(corner);
    });
  const pieces = outlines.flatMap(o => o.map((p, i) => { const q = o[(i + 1) % o.length]; return { p, q, normal: (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI + 90 + 720) % 180 }; }));
  const path = list => "M" + list.map(({ p, q }) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join("M");
  const [beam, unseen, seen] = ["beam", "unseen", "seen"].map(c => svg.querySelector(`.${c}`).appendChild(document.createElementNS(NS, "path")));
  const draw = () => {
    const a = +from.value, width = Math.min(180, +arc.value + 2 * BETA);
    const visible = ({ normal }) => ((normal - a + BETA) % 180 + 180) % 180 <= width;
    seen.setAttribute("d", path(pieces.filter(visible)));
    unseen.setAttribute("d", path(pieces.filter(x => !visible(x))) + "m0 0");
    beam.setAttribute("d", Array.from({ length: 7 }, (_, i) => (a + i * arc.value / 6 + 90) * Math.PI / 180)
      .map(t => `M${(-128 * Math.cos(t)).toFixed(1)} ${(-128 * Math.sin(t)).toFixed(1)}L${(128 * Math.cos(t)).toFixed(1)} ${(128 * Math.sin(t)).toFixed(1)}`).join(""));
    arc.previousElementSibling.value = `${arc.value}°`;
    from.previousElementSibling.value = `${from.value}°`;
    f.querySelector(".big").textContent = `${Math.round(width / 1.8)}%`;
  };
  f.addEventListener("input", draw);
  draw();
}

const all = { safeguards, stagnation, stated, edges };
export default root => root.querySelectorAll("[data-fig]").forEach(f => all[f.dataset.fig]?.(f));
