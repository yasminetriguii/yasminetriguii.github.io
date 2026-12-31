// The laboratory, the problems, the atlas and the tools for finding and keeping things.
import { expect, test } from "@playwright/test";

const open = (page, path) => page.goto(path, { waitUntil: "networkidle" });
const set = (page, name, value) => page.locator(`[data-lab] [name=${name}]`).evaluate((i, v) => { i.value = v; i.dispatchEvent(new Event("input", { bubbles: true })); }, value);

test.beforeEach(({ page }) => page.emulateMedia({ reducedMotion: "reduce" }));

test.describe("experiments", () => {
  test("the service recovers from a short surge and not from a long one", async ({ page }) => {
    test.setTimeout(60_000);
    await open(page, "/lab/storm/");
    const state = page.locator(".state");
    await expect(state).toContainText("Healthy");
    await set(page, "length", 20);
    await page.getByRole("button", { name: "Double the traffic" }).click();
    await expect(state).toContainText("Surge");
    await expect(state).toContainText("Stuck", { timeout: 25_000 });
  });

  test("the scanner is right with every direction and wrong with few", async ({ page }) => {
    test.setTimeout(60_000);
    await open(page, "/lab/scan/");
    const said = page.locator("figcaption [role=status]");
    await set(page, "arc", 180);
    await expect(said).toContainText(/Every pixel is right|0\.[0-3]% of the disc/, { timeout: 30_000 });
    await set(page, "arc", 30);
    await expect(said).toContainText(/(\d\d|[4-9])\.\d% of the disc/, { timeout: 30_000 });
  });

  test("the same numbers have many sums in few digits and one in many", async ({ page }) => {
    await open(page, "/lab/sums/");
    const said = page.locator(".headline");
    await set(page, "bits", 8);
    await expect(said).toContainText("different answers");
    await page.locator("[data-lab] [value=ones]").check();
    await expect(said).toContainText("your order gives 256");
    await page.locator("[data-lab] [value=kahan]").check();
    await expect(said).toContainText("your order gives 4,096");
  });

  test("comparing offices with their peers finds more than visiting the largest", async ({ page }) => {
    await open(page, "/lab/audit/");
    const found = async method => {
      await page.locator(`[data-lab] [value=${method}]`).check();
      await page.getByRole("button", { name: "Send the reviewers" }).click();
      return parseInt(await page.locator(".headline b").innerText(), 10);
    };
    expect(await found("peers")).toBeGreaterThan(await found("size"));
    await set(page, "planted", 0);
    await page.getByRole("button", { name: "Send the reviewers" }).click();
    await expect(page.locator(".headline")).toContainText("There was nothing to find");
  });

  test("confidence ruins the calibration and leaves the ranking alone", async ({ page }) => {
    await open(page, "/lab/forecast/");
    const read = async () => (await page.locator(".tallies b").allInnerTexts());
    const [rank, slope] = await read();
    await set(page, "drama", 250);
    const [rank2, slope2] = await read();
    expect(rank2).toBe(rank);
    expect(+slope2).toBeLessThan(+slope / 2);
  });

  test("the hall reproduces the totals from the project", async ({ page }) => {
    await open(page, "/lab/hall/");
    const total = page.locator(".headline b").first();
    await expect(total).toHaveText("37,977 m");
    await page.getByRole("button", { name: "Show the project" }).click();
    await expect(total).toHaveText("21,708 m");
    await page.getByRole("button", { name: "Start again" }).click();
    await page.locator("[data-k='3']").focus();
    await page.keyboard.press("ArrowLeft");
    await expect(total).not.toHaveText("37,977 m");
  });

  test("the archive finds what is there and rules out what is not", async ({ page }) => {
    await open(page, "/lab/archive/");
    const said = page.locator(".headline");
    await expect(said).toContainText("found", { timeout: 15_000 });
    await page.getByRole("button", { name: "One that does not" }).click();
    await expect(said).toContainText("Not here");
    await expect(said).toContainText("ruled out without being opened");
  });
});

test("the essay figures answer to their sliders", async ({ page }) => {
  await open(page, "/residuals/what-fifty-per-cent-means/");
  const slide = (f, v) => page.locator(`[data-fig=${f}] input`).evaluate((i, x) => { i.value = x; i.dispatchEvent(new Event("input", { bubbles: true })); }, v);
  await slide("fifty", 100);
  await expect(page.locator(".reads")).toContainText("157 patients were given 100%");
  await expect(page.locator(".reads")).toContainText("83%");
  await open(page, "/residuals/how-many-anomalies/");
  await slide("anomalies", 5);
  await expect(page.locator("[data-fig=anomalies] .odd")).toHaveCount(10);
  await open(page, "/residuals/the-arithmetic-of-nothing/");
  await slide("nothing", 1000);
  await expect(page.locator("[data-fig=nothing] .big")).toContainText(/1 in 3,3\d0,000/);
});

test("problems accept a right answer, a fraction and nothing else", async ({ page }) => {
  await open(page, "/problems/");
  const p = page.locator("#spare-capacity"), answer = p.getByLabel("Your answer");
  await answer.fill("lots"); await answer.press("Enter");
  await expect(p.locator(".verdict")).toContainText("Type a number first");
  await answer.fill("2"); await answer.press("Enter");
  await expect(p.locator(".verdict")).toContainText("less than that");
  await answer.fill("3/7"); await answer.press("Enter");
  await expect(p.locator(".verdict")).toContainText("right");
  await expect(p.locator(".solution")).toHaveAttribute("open", "");
});

test("the front page shows one problem and one experiment, and changes them each week", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-01-04T12:00:00"));
  await open(page, "/");
  const title = page.locator(".week-problem .week:visible h2");
  await expect(title).toHaveCount(1);
  await expect(page.locator(".week-lab a.week:visible")).toHaveCount(1);
  const first = await title.innerText();
  await page.clock.setFixedTime(new Date("2027-01-10T12:00:00"));
  await page.reload({ waitUntil: "networkidle" });
  await expect(title).toHaveText(first);
  await page.clock.setFixedTime(new Date("2027-01-11T12:00:00"));
  await page.reload({ waitUntil: "networkidle" });
  await expect(title).not.toHaveText(first);
});

test("the atlas explains the topic in the address and follows a choice", async ({ page }) => {
  await open(page, "/atlas/#compression");
  await expect(page.locator("#compression")).toBeVisible();
  await expect(page.locator("#queueing")).toBeHidden();
  await page.locator(".map [data-id=queueing]").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#queueing")).toBeVisible();
  await expect(page.locator("#queueing .found a").first()).toBeVisible();
});

test("search finds an essay by a word in its text", async ({ page }) => {
  await open(page, "/");
  await page.keyboard.press("/");
  const box = page.getByRole("dialog", { name: "Search" });
  await box.getByRole("searchbox").fill("avalanche");
  await expect(box.getByRole("link").first()).toContainText("Be suspicious of the clean edge");
  await box.getByRole("searchbox").fill("zzzz");
  await expect(box.locator(".tally")).toContainText("Nothing matches");
  await box.getByRole("button", { name: "Close" }).click();
  await expect(box).toBeHidden();
});

test("an essay can be kept, listed and removed", async ({ page }) => {
  await open(page, "/residuals/the-sum-that-stopped/");
  await page.getByRole("button", { name: "Keep for later" }).click();
  await open(page, "/kept/");
  await expect(page.locator("#kept a")).toContainText("The sum that stopped at 1,024");
  await page.getByRole("button", { name: "Remove" }).click();
  await expect(page.locator("#kept")).toContainText("Nothing here now");
});

test("surprise me goes somewhere else on the site", async ({ page }) => {
  await open(page, "/");
  await page.getByRole("button", { name: "Surprise me" }).first().click();
  await expect(page).toHaveURL(/\/(residuals|lab|notes|problems)\//);
});

test("old links to sections of the home page reach the profile", async ({ page }) => {
  await page.goto("/#phac");
  await expect(page).toHaveURL(/\/profile\/#phac$/);
});

test("the timeline names what was going on in a month", async ({ page }) => {
  await open(page, "/profile/");
  await page.locator("[data-timeline] input").evaluate(i => { i.value = 39.8; i.dispatchEvent(new Event("input", { bubbles: true })); });
  await expect(page.locator("[data-timeline] output")).toHaveText("July 2026");
  await expect(page.locator("[data-timeline] p")).toContainText("Public Health Agency of Canada");
  await expect(page.locator("[data-timeline] p")).not.toContainText("Skyworks");
});
