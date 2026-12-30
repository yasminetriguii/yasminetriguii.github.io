// Places each section name at the section's true position in the page, and marks the part on screen.
export default function (nav) {
  if (!nav) return;
  const list = nav.querySelector("ol"), GAP = 30;
  const items = [...list.querySelectorAll("a[href^='#']")].map(a => ({ a, li: a.parentElement, el: document.querySelector(a.hash) }));

  function place() {
    const total = document.documentElement.scrollHeight, h = list.clientHeight;
    const tops = items.map(i => (i.el.getBoundingClientRect().top + scrollY) / total * h);
    for (let i = 1; i < tops.length; i++) tops[i] = Math.max(tops[i], tops[i - 1] + GAP);
    let floor = h - 18;
    for (let i = tops.length - 1; i >= 0; i--) { tops[i] = Math.min(tops[i], floor); floor = tops[i] - GAP; }
    items.forEach((i, k) => i.li.style.setProperty("--y", `${tops[k]}px`));
    mark();
  }

  function mark() {
    const total = document.documentElement.scrollHeight;
    list.style.setProperty("--top", `${scrollY / total * 100}%`);
    list.style.setProperty("--span", `${innerHeight / total * 100}%`);
    const now = items.filter(i => i.el.getBoundingClientRect().top < innerHeight / 2).pop() ?? items[0];
    items.forEach(i => i === now ? i.a.setAttribute("aria-current", "true") : i.a.removeAttribute("aria-current"));
  }

  addEventListener("scroll", () => requestAnimationFrame(mark), { passive: true });
  new ResizeObserver(place).observe(document.body);
  place();
}
