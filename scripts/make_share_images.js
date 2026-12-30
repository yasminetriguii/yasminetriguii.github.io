// Draws the social preview images in assets/img/share. Run after a build: npm run share
import { mkdirSync, readdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { spawn } from "node:child_process";
import { chromium } from "@playwright/test";

const field = (text, name) => JSON.parse(text.match(new RegExp(`^${name}: (.*)$`, "m"))[1]);
const cards = [{ key: "home", title: "Yasmine Trigui", line: "Mathematics, computer science, machine learning and computational research.", plate: "/assets/img/plates/phase.svg" }];
for (const f of readdirSync("_work")) {
  const t = readFileSync(`_work/${f}`, "utf8");
  cards.push({ key: field(t, "key"), title: field(t, "title"), line: field(t, "finding"), plate: field(t, "plate") });
}

const card = c => `<!doctype html><link rel="stylesheet" href="/assets/css/site.css"><style>
body{width:1200px;height:630px;display:grid;grid-template-columns:600px 600px;overflow:hidden}
div{padding:56px 48px 52px 60px;display:flex;flex-direction:column}
h1{font-size:${c.key === "home" ? 84 : 66}px;line-height:1;letter-spacing:-.025em}
p{font-size:33px;line-height:1.28;margin:28px 0 0;color:var(--accent)} small{font:500 23px Archivo;margin-top:auto}
img{width:600px;height:630px;background:var(--wash);object-fit:contain;padding:36px} img[src$="phase.svg"]{object-fit:cover;object-position:left bottom;padding:0}
</style><div><h1>${c.title}</h1><p>${c.line}</p><small>${c.key === "home" ? "University of Ottawa" : "Yasmine Trigui"}</small></div><img src="${c.plate}">`;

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
