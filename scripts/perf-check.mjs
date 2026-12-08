// Measures public pages on a running production build (npm run build && npm start).
// Usage: node scripts/perf-check.mjs [base-url]. Reports page weight and timings
// on a throttled mobile-like connection. Not part of CI: numbers vary by machine.
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://localhost:3000";
const pages = ["/", "/how-it-works", "/co-founders", "/projects", "/funders", "/events", "/stories", "/join"];
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const rows = [];
for (const path of pages) {
  // A fresh browser profile per page, so every page is measured on a first visit.
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  // Roughly "fast 4G": 150 ms latency, 9 Mbit/s down, 4x slower CPU.
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 1_125_000, uploadThroughput: 375_000 });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  await page.addInitScript(() => {
    window.__lcp = 0;
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime; })
      .observe({ type: "largest-contentful-paint", buffered: true });
  });
  await page.goto(base + path, { waitUntil: "networkidle" });
  const m = await page.evaluate(() => {
    const nav = performance.getEntriesByType("navigation")[0];
    const res = performance.getEntriesByType("resource");
    const kb = (f) => Math.round(res.filter(f).reduce((t, r) => t + r.transferSize, 0) / 1024);
    return {
      ttfb: Math.round(nav.responseStart),
      lcp: Math.round(window.__lcp),
      load: Math.round(nav.loadEventEnd),
      html: Math.round(nav.transferSize / 1024),
      js: kb((r) => r.name.endsWith(".js")),
      css: kb((r) => r.name.endsWith(".css")),
      requests: res.length + 1,
    };
  });
  rows.push({ path, ...m });
  await context.close();
}
await browser.close();
console.log("| Page | TTFB ms | LCP ms | Load ms | HTML KB | JS KB | CSS KB | Requests |");
console.log("|---|---|---|---|---|---|---|---|");
for (const r of rows) console.log(`| ${r.path} | ${r.ttfb} | ${r.lcp} | ${r.load} | ${r.html} | ${r.js} | ${r.css} | ${r.requests} |`);
