import nav from "./nav.js";

nav(document.querySelector(".topbar"));

// Each page loads only the figures it contains.
const load = async (selector, file, ...args) => {
  if (document.querySelector(selector)) (await import(file)).default(...args);
};
load(".stream", "./hero.js", document.querySelector(".stream"));
load(".q, [data-hall], [data-plate], [data-wipe]", "./questions.js");
load("[data-fig]", "./essays.js", document);
document.querySelectorAll("[data-phase]").forEach(f => load("[data-phase]", "./phase.js", f));
