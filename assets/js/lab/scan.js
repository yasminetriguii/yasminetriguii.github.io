import { slider, choice, controls, canvas, fmt, still } from "./kit.js";
import { N, Scanner, directions, disc, wrong } from "./scan-model.js";

const HOLES = {
  tiles: [[36, 30, 22, 10], [70, 26, 20, 11], [28, 54, 18, 12], [58, 50, 24, 10], [88, 56, 14, 14], [38, 80, 22, 10], [72, 82, 18, 12]],
  slots: [[30, 40, 68, 6], [30, 60, 68, 6], [30, 80, 68, 6]], cross: [[58, 26, 12, 76], [26, 58, 76, 12]],
};
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), INK = rgb("#172d49"), AIR = rgb("#ffffff"), RUST = rgb("#b4532a");

export default function (el) {
  el.innerHTML = `<div class="view trio">
    <figure><div class="square"><canvas class="object" width="${N}" height="${N}" role="img" aria-label="The object. Drag to cut holes in it." tabindex="0"></canvas><svg class="arc" viewBox="-110 -110 220 220" aria-hidden="true"></svg></div><figcaption><b>The object.</b> Drag on it to cut your own holes.</figcaption></figure>
    <figure><canvas class="plain" width="${N}" height="${N}" role="img" aria-label="Textbook reconstruction"></canvas><figcaption><b>The textbook method.</b> <span></span></figcaption></figure>
    <figure><canvas class="clever" width="${N}" height="${N}" role="img" aria-label="Reconstruction that assumes one solid material"></canvas><figcaption><b>Told that it is one solid material.</b> <span role="status"></span></figcaption></figure>
  </div>
  <div class="dials">${slider("arc", "Arc covered", 10, 180, 60, 10)}${slider("from", "Starting at", 0, 170, 0, 10)}
    ${choice("shape", "Object", [["tiles", "Seven tiles"], ["slots", "Three slots"], ["cross", "A cross"], ["blank", "Blank disc"]])}
    <label class="tick"><input type="checkbox" name="errors"> Mark the wrong pixels</label></div>`;
  const $ = s => el.querySelector(s), object = $(".object"), caption = el.querySelectorAll("figcaption span");
  let image, scanner, data, guess, id, steps;
  const read = controls($(".dials"), { arc: x => `${x}° of 180`, from: x => `${x}°` }, (v, name) => { if (name === "shape") shape(v.shape); else if (name === "errors") paint(); else scan(); });

  function put(c, a, errors) {
    const x = c.getContext("2d"), out = x.createImageData(N, N); let lo = 0, hi = 1;
    if (c.className === "plain") { const s = [...a].sort((p, q) => p - q); lo = s[N * N * .02 | 0]; hi = s[N * N * .98 | 0] || 1; }
    a.forEach((v, i) => { const t = Math.min(1, Math.max(0, (v - lo) / (hi - lo))), bad = errors && (v > .5) !== (image[i] > .5); for (let k = 0; k < 3; k++) out.data[4 * i + k] = bad ? RUST[k] : AIR[k] + (INK[k] - AIR[k]) * t; out.data[4 * i + 3] = 255; });
    x.putImageData(out, 0, 0);
  }
  function paint() { put(object, image); put($(".clever"), guess, read().errors); const w = wrong(guess, image); caption[1].textContent = w < .0005 ? "Every pixel is right." : `${fmt(w * 100, 1)}% of the disc is wrong.`; }
  function scan() {
    const v = read(); scanner = new Scanner(directions(v.from, v.arc)); data = scanner.measure(image);
    put($(".plain"), scanner.filtered(data)); caption[0].textContent = v.arc === 180 ? "With every direction present, it is almost perfect." : "It smears along the rays it was given.";
    const at = d => [105 * Math.cos(d * Math.PI / 180), 105 * Math.sin(d * Math.PI / 180)], [a, b] = [at(v.from + 90), at(v.from + 90 + Math.min(v.arc, 179.9))]; // rays run across the measured direction
    $(".arc").innerHTML = [1, -1].map(s => `<path d="M${s * a[0]} ${s * a[1]}A105 105 0 0 1 ${s * b[0]} ${s * b[1]}"/>`).join("");
    guess = new Float32Array(N * N); steps = 0; cancelAnimationFrame(id); improve();
  }
  function improve() {
    const t = performance.now(), whole = read().arc > 120 ? 130 : 260;
    do { guess = scanner.improve(guess, data, Math.max(0, .12 * (steps / whole - .4) / .6)); steps++; } while (steps < whole && performance.now() - t < (still.matches ? 60 : 14));
    paint(); if (steps < whole) id = requestAnimationFrame(improve);
  }
  function shape(name) { image = disc(); for (const [x, y, w, h] of HOLES[name] ?? []) for (let j = y; j < y + h; j++) image.fill(0, j * N + x, j * N + x + w); scan(); }
  function cut(e) { const b = object.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * N, y = (e.clientY - b.top) / b.height * N; for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) if (i * i + j * j < 26) { const p = Math.round(x + i), q = Math.round(y + j); if (p >= 0 && p < N && q >= 0 && q < N) image[q * N + p] = 0; } put(object, image); }
  let down = false, moved;
  object.addEventListener("pointerdown", e => { down = true; object.setPointerCapture(e.pointerId); cut(e); });
  object.addEventListener("pointermove", e => { if (down) { cut(e); if (!moved) moved = setTimeout(() => { moved = 0; scan(); }, 140); } });
  object.addEventListener("pointerup", () => { down = false; scan(); });
  shape("tiles");
}
