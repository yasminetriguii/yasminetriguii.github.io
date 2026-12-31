// Draws the social preview images in assets/img/share. Run after a build: npm run share
import { mkdirSync, readdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { spawn } from "node:child_process";
import { chromium } from "@playwright/test";

const field = (text, name) => text.match(new RegExp(`^${name}: "?(.*?)"?$`, "m"))[1];
const cards = [
  { key: "home", title: "Yasmine Trigui", line: "Mathematics, computer science, and problems where the data are incomplete.", plate: "/assets/img/ct-disc.webp" },
  { key: "residuals", title: "Residuals", line: "Essays on the part a model leaves unexplained.", plate: "/assets/img/ct-split.webp" },
];
for (const f of readdirSync("_work")) {
  const t = readFileSync(`_work/${f}`, "utf8");
  cards.push({ key: field(t, "key"), title: field(t, "title"), line: field(t, "finding"), plate: field(t, "plate") });
}
cards.push(
  { key: "lab", title: "Laboratory", line: "Seven experiments that run in your browser.", plate: "/assets/img/lab/storm.webp" },
  { key: "atlas", title: "Atlas", line: "A map of subjects, and the reasons they are connected.", plate: "/assets/img/lab/hall.webp" },
  { key: "problems", title: "Problems", line: "Twelve small problems about queues, scanners, rounding and evidence.", plate: "/assets/img/plates/nothing.svg" });
for (const f of readdirSync("_lab")) {
  const t = readFileSync(`_lab/${f}`, "utf8"), key = f.replace(".md", "");
  cards.push({ key: `lab-${key}`, title: field(t, "title"), line: field(t, "deck"), plate: `/assets/img/lab/${key}.webp` });
}
for (const f of readdirSync("_residuals")) {
  const t = readFileSync(`_residuals/${f}`, "utf8");
  cards.push({ key: `essay-${f.replace(".md", "")}`, title: field(t, "title"), line: field(t, "deck"), plate: field(t, "thumb") });
}

const ground = c => c.key === "home" ? "" : c.plate.includes("phase") ? "f-ink" : "f-pale";
const card = c => `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/assets/css/site.css"><style>
body{width:1200px;height:630px;display:grid;grid-template-columns:640px 560px;overflow:hidden}
.t{padding:60px 48px 52px 64px;display:flex;flex-direction:column}
h1{font-size:${c.key === "home" ? 76 : 60}px;line-height:1.08;letter-spacing:-.035em}${/^essay|^residuals/.test(c.key) ? "h1{font-family:Source Serif;font-weight:600;letter-spacing:-.025em}" : ""}
p{font-size:27px;line-height:1.42;margin:24px 0 0;color:var(--soft)} small{font:500 23px Geist;margin-top:auto;color:var(--head)}
img{width:560px;height:630px;object-fit:contain;padding:52px} img[src*=phase]{object-fit:cover;object-position:left bottom;padding:0} img[src*=plate-]{object-fit:cover;padding:0;mix-blend-mode:multiply}
</style><body><div class="t"><h1>${c.title}</h1><p>${c.line}</p><small>${c.key === "home" ? "yasminetriguii.github.io" : c.key.startsWith("essay") ? "Residuals, by Yasmine Trigui" : c.key.startsWith("lab-") ? "Laboratory, yasminetriguii.github.io" : "Yasmine Trigui"}</small></div><div class="field ${ground(c)}"><img src="${c.plate}"></div>`;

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
