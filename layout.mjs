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
const paths = [
  "/",
  "/properties",
  "/properties/the-courtyard-residence",
  "/sell",
  "/about",
  "/services",
  "/privacy-policy",
  "/contact",
  "/admin",
  "/admin/leads",
  "/admin/leads/l1",
  "/admin/follow-ups",
  "/admin/properties",
  "/admin/submissions",
  "/admin/properties/new",
  "/admin/properties/palm-court/edit",
  "/admin/settings",
];
await p.route("https://www.google.com/**", (r) =>
  r.fulfill({ body: "Map omitted in layout test" }),
);
for (const path of paths) {
  await go(path);
  if (path.includes("admin")) await p.waitForSelector(".admin");
  for (const width of [390, 320, 360, 430, 768, 1024, 1440, 1920]) {
    await p.setViewportSize({ width, height: width > 1000 ? 900 : 844 });
    await p.waitForTimeout(65);
    let res = await p.evaluate(() => [
      document.documentElement.scrollWidth - innerWidth,
      ...Array.from(document.querySelectorAll("body *"))
        .filter(
          (e) =>
            e.getBoundingClientRect().right > innerWidth + 2 &&
            !e.closest(".back,.board,.crop"),
        )
        .slice(0, 4)
        .map((e) => e.tagName + "." + e.className),
    ]);
    if (res[0] > 1) console.log(path, width, res);
    if (
      (width === 390 || width === 1440) &&
      ["/", "/admin", "/properties", "/admin/leads"].includes(path)
    )
      await shot(
        (path === "/" ? "home" : path.slice(1).replace("/", "-")) + width,
      );
  }
  console.log(path, "checked");
}
await go("/admin/leads");
for (const width of [360, 390, 430, 768, 1024, 1280, 1366, 1440, 1920]) {
  await p.setViewportSize({ width, height: 800 });
  await p.getByRole("link", { name: "Maya Nair" }).waitFor();
  assert.ok(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  assert.equal(await p.locator("thead").isVisible(), width >= 1120);
}
assert.equal(errors.length, 0);
console.log("Responsive lead layouts passed");
await browser.close();
