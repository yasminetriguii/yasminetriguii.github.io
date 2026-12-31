// Checks that apply to every page, at every screen size.
import { readdirSync, readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const work = ["separatrix", "fp8-exact-dot", "gpu-hall-layout", "prognosis-judgment",
  "limited-angle-ct", "compressed-log-search", "zoned-cold-plate"];
const essays = Object.fromEntries(readdirSync("_residuals").map(f => // each essay, and the project it grew out of
  [f.replace(".md", ""), readFileSync(`_residuals/${f}`, "utf8").match(/^project: "?(.*?)"?$/m)?.[1]]));
const folder = name => readdirSync(`_${name}`).map(f => `/${name}/${f.replace(".md", "")}/`);
const labs = folder("lab"), notes = folder("notes");
const pages = ["/", "/profile/", "/resume/", "/residuals/", "/lab/", "/atlas/", "/notes/", "/problems/", "/reading/", "/log/", "/kept/", ...labs, ...notes, ...work.map(w => `/work/${w}/`), ...Object.keys(essays).map(e => `/residuals/${e}/`)];

for (const path of pages) {
  test(`${path} loads without errors and fits the screen`, async ({ page }) => {
    const problems = [];
    page.on("console", m => m.type() === "error" && problems.push(m.text()));
    page.on("pageerror", e => problems.push(e.message));
    page.on("response", r => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
    await page.goto(path);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("meta[name=description]")).toHaveAttribute("content", /.{50,}/);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(wide, "horizontal overflow in pixels").toBeLessThanOrEqual(0);
    expect(problems).toEqual([]);
  });

  test(`${path} has no accessibility violations`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    if (await page.getByText("Just show me").count()) await page.getByText("Just show me").click();
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(v => `${v.id}: ${v.nodes[0].html}`)).toEqual([]);
  });
}

for (const w of work) {
  test(`${w} shows its mathematics, results and evidence`, async ({ page }) => {
    await page.goto(`/work/${w}/`);
    expect(await page.locator(".prose h2").count()).toBeGreaterThanOrEqual(5);
    await expect(page.locator(".prose table")).toHaveCount(1);
    expect(await page.locator(".evidence a").count()).toBeGreaterThanOrEqual(4);
    expect(await page.locator(".eq math").count()).toBeGreaterThan(0);
  });
}

for (const [essay, project] of Object.entries(essays)) {
  test(`the essay ${essay} is complete and leads onwards`, async ({ page }) => {
    await page.goto(`/residuals/${essay}/`);
    await expect(page.locator(".byline")).toContainText(/20\d\d.*\. \d+ minutes\./);
    expect(await page.locator(".prose h2").count()).toBeGreaterThanOrEqual(3);
    const words = (await page.locator(".prose").innerText()).split(/\s+/).length;
    expect(words, "words").toBeGreaterThan(500);
    expect(await page.locator(".prose").innerText()).not.toMatch(/\u2014|\{[%{]/);
    await expect(page.locator(".next a")).toHaveAttribute("href", /^\/residuals\//);
    const source = page.locator(".byline").getByRole("link", { name: "The project behind it" });
    if (!project) return expect(source).toHaveCount(0);
    await source.click();
    await expect(page).toHaveURL(new RegExp(`/work/${project}/$`));
    await expect(page.locator(".also a").first()).toHaveAttribute("href", /^\/residuals\//);
  });
}

test("Residuals lists every essay, and so does the feed", async ({ page, request }) => {
  await page.goto("/residuals/");
  await expect(page.locator(".lead a, .stories a")).toHaveCount(Object.keys(essays).length);
  const feed = await (await request.get("/residuals/feed.xml")).text();
  expect(feed.match(/<item>/g)).toHaveLength(Object.keys(essays).length + notes.length);
  expect(await page.evaluate(xml => new DOMParser().parseFromString(xml.trimStart(), "text/xml").querySelector("parsererror"), feed)).toBeNull();
});

test("nothing on the site uses an em dash or leaves template code behind", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "the same at every size");
  for (const path of pages) {
    await page.goto(path);
    expect(await page.locator("body").innerText(), path).not.toMatch(/\u2014|\{[%{]|undefined|NaN/);
  }
});

test("every experiment says what is simulated and what was measured", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "the same at every size");
  for (const path of labs) {
    await page.goto(path);
    await expect(page.locator(".honest h2")).toHaveText(["What this is", "What was measured"]);
    expect(await page.locator(".tries li").count(), path).toBeGreaterThanOrEqual(3);
    expect(await page.locator(".further a").count(), path).toBeGreaterThanOrEqual(3);
  }
});

test("every page has a social preview image that exists", async ({ page, request }, info) => {
  test.skip(info.project.name !== "desktop", "the same at every size");
  for (const path of pages) {
    await page.goto(path);
    const image = await page.locator("meta[property='og:image']").getAttribute("content");
    expect((await request.get(new URL(image).pathname)).status(), image).toBe(200);
  }
});

test("every internal link and anchor resolves", async ({ page, request }, info) => {
  test.skip(info.project.name !== "desktop", "the same at every size");
  const seen = new Set();
  for (const path of pages) {
    await page.goto(path);
    const links = await page.evaluate(() => [...document.links]
      .filter(a => a.origin === location.origin).map(a => a.pathname + a.hash));
    links.forEach(l => seen.add(l));
  }
  for (const link of seen) {
    const [path, hash] = link.split("#");
    const res = await request.get(path);
    expect(res.status(), link).toBe(200);
    if (hash) expect(await res.text(), link).toContain(`id="${hash}"`);
  }
});

test("the home page stays light", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "the same at every size");
  let bytes = 0;
  page.on("response", async r => { bytes += (await r.body().catch(() => "")).length; });
  await page.goto("/", { waitUntil: "networkidle" });
  expect(bytes / 1024, "kilobytes before scrolling").toBeLessThan(420);
});
