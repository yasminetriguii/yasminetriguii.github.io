import phase from "./phase.js";
import questions from "./questions.js";
import rail from "./rail.js";

document.querySelectorAll("[data-phase]").forEach(phase);
rail(document.querySelector(".rail"));
questions();
