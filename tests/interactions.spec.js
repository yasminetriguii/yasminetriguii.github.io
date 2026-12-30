// The figures and guesses on the home page.
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "networkidle" }); // the figures load their scripts separately
});

test("a start beyond the boundary never recovers and one inside it does", async ({ page }) => {
  const figure = page.locator(".phase"), fate = page.locator(".fate");
  const box = await figure.boundingBox();
  await figure.click({ position: { x: box.width * 0.8, y: box.height * 0.15 } });
  await expect(fate).toContainText("never recovers");
  await figure.click({ position: { x: box.width * 0.08, y: box.height * 0.85 } });
  await expect(fate).toContainText("recovers in");
});

test("the boundary can be shown and hidden", async ({ page }) => {
  const button = page.locator("[data-act=boundary]");
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await expect(button).toHaveText("Hide the boundary");
  await button.click();
  await expect(button).toHaveText("Show the boundary");
});

test("results stay hidden until a guess is checked", async ({ page }) => {
  const q = page.locator(".q-surges");
  await expect(q.locator(".result")).toBeHidden();
  await page.locator("#g-surge").fill("20");
  await q.getByText("Check my guess").click();
  await expect(q.locator(".result")).toBeVisible();
  await expect(q.locator(".yours")).toContainText("20 seconds");
});

test("the number question rejects an empty answer and accepts a comma", async ({ page }) => {
  const q = page.locator(".q-ones");
  await q.getByText("Check my guess").click();
  await expect(q.locator(".yours")).toHaveText("Type a whole number first.");
  await page.locator("#g-ones").fill("1,024");
  await page.locator("#g-ones").press("Enter");
  await expect(q.locator(".yours")).toHaveText("You got it.");
});

test("the hall moves between both layouts with the measured totals", async ({ page }) => {
  const q = page.locator(".q-hall"), total = q.locator(".count output");
  await q.getByText("Just show me").click();
  await expect(total).toHaveText("21,708");
  await q.locator("button[data-state=a]").click();
  await expect(total).toHaveText("42,460");
});

test("the choice question needs a choice", async ({ page }) => {
  const q = page.locator(".q-calibration");
  await q.getByText("Check my guess").click();
  await expect(q.locator(".yours")).toHaveText("Pick one of the three first.");
  await q.getByLabel("Neither").check();
  await q.getByText("Check my guess").click();
  await expect(q.locator(".finding")).toBeVisible();
});

test("the scan comparison and the cold plate respond", async ({ page }) => {
  await page.locator(".wipe input").fill("80");
  await expect(page.locator(".wipe")).toHaveAttribute("style", /80%/);
  await page.locator(".q-plate button[data-state=zoned]").click();
  await expect(page.locator(".q-plate img.on")).toHaveAttribute("src", /zoned/);
});

test("every project states its title and finding before any interaction", async ({ page }) => {
  await expect(page.locator(".project")).toHaveCount(7);
  for (const project of await page.locator(".project").all()) {
    await expect(project.locator("h3")).toBeVisible();
    await expect(project.locator(".key")).toBeVisible();
    await expect(project.getByRole("link", { name: "The project" })).toBeVisible();
    await expect(project.getByRole("link", { name: "The essay" })).toBeVisible();
    await expect(project.getByRole("link", { name: "Code" })).toBeVisible();
  }
});

test("the front page has a cover for every project, and each leads to its article", async ({ page }) => {
  const covers = page.locator(".cover");
  await expect(covers).toHaveCount(7);
  const title = await covers.nth(4).locator("b").innerText();
  await covers.nth(4).click();
  await expect(page).toHaveURL(/\/work\//);
  await expect(page.locator("h1")).toHaveText(title);
});

test("the menu opens, closes and leads to a section on small screens", async ({ page }, info) => {
  test.skip(info.project.name === "desktop", "the full navigation is showing");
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

test("every result can be opened at once", async ({ page }) => {
  await page.locator("[data-act=all]").click();
  for (const r of await page.locator(".result").all()) await expect(r).toBeVisible();
});

test("results are readable without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto("/", { waitUntil: "networkidle" }); // the figures load their scripts separately
  for (const r of await page.locator(".finding").all()) await expect(r).toBeVisible();
  await context.close();
});
