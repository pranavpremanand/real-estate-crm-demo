import { chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "msedge" });
const p = await b.newPage({
  baseURL: process.env.URL || "http://localhost:3000",
});
p.setDefaultTimeout(10000);
await p.route("https://www.google.com/**", (r) =>
  r.fulfill({ body: "Map omitted" }),
);
const dir = "test-results/professional";
fs.mkdirSync(dir, { recursive: true });
const issues = [];
try {
  for (const [name, path, action] of [
    ["buyer", "/admin/leads/l0"],
    ["reverse", "/admin/properties/olive-grove-villa/edit"],
    ["requirements", "/admin/leads/l0", "Edit requirements"],
    ["composer", "/admin/leads/l0", "Email Maya Nair"],
    ["general", "/contact"],
    ["dashboard", "/admin"],
    ["leads", "/admin/leads"],
    ["agenda", "/admin/follow-ups"],
    ["inventory", "/admin/properties"],
    ["submissions", "/admin/submissions"],
    ["settings", "/admin/settings"],
  ]) {
    await p.goto(path, { waitUntil: "domcontentloaded" });
    await p.locator("main h1").first().waitFor();
    await p.evaluate(() => document.fonts.ready);
    if (action) {
      await p
        .getByRole("button", { name: action, exact: true })
        .first()
        .click();
      await p.waitForTimeout(350);
    }
    for (const [width, height] of [
      [360, 800],
      [390, 844],
      [430, 932],
      [768, 1024],
      [1024, 768],
      [1280, 720],
      [1366, 768],
      [1440, 900],
      [1920, 1080],
    ]) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(110);
      const bad = await p.evaluate(() =>
        [
          document.documentElement,
          ...document.querySelectorAll(
            "main article,main td,main button,dialog[open],main a",
          ),
        ]
          .filter(
            (e) =>
              e.clientWidth > 1 &&
              (e.scrollWidth > e.clientWidth + 2 ||
                (e.tagName === "DIALOG" &&
                  (e.getBoundingClientRect().bottom > innerHeight + 1 ||
                    e.getBoundingClientRect().top < 0))),
          )
          .map((e) => [
            e.tagName,
            e.innerText.slice(0, 30),
            e.scrollWidth - e.clientWidth,
          ]),
      );
      if (bad.length) issues.push([name, width, bad.slice(0, 3)]);
      if (
        [390, 1280, 1366].includes(width) &&
        ["buyer", "reverse", "requirements", "composer", "general"].includes(
          name,
        )
      )
        await p.screenshot({
          path: dir + "/" + name + width + ".jpg",
          quality: 88,
          fullPage: width === 390 && !action,
        });
    }
    console.log(name);
  }
  console.log(JSON.stringify(issues).slice(0, 1000));
  assert.equal(issues.length, 0);
} finally {
  await b.close();
}
