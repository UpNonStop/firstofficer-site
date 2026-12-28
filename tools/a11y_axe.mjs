#!/usr/bin/env node
/* Playwright + axe-core WCAG 2.1 A/AA audit of the main public pages.
   Usage:
     python3 -m http.server 8765 --bind 127.0.0.1
     node tools/a11y_axe.mjs
*/
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const BASE = process.env.A11Y_BASE || "http://127.0.0.1:8765";
const PAGES = (process.env.A11Y_PAGES || [
  "index.html",
  "calculator.html",
  "pricing.html",
  "about.html",
  "trust.html",
  "product.html",
  "book.html",
  "freebies.html",
  "the-app.html",
  "industries.html",
  "for-hvac.html",
  "for-contractors.html",
  "education.html",
  "field-notes.html",
  "enterprise.html",
  "upns.html",
  "privacy-policy.html",
  "disclaimer.html",
  "404.html",
].join(",")).split(",").map((s) => s.trim()).filter(Boolean);

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
];

const chromePath = process.env.CHROME_PATH || "/usr/bin/google-chrome";
const launch = { args: ["--no-sandbox", "--disable-dev-shm-usage"] };
if (chromePath) launch.executablePath = chromePath;

const browser = await chromium.launch(launch);
let failed = 0;

for (const vp of VIEWPORTS) {
  const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on("pageerror", (e) => consoleErrors.push(String(e)));
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });

  for (const p of PAGES) {
    consoleErrors.length = 0;
    const url = `${BASE}/${p}`;
    try {
      await page.goto(url, { waitUntil: "networkidle", timeout: 45000 });
    } catch {
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
      await page.waitForTimeout(1500);
    }
    await page.waitForTimeout(700);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const serious = results.violations.filter((v) => v.impact === "critical" || v.impact === "serious");
    const cons = [...new Set(consoleErrors)].filter((t) => !/favicon|Download the React DevTools/i.test(t));
    const ok = serious.length === 0 && cons.length === 0;
    if (!ok) failed += 1;
    const ids = serious.map((v) => `${v.id}(${v.nodes.length})`).join(",") || "none";
    console.log(`${ok ? "PASS" : "FAIL"} ${vp.name} ${p} serious=${serious.length} console=${cons.length} ${ids}`);
    if (!ok) {
      for (const v of serious) {
        for (const n of v.nodes.slice(0, 4)) {
          console.log(`  ${v.id}: ${n.html.slice(0, 160)}`);
        }
      }
      for (const c of cons.slice(0, 4)) console.log(`  console: ${c}`);
    }
  }
  await context.close();
}

await browser.close();
if (failed) {
  console.error(`FAIL ${failed} page/viewport pairs`);
  process.exit(1);
}
console.log("PASS axe-core WCAG 2.1 A+AA, 0 critical/serious, 0 console errors");
