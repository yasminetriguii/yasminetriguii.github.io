// Marks the section on screen in the top bar, and shows the name there once the heading has scrolled away.
export default function (bar) {
  const links = [...bar.querySelectorAll("a")].filter(a => a.pathname === location.pathname && a.hash);
  const menu = bar.querySelector(".menu");
  menu.addEventListener("click", e => { if (e.target.closest("a")) menu.open = false; });
  addEventListener("keydown", e => { if (e.key === "Escape" && menu.open) { menu.open = false; menu.querySelector("summary").focus(); } });
  if (!document.body.classList.contains("home")) return;

  new IntersectionObserver(([e]) => document.body.classList.toggle("past", !e.isIntersecting),
    { rootMargin: "-60px 0px 0px" }).observe(document.querySelector("h1"));

  const visible = new Map();
  const seen = new IntersectionObserver(entries => {
    entries.forEach(e => visible.set(e.target.id, e.isIntersecting));
    const now = [...visible].filter(([, on]) => on).pop()?.[0];
    links.forEach(a => a.hash === `#${now}` ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
  }, { rootMargin: "-45% 0px -54% 0px" });
  new Set(links.map(a => a.hash)).forEach(h => { const el = document.querySelector(h); visible.set(el.id, false); seen.observe(el); });
}
