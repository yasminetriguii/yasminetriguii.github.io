// Small things every experiment needs.
export const random = seed => () => { // mulberry32, so that a run can be repeated
  seed = seed + 0x6D2B79F5 | 0;
  let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
export const normal = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
export const shuffle = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const fmt = (x, d = 0) => x.toLocaleString("en-CA", { minimumFractionDigits: d, maximumFractionDigits: d });
export const INK = "#172d49", BLUE = "#345d8a", MID = "#86a0bb", PALE = "#d3deea", RUST = "#b4532a", SOFT = "#4c637f", PAPER = "#edf2f7";
export const still = matchMedia("(prefers-reduced-motion: reduce)");

/** A range input with its label and a live value. `show` turns the number into words. */
export const slider = (name, label, min, max, value, step = 1) =>
  `<label class="dial">${label} <output></output><input type="range" name="${name}" min="${min}" max="${max}" value="${value}" step="${step}"></label>`;
export const choice = (name, legend, options, on = 0) =>
  `<fieldset class="pick"><legend>${legend}</legend>${options.map(([v, t], i) => `<label><input type="radio" name="${name}" value="${v}"${i === on ? " checked" : ""}><span>${t}</span></label>`).join("")}</fieldset>`;

/** Reads every control in `el`, keeps the outputs current and calls `change` with the values. */
export function controls(el, show, change) {
  const read = () => {
    const v = {};
    el.querySelectorAll("input, select").forEach(i => {
      if (i.type === "radio") { if (i.checked) v[i.name] = i.value; }
      else v[i.name] = i.type === "range" ? +i.value : i.type === "checkbox" ? i.checked : i.value;
      const out = i.type === "range" && i.closest("label").querySelector("output");
      if (out) { out.textContent = show[i.name] ? show[i.name](+i.value, v) : i.value; i.setAttribute("aria-valuetext", out.textContent); }
    });
    return v;
  };
  el.addEventListener("input", e => change(read(), e.target.name));
  return read;
}

/** A canvas that stays sharp and redraws when its box changes. `draw(ctx, width, height)` works in CSS pixels. */
export function canvas(el, draw) {
  const c = el.getContext("2d");
  let w = 0, h = 0;
  const paint = () => { if (w) { c.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); c.clearRect(0, 0, w, h); draw(c, w, h); } };
  new ResizeObserver(() => {
    w = el.clientWidth; h = el.clientHeight;
    el.width = w * devicePixelRatio; el.height = h * devicePixelRatio;
    paint();
  }).observe(el);
  return paint;
}
export const font = (c, size = 14, weight = 400) => { c.font = `${weight} ${size}px Geist, Arial, sans-serif`; };

/** Calls `frame(seconds since last)` while the element is on screen and the tab is visible. */
export function loop(el, frame) {
  let id, last;
  const tick = t => { frame(Math.min(.1, (t - (last ?? t)) / 1000)); last = t; id = requestAnimationFrame(tick); };
  new IntersectionObserver(([e]) => { cancelAnimationFrame(id); last = undefined; if (e.isIntersecting) id = requestAnimationFrame(tick); }).observe(el);
}
