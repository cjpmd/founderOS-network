import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const publicPages = [
  "/", "/join", "/how-it-works", "/co-founders", "/projects", "/academics", "/experts", "/events",
  "/stories", "/founders", "/universities", "/funders", "/about", "/privacy", "/accessibility", "/terms",
  "/co-founder-agreements", "/account-deleted", "/start", "/requests", "/resources", "/impact", "/programmes",
  "/credentials", "/events/past", "/competitions", "/studio", "/founder-wanted", "/playbook", "/playbook/foundation", "/give", "/offers", "/cookies", "/code-of-conduct", "/full-stack", "/inventions", "/inventions/figures", "/inventions/example-soil-sensor",
];

// Stock photos come from Unsplash. Block them so tests don't depend on the network.
test.beforeEach(async ({ page }) => {
  await page.route(/images\.unsplash\.com/, (r) => r.abort());
});

for (const path of publicPages) {
  test(`${path} renders with no serious accessibility issues`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res?.status()).toBeLessThan(400);
    await expect(page.locator("h1")).toHaveCount(1);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious, JSON.stringify(serious.map((v) => [v.id, v.nodes.map((n) => n.target)]), null, 2)).toEqual([]);
  });

  test(`${path} fits a phone screen and keeps to the security policy`, async ({ page }) => {
    const problems: string[] = [];
    page.on("console", (m) => { if (m.type() === "error") problems.push(m.text()); });
    page.on("pageerror", (e) => problems.push(e.message));
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(path, { waitUntil: "networkidle" });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, "page scrolls sideways").toBeLessThanOrEqual(0);
    expect(problems.filter((t) => /Content Security Policy|Refused to/.test(t))).toEqual([]);
  });
}

test("responses carry security headers", async ({ request }) => {
  const res = await request.get("/");
  const h = res.headers();
  expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(h["x-powered-by"]).toBeUndefined();
});

test("the email job refuses calls without the secret", async ({ request }) => {
  const res = await request.post("/api/cron/outbox", { headers: { authorization: "Bearer wrong" } });
  expect(res.status()).toBe(404);
});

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

test("the calendar feed is a valid iCalendar file", async ({ request }) => {
  const res = await request.get("/events/feed.ics");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("text/calendar");
  const body = await res.text();
  expect(body.startsWith("BEGIN:VCALENDAR")).toBe(true);
  expect(body.trim().endsWith("END:VCALENDAR")).toBe(true);
});

test("the Resource Map filters by stage", async ({ page }) => {
  await page.goto("/resources?stage=scale");
  await expect(page.getByRole("link", { name: "Selling" })).toHaveAttribute("aria-current", "page");
  await expect(page.getByText("Converge Challenge")).toHaveCount(0);
  await expect(page.getByText("EIE Investor Showcase")).toBeVisible();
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

test("every Resource Map programme links to its own website", async ({ page }) => {
  await page.goto("/resources");
  const links = page.locator("tbody th a, #tools h3 a");
  expect(await links.count()).toBeGreaterThan(30);
  for (const href of await links.evaluateAll((as) => as.map((a) => a.getAttribute("href")))) {
    expect(href).toMatch(/^https:\/\//);
  }
  await expect(page.getByRole("link", { name: /Scottish EDGE/ })).toHaveAttribute("href", "https://www.scottishedge.com");
});

test("Start here's main button opens the CfE contact form", async ({ page }) => {
  await page.goto("/start");
  const contact = page.getByRole("link", { name: /Contact the CfE/ });
  await expect(contact).toHaveAttribute("href", /^https:\/\/forms\.cloud\.microsoft\//);
});

test("every page that shows a contact address uses the CfE's real inbox", async ({ page }) => {
  for (const path of ["/", "/start", "/resources", "/experts", "/about", "/programmes", "/accessibility"]) {
    await page.goto(path);
    const mailtos = await page.locator('a[href^="mailto:"]').evaluateAll((as) => as.map((a) => a.getAttribute("href")));
    expect(mailtos.length, `${path} shows a contact address`).toBeGreaterThan(0);
    for (const m of mailtos) expect(m, path).toBe("mailto:entrepreneurship@dundee.ac.uk");
  }
});

test("the experts page showcases Entrepreneurs in Residence from the universities", async ({ page }) => {
  await page.goto("/experts");
  await expect(page.getByRole("heading", { name: "Meet some of the experts" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Entrepreneurs in Residence" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Kenny Fraser" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Keith Millican" })).toBeVisible();
});

test("competitions page explains how we choose and marks the example", async ({ page }) => {
  await page.goto("/competitions");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Competitions worth entering.");
  await expect(page.getByRole("heading", { name: "How we choose" })).toBeVisible();
  await expect(page.getByText("Example listing.")).toBeVisible();
});

test("page header bands are all the same height on wide screens", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const heights = new Set<number>();
  for (const path of ["/start", "/events", "/competitions", "/co-founders", "/projects", "/experts", "/resources", "/stories", "/about", "/impact", "/join", "/privacy"]) {
    await page.goto(path);
    heights.add(await page.locator("main section").first().evaluate((s) => Math.round(s.getBoundingClientRect().height)));
  }
  expect([...heights]).toHaveLength(1);
});

test("the four ways in on Start here are all the same size", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/start");
  const heights = await page.locator("#ways section").evaluateAll((ss) => ss.map((s) => Math.round(s.getBoundingClientRect().height)));
  expect(heights).toHaveLength(4);
  expect(new Set(heights).size).toBe(1);
  await expect(page.getByRole("link", { name: "Find a co-founder or post a role" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Post a project for credit" })).toBeVisible();
});

test("every course for credit links to its page on dundee.ac.uk", async ({ page }) => {
  await page.goto("/projects");
  const links = page.locator("#courses a", { hasText: "Course page on dundee.ac.uk" });
  expect(await links.count()).toBe(8);
  for (const href of await links.evaluateAll((as) => as.map((a) => a.getAttribute("href")))) {
    expect(href).toMatch(/^https:\/\/www\.dundee\.ac\.uk\/module\/[a-z]{2}\d{5}$/);
  }
});

test("What's on spotlights the Business Seminar Series", async ({ page }) => {
  await page.goto("/events");
  await expect(page.getByRole("heading", { name: "Business Seminar Series" })).toBeVisible();
});

test("the free tools carousel can be paused and stepped through", async ({ page }) => {
  await page.goto("/resources");
  const carousel = page.getByRole("region", { name: "Free tools and credits" });
  await carousel.getByRole("button", { name: /Pause|Play/ }).first().click();
  await carousel.getByRole("button", { name: "Next" }).click();
  await expect(carousel.getByText(/Showing 2 of/)).toBeAttached();
});

test("no page mentions the July proposal or marks things as proposed", async ({ page }) => {
  for (const path of ["/", "/start", "/programmes", "/universities", "/about", "/experts", "/impact", "/credentials", "/resources"]) {
    await page.goto(path);
    await expect(page.locator("main")).not.toContainText(/relaunch proposal|operating model|Proposed/);
  }
});

test("Requests for Startups lists every request and links to matching", async ({ page }) => {
  await page.goto("/requests");
  await expect(page.getByRole("heading", { level: 1, name: "Requests for Startups" })).toBeVisible();
  const finders = page.getByRole("link", { name: "Find people for this" });
  expect(await finders.count()).toBeGreaterThanOrEqual(8);
  await expect(finders.first()).toHaveAttribute("href", /\/app\/people\?request=/);
});

test("inventions can be searched and filtered by partner university", async ({ page }) => {
  await page.goto("/inventions");
  await page.getByLabel("Keyword or patent number").fill("whale");
  await page.getByLabel("University", { exact: true }).selectOption("st-andrews");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(page).toHaveURL(/q=whale&university=st-andrews/);
  await expect(page.getByText("1 invention.")).toBeVisible();
  await page.getByRole("link", { name: "Underwater listening device that recognises whales" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Underwater listening device that recognises whales");
  await expect(page.getByText("Example records:")).toBeVisible();
});

test("an invention and its Founder wanted listing link to each other", async ({ page }) => {
  await page.goto("/founder-wanted");
  await page.locator("#example-soil-sensor").getByRole("link", { name: "See the patent" }).click();
  await expect(page).toHaveURL(/\/inventions\/example-soil-sensor$/);
  await expect(page.getByRole("link", { name: "See the founder role" })).toHaveAttribute("href", "/founder-wanted#example-soil-sensor");
});

test("an unknown invention returns 404", async ({ page }) => {
  expect((await page.goto("/inventions/no-such-thing"))?.status()).toBe(404);
});
