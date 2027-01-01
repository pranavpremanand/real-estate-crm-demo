import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
fs.mkdirSync("test-results", { recursive: true });
const browser = await chromium.launch({ channel: "msedge" });
async function choose(label, option) {
  await p.getByRole("combobox", { name: label, exact: true }).click();
  await p.getByRole("option", { name: option, exact: true }).click();
}
const p = await browser.newPage({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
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
      .locator('form [name="' + s + '"]')
      .first()
      .fill(v),
  see = (s) => p.getByText(s, { exact: false }).first().waitFor();
await go("/");
await btn("Menu");
await p.keyboard.press("Escape");
await btn("Next photograph");
await btn("Previous photograph");
await choose("Location", "Manjeri");
await btn("Search");
await see("2 matches");
await btn("Filters");
await field("beds", "3");
await btn("Apply filters");
await see("1 matches");
await p.locator(".card").first().click();
await btn("Next photo");
await btn("Fullscreen gallery");
await btn("Close");
await btn("Enquire");
const contact = async (n) => {
  await field("name", n);
  await field("phone", "9876543210");
  await field("email", "sample@example.com");
};
await contact("Buyer Test");
await btn("Send enquiry");
await see("Enquiry received");
await p.getByText("View demo leads").click();
await p.getByText("Buyer Test").first().click();
await p.waitForURL(/\/admin\/leads\/[^/]+$/);
await see("Associated listing");
await see("Add the buyer");
await btn("Edit requirements");
await p
  .locator("dialog label")
  .filter({ hasText: /^Villa$/ })
  .locator("span")
  .last()
  .click();
await field("max", "10000000");
await btn("Save requirements");
await see("Matching Properties (1)");
await choose("Status for Buyer Test", "Contacted");
await field("notes", "Ready to view");
await btn("Add note");
await btn("Schedule follow-up");
await p.locator("dialog textarea").fill("Walkthrough");
await btn("Save follow-up");
await p.reload();
await see("Ready to view");
await btn("Preview reminder");
await see("Simulated email");
await btn("Close");
await go("/admin");
await see("Walkthrough");
await go("/admin/follow-ups");
await btn("Today");
await see("Walkthrough");
await go("/sell");
await contact("Seller Sample");
await btn("Continue");
await field("title", "Test Orchard");
await field("area", "1600");
await field("price", "7500000");
await field("description", "Lovely garden");
await p.locator("[type=file]").setInputFiles("public/photos/4s.webp");
await p.getByLabel("Remove photo 1").waitFor();
await btn("Submit property");
await see("Property submitted");
await go("/admin/submissions");
await see("Test Orchard");
await btn("Review");
await btn("Approve & create draft");
await btn("Approved");
await btn("Review");
await p.getByText("Edit listing").first().click();
await choose("Status", "Published");
await btn("Publish property");
await see("Test Orchard");
await go("/properties");
await see("Test Orchard");
await p.reload();
await see("Test Orchard");
await go("/admin");
await p.waitForSelector(".metrics");
assert.deepEqual(await p.locator(".metrics b").allTextContents(), [
  "14",
  "2",
  "13",
  "3",
  "2",
  "14%",
]);
assert.equal(errors.length, 0);
console.log("Mobile CRM workflow passed");
await browser.close();
