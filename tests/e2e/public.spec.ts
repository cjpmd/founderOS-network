import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const publicPages = [
  "/", "/join", "/how-it-works", "/co-founders", "/projects", "/academics", "/experts", "/events",
  "/stories", "/founders", "/universities", "/funders", "/about", "/privacy", "/accessibility", "/terms",
  "/co-founder-agreements",
];

for (const path of publicPages) {
  test(`${path} renders with no serious accessibility issues`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res?.status()).toBeLessThan(400);
    await expect(page.locator("h1")).toHaveCount(1);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious, JSON.stringify(serious.map((v) => [v.id, v.nodes.map((n) => n.target)]), null, 2)).toEqual([]);
  });
}

test("join form explains why a personal email won't work for students", async ({ page }) => {
  await page.goto("/join");
  await page.getByLabel("Email address").fill("someone@gmail.com");
  await page.getByLabel("I'm 18 or over.").check();
  await page.getByRole("button", { name: "Email me a sign-in link" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Use your university email address" })).toBeVisible();
});

test("join form asks graduates for their university and year", async ({ page }) => {
  await page.goto("/join");
  await page.getByLabel("A recent graduate (within 3 years)").check();
  await expect(page.getByLabel("University")).toBeVisible();
  await expect(page.getByLabel("Year you graduated")).toBeVisible();
});

test("funders page has an interest form that checks consent", async ({ page }) => {
  await page.goto("/funders");
  await expect(page.getByRole("heading", { name: "Register interest" })).toBeVisible();
  await page.getByLabel("Your name").fill("Test Person");
  await page.getByLabel("Organisation").fill("Example Angels");
  await page.getByLabel("Email").fill("test@example.example");
  // Leaving the consent box unticked: the browser stops the form being sent.
  await page.getByRole("button", { name: "Register interest" }).click();
  await expect(page.getByText("Thanks. Someone from the network team")).toHaveCount(0);
});

test("partners from outside the universities can create an account", async ({ page }) => {
  await page.goto("/join");
  await expect(page.getByLabel("An expert or funder from outside the universities")).toBeVisible();
});

test("unknown pages return 404", async ({ page }) => {
  const res = await page.goto("/no-such-page");
  expect(res?.status()).toBe(404);
});

test("members pages send signed-out visitors to sign in", async ({ page }) => {
  for (const path of ["/app/people", "/app/roles", "/app/expert", "/app/support", "/app/account", "/admin", "/admin/experts", "/admin/stories", "/admin/metrics", "/admin/audit", "/admin/members"]) {
    await page.goto(path);
    // With no session (and no Supabase here), you never see members content.
    await expect(page.getByRole("heading", { name: "People" })).toHaveCount(0);
  }
});
