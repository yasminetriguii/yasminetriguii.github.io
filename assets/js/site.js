import nav from "./nav.js";

nav(document.querySelector(".topbar"));

// Each page loads only what it contains.
const load = async (selector, file, ...args) => {
  if (document.querySelector(selector)) (await import(file)).default(...args);
};
load(".q, [data-hall], [data-plate], [data-wipe]", "./questions.js");
load("[data-fig]", "./essays.js", document);
load("[data-lab]", "./lab/index.js", document);
load("[data-atlas]", "./atlas.js", document.querySelector("[data-atlas]"));
load("[data-timeline]", "./timeline.js", document.querySelector("[data-timeline]"));
load("[data-week], .puzzle", "./weekly.js", document);
load("[data-keep], #kept, .progress", "./keep.js", document);
document.querySelectorAll("[data-phase]").forEach(f => load("[data-phase]", "./phase.js", f));

// Search and the surprise button fetch their index only when somebody asks.
const ask = async what => (await import("./search.js"))[what]();
document.addEventListener("click", e => {
  if (e.target.closest("[data-search]")) ask("open");
  if (e.target.closest("[data-surprise]")) ask("surprise");
});
addEventListener("keydown", e => {
  if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.target.closest("input, textarea, select, dialog")) { e.preventDefault(); ask("open"); }
});
