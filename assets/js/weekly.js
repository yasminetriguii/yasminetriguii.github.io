// Chooses this week's problem and experiment from the date, and checks answers.
/** Whole weeks since Monday 5 January 1970, in the visitor's own time zone. */
export const week = (d = new Date()) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 - 4) / 7);

/** Reads "1,024", "2 995", "15%" and "3/7". */
export function number(text) {
  const t = text.replace(/[\s,%]/g, "").replace(/^\+/, ""), f = t.match(/^(-?\d*\.?\d+)\/(\d*\.?\d+)$/);
  return f ? f[1] / f[2] : /^-?\d*\.?\d+$/.test(t) ? +t : NaN;
}

export default function (root) {
  const now = week();
  root.querySelectorAll(".weekly > div").forEach(group => {
    const all = [...group.querySelectorAll("[data-week]")];
    all.forEach((el, i) => { el.hidden = i !== now % all.length; });
  });
  root.querySelectorAll(".puzzle").forEach(p => {
    const verdict = p.querySelector(".verdict"), field = p.querySelector("input");
    p.querySelector("form").addEventListener("submit", e => {
      e.preventDefault();
      const x = number(field.value), right = +p.dataset.answer, near = +p.dataset.near;
      const ok = Math.abs(x - right) <= near + 1e-9;
      p.classList.toggle("solved", ok);
      verdict.textContent = Number.isNaN(x) ? "Type a number first. Fractions such as 3/7 are fine." : ok ? "That’s right. The solution is below." : x < right ? "It is more than that." : "It is less than that.";
      if (ok) p.querySelector(".solution").open = true;
    });
  });
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
