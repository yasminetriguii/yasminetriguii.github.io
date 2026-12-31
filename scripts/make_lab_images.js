// Photographs each experiment while it is running, for the cards that link to it. Run after a build: npm run lab-images
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const shots = { // what to do first, how long to wait, and what to hide
  storm: { act: p => p.click(".main"), wait: 5200, hide: ".state", width: 1720 },
  scan: { act: async p => { await p.check("[name=errors]", { force: true }); }, wait: 6000, hide: "figcaption" },
  sums: { act: p => p.evaluate(() => { const i = document.querySelector("[name=bits]"); i.value = 8; i.dispatchEvent(new Event("input", { bubbles: true })); }), wait: 600, hide: ".headline" },
  audit: { act: async p => { await p.check("[value=peers]", { force: true }); await p.click(".main"); }, wait: 400, hide: ".headline, .reading" },
  forecast: { act: async () => {}, wait: 400, hide: ".tallies, figcaption" },
  hall: { act: p => p.click(".reveal"), wait: 500, hide: ".headline, .score, .ends" },
  archive: { act: p => p.evaluate(() => { const i = document.querySelector("[name=size]"); i.value = 7; i.dispatchEvent(new Event("input", { bubbles: true })); }), wait: 1800, hide: ".find, .headline, .found" },
};
mkdirSync("assets/img/lab", { recursive: true });
const port = 4101, server = spawn("python3", ["-m", "http.server", port, "--directory", process.env.SITE ?? "_site"], { stdio: "ignore" });
await new Promise(r => setTimeout(r, 1000));
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
for (const [key, s] of Object.entries(shots)) {
  const page = await browser.newPage({ viewport: { width: s.width ?? 1240, height: 1400 } });
  await page.goto(`http://localhost:${port}/lab/${key}/`, { waitUntil: "networkidle" });
  await page.addStyleTag({ content: `.bench ${s.hide.split(", ").join(", .bench ")} { display: none !important } .topbar { display: none } .bench { padding: 30px !important } .surge { min-height: 0 }` });
  await s.act(page);
  await page.waitForTimeout(s.wait);
  const box = await page.evaluate(() => { const b = document.querySelector(".bench .view").getBoundingClientRect(); return { x: b.x + scrollX, y: b.y + scrollY, width: b.width, height: b.height }; });
  const cdp = await page.context().newCDPSession(page);
  const { data } = await cdp.send("Page.captureScreenshot", { format: "webp", quality: 82, clip: { ...box, scale: 1.25 }, captureBeyondViewport: true });
  writeFileSync(`assets/img/lab/${key}.webp`, Buffer.from(data, "base64"));
  await page.close();
}
await browser.close();
server.kill();
