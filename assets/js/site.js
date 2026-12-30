import nav from "./nav.js";
import phase from "./phase.js";
import questions from "./questions.js";

nav(document.querySelector(".topbar"));
document.querySelectorAll("[data-phase]").forEach(phase);
questions();
