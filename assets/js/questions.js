// The project questions: collect a guess, then open the result and its figure.
const still = matchMedia("(prefers-reduced-motion: reduce)");
const NS = "http://www.w3.org/2000/svg";

const near = (guess, answer) => Math.abs(guess - answer) / Math.max(answer, 1) <= 0.1;

const replies = {
  "q-surges": g => near(g, 5) ? `You said ${g}. That is it.` : g > 5
    ? `You said ${g} seconds. By then it had been down for ${g - 5}.` : `You said ${g}. It holds a little longer than that.`,
  "q-hall": g => near(g, 48.9) ? `You said ${g}%. Very close.` : `You said ${g}%.`,
  "q-archive": g => near(g, 28.5) ? `You said ${g} times. Very close.` : `You said ${g} times.`,
  "q-ones": g => g === 1024 ? "You got it." : g === 4096 ? "You said 4,096, which is what the exact unit gives." : `You said ${g.toLocaleString("en-CA")}.`,
  "q-calibration": g => ({ neither: "You got it.", doctors: "You said the doctors.", model: "You said the model." })[g],
};

function button(text, cls) {
  const b = document.createElement("button");
  b.type = "button"; b.textContent = text; if (cls) b.className = cls;
  return b;
}

function press(group, state) {
  group.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.state === state));
}

/** Moves the hall between its first and its optimized layout. */
function hall(root) {
  const TOTAL = { a: 42460, d: 21708 };
  const parse = s => s.split(" ").map(Number);
  const racks = [...root.querySelectorAll(".racks rect")].map(el => ({ el, a: parse(el.dataset.a), d: parse(el.dataset.d) }));
  const lines = [...root.querySelectorAll(".cables path")].map(el => ({ el, a: parse(el.dataset.a), d: parse(el.dataset.d) }));
  const out = root.querySelector(".count output"), toggle = root.querySelector(".toggle");
  let at = 1, frame;

  function draw(t) {
    at = t;
    const mix = ({ a, d }) => a.map((v, i) => +(v + (d[i] - v) * t).toFixed(1));
    racks.forEach(r => r.el.setAttribute("transform", `translate(${mix(r).join(" ")})`));
    lines.forEach(l => { const [p, q, r, s] = mix(l); l.el.setAttribute("d", `M${p} ${q}L${r} ${s}`); });
    out.textContent = Math.round(TOTAL.a + (TOTAL.d - TOTAL.a) * t).toLocaleString("en-CA");
  }
  function go(state, now = still.matches) {
    press(toggle, state);
    cancelAnimationFrame(frame);
    const from = at, to = state === "d" ? 1 : 0;
    if (now) return draw(to);
    let start;
    frame = requestAnimationFrame(function step(ts) {
      start ??= ts;
      const u = Math.min(1, (ts - start) / 1600);
      draw(from + (to - from) * (u < .5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2));
      if (u < 1) frame = requestAnimationFrame(step);
    });
  }
  toggle.addEventListener("click", e => e.target.dataset.state && go(e.target.dataset.state));
  return go;
}

export default function () {
  const halls = new Map([...document.querySelectorAll("[data-hall]")].map(el => [el, hall(el)]));
  const openers = [];

  document.querySelectorAll("[data-plate]").forEach(p => p.querySelector(".toggle").addEventListener("click", e => {
    const s = e.target.dataset.state;
    if (!s) return;
    press(p, s);
    p.querySelectorAll("img").forEach(i => i.classList.toggle("on", i.dataset.state === s));
  }));

  document.querySelectorAll("[data-wipe]").forEach(w => w.querySelector("input").addEventListener("input", e =>
    w.style.setProperty("--w", `${e.target.value}%`)));

  document.querySelectorAll(".q:has(.result)").forEach(q => {
    const kind = [...q.classList].find(c => c.startsWith("q-")), result = q.querySelector(".result");
    const guess = q.querySelector(".guess"), range = q.querySelector(".guess input[type=range]");
    const go = halls.get(q.querySelector("[data-hall]")), archive = q.querySelector("[data-archive]");
    const yours = document.createElement("p");
    yours.className = "yours"; yours.setAttribute("role", "status");
    result.before(yours);
    result.hidden = true;

    const acts = document.createElement("p"), check = button("Check my guess", "check"), show = button("Just show me");
    acts.className = "acts"; acts.append(check, show);
    guess.after(acts);

    if (go) go("a", true);
    if (range) {
      const out = q.querySelector(".guess output"), unit = q.dataset.unit;
      let line;
      if (kind === "q-surges") {
        line = document.createElementNS(NS, "path");
        line.setAttribute("class", "guess-line");
        q.querySelector("svg").append(line);
      }
      const sync = () => {
        const v = range.value;
        out.textContent = unit === "%" ? `${v}%` : unit === "times" ? `${v} times smaller` : `${v} second${v === "1" ? "" : "s"}`;
        range.setAttribute("aria-valuetext", out.textContent);
        line?.setAttribute("d", `M${60 + v / 30 * 676} 18V318`);
        if (!q.classList.contains("open")) archive?.style.setProperty("--k", v);
      };
      range.addEventListener("input", sync);
      sync();
    }

    function value() {
      if (range) return +range.value;
      const radio = guess.querySelector("input:checked");
      if (radio) return radio.value;
      const text = guess.querySelector("input[type=text]")?.value.replace(/[\s,]/g, "");
      return text && /^\d+$/.test(text) ? +text : null;
    }
    function open(answered, instant) {
      yours.textContent = answered ?? "";
      if (!answered) q.querySelector(".guess-line")?.remove();
      if (q.classList.contains("open")) return;
      q.classList.add("open");
      result.hidden = false;
      acts.hidden = true; guess.hidden = true;
      if (go) go("d", instant || still.matches);
      archive?.style.setProperty("--k", 28.5);
    }
    check.addEventListener("click", () => {
      const v = value();
      if (v === null) {
        yours.textContent = guess.matches("fieldset") ? "Pick one of the three first." : "Type a whole number first.";
        guess.querySelector("input").focus();
        return;
      }
      open(replies[kind](v));
      result.tabIndex = -1; result.focus({ preventScroll: true });
    });
    show.addEventListener("click", () => { open(); result.tabIndex = -1; result.focus({ preventScroll: true }); });
    guess.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); check.click(); } });
    openers.push(open);
  });

  document.querySelector("[data-act=all]")?.addEventListener("click", e => {
    openers.forEach(o => o(null, true));
    const note = document.createElement("span");
    note.textContent = "Every answer is showing."; note.setAttribute("role", "status"); note.tabIndex = -1;
    e.target.replaceWith(note); note.focus({ preventScroll: true });
  });
}
