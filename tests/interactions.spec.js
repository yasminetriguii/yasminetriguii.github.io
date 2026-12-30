// The home page, and the thing to try at the top of each project.
import { expect, test } from "@playwright/test";

const open = (page, project = "") => // wait for the network, since the figures load their scripts separately
  page.goto(project ? `/work/${project}/` : "/", { waitUntil: "networkidle" });

test.beforeEach(({ page }) => page.emulateMedia({ reducedMotion: "reduce" }));

test("a start beyond the boundary never recovers and one inside it does", async ({ page }) => {
  await open(page, "separatrix");
  const figure = page.locator(".phase"), fate = page.locator(".fate");
  const box = await figure.boundingBox();
  await figure.click({ position: { x: box.width * 0.8, y: box.height * 0.15 } });
  await expect(fate).toContainText("never recovers");
  await figure.click({ position: { x: box.width * 0.08, y: box.height * 0.85 } });
  await expect(fate).toContainText("recovers in");
});

test("the boundary can be shown and hidden", async ({ page }) => {
  await open(page, "separatrix");
  const button = page.locator("[data-act=boundary]");
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await expect(button).toHaveText("Hide the boundary");
  await button.click();
  await expect(button).toHaveText("Show the boundary");
});

test("results stay hidden until a guess is checked", async ({ page }) => {
  await open(page, "separatrix");
  const q = page.locator(".q-surges");
  await expect(q.locator(".result")).toBeHidden();
  await page.locator("#g-surge").fill("20");
  await q.getByText("Check my guess").click();
  await expect(q.locator(".result")).toBeVisible();
  await expect(q.locator(".yours")).toContainText("20 seconds");
});

test("the number question rejects an empty answer and accepts a comma", async ({ page }) => {
  await open(page, "fp8-exact-dot");
  const q = page.locator(".q-ones");
  await q.getByText("Check my guess").click();
  await expect(q.locator(".yours")).toHaveText("Type a whole number first.");
  await page.locator("#g-ones").fill("1,024");
  await page.locator("#g-ones").press("Enter");
  await expect(q.locator(".yours")).toHaveText("You got it.");
});

test("the hall moves between both layouts with the measured totals", async ({ page }) => {
  await open(page, "gpu-hall-layout");
  const q = page.locator(".q-hall"), total = q.locator(".count output");
  await q.getByText("Just show me").click();
  await expect(total).toHaveText("21,708");
  await q.locator("button[data-state=a]").click();
  await expect(total).toHaveText("42,460");
});

test("the choice question needs a choice", async ({ page }) => {
  await open(page, "prognosis-judgment");
  const q = page.locator(".q-calibration");
  await q.getByText("Check my guess").click();
  await expect(q.locator(".yours")).toHaveText("Pick one of the three first.");
  await q.getByLabel("Neither").check();
  await q.getByText("Check my guess").click();
  await expect(q.locator(".finding")).toBeVisible();
});

test("the scan comparison follows its slider", async ({ page }) => {
  await open(page, "limited-angle-ct");
  await page.locator(".wipe input").fill("80");
  await expect(page.locator(".wipe")).toHaveAttribute("style", /80%/);
});

test("the cold plate switches between its two layouts", async ({ page }) => {
  await open(page, "zoned-cold-plate");
  await page.locator(".q-plate button[data-state=zoned]").click();
  await expect(page.locator(".q-plate img.on")).toHaveAttribute("src", /zoned/);
});

test("the archive shows its measured size", async ({ page }) => {
  await open(page, "compressed-log-search");
  await page.locator(".q-archive").getByText("Just show me").click();
  await expect(page.locator(".q-archive .finding")).toHaveText("28.5 times smaller.");
});

test("the first screen says who this is and where they have worked", async ({ page }) => {
  await open(page);
  await expect(page.locator("h1")).toHaveText("Yasmine Trigui");
  await expect(page.locator(".say")).toContainText("mathematics and computer science");
  await expect(page.locator(".facts a")).toHaveCount(5);
});

test("the home page shows seven projects, and each leads to its page", async ({ page }) => {
  await open(page);
  const works = page.locator(".work");
  await expect(works).toHaveCount(7);
  for (const w of await works.all()) await expect(w.locator("p")).not.toBeEmpty();
  const title = await works.nth(4).locator("h3").innerText();
  await works.nth(4).click();
  await expect(page).toHaveURL(/\/work\//);
  await expect(page.locator("h1")).toHaveText(title);
});

test("the menu opens, closes and leads to a section on small screens", async ({ page }, info) => {
  test.skip(info.project.name === "desktop", "the full navigation is showing");
  await open(page);
  const menu = page.locator(".menu");
  await menu.locator("summary").click();
  await expect(menu.getByRole("link", { name: "Projects" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu.getByRole("link", { name: "Projects" })).toBeHidden();
  await menu.locator("summary").click();
  await menu.getByRole("link", { name: "Projects" }).click();
  await expect(page).toHaveURL(/#work$/);
  await expect(menu.getByRole("link", { name: "Projects" })).toBeHidden();
});

test("results are readable without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto("/work/separatrix/");
  for (const r of await page.locator(".finding").all()) await expect(r).toBeVisible();
  await context.close();
});
