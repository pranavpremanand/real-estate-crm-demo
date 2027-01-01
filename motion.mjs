import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
fs.mkdirSync("test-results", { recursive: true });
const browser = await chromium.launch({ channel: "msedge" });
const p = await browser.newPage({
  viewport: { width: 390, height: 844 },
  hasTouch: false,
  isMobile: false,
  baseURL: process.env.URL || "http://localhost:3000",
});
p.setDefaultTimeout(12000);
const errors = [];
p.on("pageerror", (e) => {
  errors.push(e.message);
  console.error(e.message);
});
p.on("console", (m) => {
  if (m.type() === "error") console.error(m.text().slice(0, 140));
});
const go = async (url) => {
  await p.goto(url, { waitUntil: "domcontentloaded" });
  await p.waitForSelector("main");
  await p.evaluate(() => document.fonts.ready);
};
const shot = async (name) => {
  await p.waitForTimeout(1100);
  await p.screenshot({ path: "test-results/" + name + ".jpg", quality: 86 });
};
const btn = (s) =>
    p.getByRole("button", { name: s, exact: true }).first().click(),
  field = (s, v) =>
    p
      .locator('[name="' + s + '"]')
      .first()
      .fill(v),
  see = (s) => p.getByText(s, { exact: false }).first().waitFor();
await go("/");
await p.waitForTimeout(1200);
for (const width of [390, 1440]) {
  await p.setViewportSize({ width, height: 844 });
  await p.waitForTimeout(350);
  const values = [];
  for (const part of [0, 0.5, 0.9, 0.25]) {
    await p
      .locator(".journey")
      .evaluate(
        (el, t) =>
          window.scrollTo(
            0,
            el.getBoundingClientRect().top +
              scrollY +
              el.offsetHeight * t -
              innerHeight * 0.75,
          ),
        part,
      );
    await p.waitForTimeout(440);
    values.push(
      await p
        .locator(".draw")
        .evaluate((el) => parseFloat(getComputedStyle(el).strokeDashoffset)),
    );
    if (part === 0.5) await shot("journey" + width);
  }
  console.log(width, values);
  assert(
    values[0] > values[1] && values[1] > values[2] && values[3] > values[2],
  );
}
await p.evaluate(() => scrollTo(0, 0));
await p.waitForTimeout(400);
await p.mouse.wheel(0, 680);
await p.waitForTimeout(1000);
console.log(
  "wheel",
  await p.evaluate(() => [scrollY, document.documentElement.className]),
);
await p.locator(".featured .card").first().scrollIntoViewIfNeeded();
const last = await p.evaluate(() => scrollY);
await p.locator(".featured .card").first().click();
await see("Your advisor");
await p.goBack();
await p.waitForTimeout(800);
console.log("back", last, await p.evaluate(() => scrollY));
await p.goForward();
await see("Your advisor");
await p.emulateMedia({ reducedMotion: "reduce" });
await go("/");
assert.equal(
  await p
    .locator(".draw")
    .evaluate((el) => getComputedStyle(el).strokeDashoffset),
  "0px",
);
await p.keyboard.press("Tab");
console.log("focus", await p.evaluate(() => document.activeElement.tagName));
await go("/contact");
await p.locator("iframe").scrollIntoViewIfNeeded();
await p.waitForTimeout(2000);
console.log(
  "Map frames",
  p.frames().map((f) => f.url().slice(0, 80)),
);
assert.equal(errors.length, 0);
await browser.close();
