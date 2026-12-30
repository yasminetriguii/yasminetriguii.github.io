import contents from "./contents.js";
import nav from "./nav.js";
import phase from "./phase.js";
import questions from "./questions.js";

nav(document.querySelector(".topbar"));
contents(document.querySelector(".front"));
document.querySelectorAll("[data-phase]").forEach(phase);
questions();
