// Draws the social preview images in assets/img/share. Run after a build: npm run share
import { mkdirSync, readdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { spawn } from "node:child_process";
import { chromium } from "@playwright/test";

const field = (text, name) => text.match(new RegExp(`^${name}: "?(.*?)"?$`, "m"))[1];
const cards = [
  { key: "home", field: "cobalt", title: "Yasmine Trigui", line: "Machine learning, computational research and decisions made with incomplete information.", plate: "/assets/img/plates/stream.svg" },
  { key: "residuals", field: "cobalt", title: "Residuals", line: "Essays on what is left over once a model has explained everything it can.", plate: "/assets/img/plates/stream.svg" },
];
const plates = {};
for (const f of readdirSync("_work")) {
  const t = readFileSync(`_work/${f}`, "utf8"), key = field(t, "key");
  plates[key] = field(t, "plate");
  cards.push({ key, field: field(t, "field"), title: field(t, "title"), line: field(t, "finding"), plate: plates[key] });
}
for (const f of readdirSync("_residuals")) {
  const t = readFileSync(`_residuals/${f}`, "utf8");
  cards.push({ key: `essay-${f.replace(".md", "")}`, field: field(t, "field"), title: field(t, "title"), line: field(t, "deck"), plate: field(t, "thumb") });
}

const card = c => `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/assets/css/site.css"><style>
body{width:1200px;height:630px;display:grid;grid-template-columns:660px 540px;overflow:hidden}
div{padding:54px 30px 48px 56px;display:flex;flex-direction:column}
h1{font-size:${c.title.length > 34 ? 66 : 80}px;font-weight:900;font-stretch:${c.title.length < 16 ? 120 : 100}%;line-height:.94;letter-spacing:-.045em}
p{font-size:28px;line-height:1.35;margin:26px 0 0} small{font:750 24px "Schibsted Grotesk Variable",Schibsted,sans-serif;margin-top:auto}
img{width:540px;height:630px;object-fit:contain;padding:44px 44px 44px 0} img[src$=webp]{object-fit:cover;padding:0} .f-ice img[src$=webp]{mix-blend-mode:multiply} .f-cobalt img[src$=webp]{mix-blend-mode:screen}
img[src$="phase.svg"],img[src$="stream.svg"]{object-fit:cover;object-position:left bottom;padding:0}
</style><body class="field f-${c.field}"><div><h1>${c.title}</h1><p>${c.line}</p><small>${c.key === "home" ? "yasminetriguii.github.io" : c.key.startsWith("essay") ? "Residuals, by Yasmine Trigui" : "Yasmine Trigui"}</small></div><img src="${c.plate}">`;

mkdirSync("assets/img/share", { recursive: true });
const server = spawn("python3", ["-m", "http.server", "4100", "--directory", "_site"], { stdio: "ignore" });
await new Promise(r => setTimeout(r, 1000));
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const c of cards) {
  const file = `share-${c.key}.html`; // one name each, so no card is served from cache
  writeFileSync(`_site/${file}`, card(c));
  await page.goto(`http://localhost:4100/${file}`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `assets/img/share/${c.key}.png` });
  rmSync(`_site/${file}`);
}

await browser.close();
server.kill();
