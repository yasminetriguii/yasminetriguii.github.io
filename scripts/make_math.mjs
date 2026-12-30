// Turns data/equations.json (LaTeX) into MathML includes: npm run math
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import temml from "temml";

const out = new URL("../_includes/math/", import.meta.url);
mkdirSync(out, { recursive: true });
const equations = JSON.parse(readFileSync(new URL("../data/equations.json", import.meta.url)));
for (const [name, tex] of Object.entries(equations)) {
  const mathml = temml.renderToString(tex, { displayMode: true, throwOnError: true });
  writeFileSync(new URL(`${name}.html`, out), `<div class="eq" tabindex="0" role="group" aria-label="Equation">${mathml}</div>\n`);
}
console.log(`${Object.keys(equations).length} equations`);
