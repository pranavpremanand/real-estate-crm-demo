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
await go("/properties/cedar-heights");
await btn("Enquire");
await field("name", "Site Guest");
await field("phone", "9876543210");
await btn("Send enquiry");
await see("Enquiry received");
await go("/admin/leads");
await btn("Buyers");
await see("Site Guest");
await choose("Status for Site Guest", "Site visit scheduled");
await p.getByText("Site Guest").first().click();
await btn("Schedule follow-up");
await btn("Date");
await choose("Year", "2031");
await choose("Month", "December");
await btn("31 Dec 2031");
await choose("Purpose", "Site visit");
await btn("Save follow-up");
await see("31 Dec 2031");
await btn("Reschedule");
await btn("Time");
await choose("Hour", "01");
await choose("Minute", "45");
await btn("PM");
await btn("Set time · 01:45 PM");
await btn("Save follow-up");
await see("01:45 PM");
await btn("Complete");
await see("Completed");
await p.reload();
await see("Completed");
await btn("Archive lead");
await btn("Restore");
await go("/admin/properties/new");
await field("title", "Test unit");
await field("description", "Example unit");
await field("price", "100000");
await field("area", "1234");
await btn("Save property");
await see("Test unit");
await btn("Actions for Test unit");
await btn("Publish");
await see("Property updated");
await go("/properties");
await see("Test unit");
await go("/admin/properties");
p.on("dialog", (d) => d.accept());
await btn("Actions for Test unit");
await btn("Delete");
await see("Property deleted");
await go("/admin/settings");
await btn("Reset Demo Data");
await go("/admin");
await p.waitForSelector(".metrics");
assert.equal(await p.locator(".metrics b").first().textContent(), "12");
assert.equal(errors.length, 0);
console.log("Follow-ups, status updates, archive, inventory and reset passed");
await browser.close();
