import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch({ channel: "msedge" });
const p = await browser.newPage({
  baseURL: process.env.URL || "http://localhost:3000",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
});
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("dialog", (d) => d.accept());
p.setDefaultTimeout(9000);
await p.route("https://www.google.com/**", (r) =>
  r.fulfill({ body: "Map disabled for test" }),
);
const db = () =>
  p.evaluate(() => JSON.parse(localStorage.getItem("landmark-v1")));
const go = async (path) => {
  await p.goto(path, { waitUntil: "domcontentloaded" });
  await p
    .locator(path.startsWith("/admin") ? "main h1" : "main")
    .first()
    .waitFor();
  await p.evaluate(() => document.fonts.ready);
};
const role = (r, name) => p.getByRole(r, { name, exact: true }).first();
const btn = (name) => role("button", name).click();
const choose = async (name, v) => {
  await role("combobox", name).click();
  await role("option", v).click();
};
const field = (name, v) =>
  p
    .locator('[name="' + name + '"]:visible')
    .first()
    .fill(v);
const see = (text) => p.getByText(text, { exact: false }).first().waitFor();

const toggle = (label) =>
  p
    .locator("label")
    .filter({ hasText: new RegExp("^" + label + "$") })
    .locator("span")
    .last()
    .click();
const contact = async (name) => {
  await field("name", name);
  await field("phone", "9100000011");
  await field("email", "fixture@example.com");
};
const edit = (id) => "/admin/properties/" + id + "/edit";
const lead = (id) => "/admin/leads/" + id;
const count = (n) => see("Matching Properties (" + n + ")");
const root = "test-results/professional";
fs.mkdirSync(root, { recursive: true });
try {
  await go("/admin/settings");
  await field("reminderEmail", "office@example.com");
  await field("phone", "9123450000");
  await btn("Save settings");
  await see("Agency settings saved");
  await go("/admin/follow-ups");
  await btn("Overdue");
  await see("Anusha Menon");
  await btn("Upcoming");
  await see("Nihal Ali");
  await btn("Preview reminder");
  await see("office@example.com");
  await go("/contact");
  assert.ok(await p.locator("meta[name=description]").getAttribute("content"));
  await see("9123450000");
  await contact("Test Seeker");
  await toggle("Residential plot");
  assert.equal(await p.locator("[name=beds]").count(), 0);
  await toggle("Residential plot");
  await toggle("Villa");
  await toggle("Manjeri");
  await field("min", "6000000");
  await field("max", "5000000");
  await btn("Send enquiry");
  assert.equal((await db()).leads.length, 12);
  await field("max", "9300000");
  await field("beds", "3");
  await field("area", "1500");
  await field("preferences", "Garden");
  await btn("Send enquiry");
  await see("Enquiry received");
  const buyer = (await db()).leads[0];
  assert.equal(buyer.requirements.max, 9300000);
  assert.deepEqual(buyer.requirements.types, ["Villa"]);
  await go("/admin/leads");
  await btn("Buyers");
  await role("searchbox", "Search leads").fill("Seeker");
  await role("link", buyer.name).click();
  await count(1);
  await see("The Courtyard Residence");
  console.log("A structured enquiry and filters passed");
  await btn("Shortlist The Courtyard Residence");
  await p.reload();
  await btn("Shortlist (1)");
  await btn("Remove from shortlist The Courtyard Residence");
  await see("No shortlisted properties");
  await btn("Show matches");
  await btn("Shortlist The Courtyard Residence");
  await btn("Edit requirements");
  await toggle("Malappuram");
  await field("max", "11500000");
  await btn("Save requirements");
  await count(2);
  await p.reload();
  await count(2);
  console.log("C/E preferences updated, shortlist persisted and removed");
  const card = p
    .locator("article")
    .filter({ hasText: "The Courtyard Residence" });
  await card.getByRole("button", { name: "WhatsApp Test Seeker" }).click();
  const url = new URL(await p.locator("dialog a").getAttribute("href"));
  assert.equal(url.host, "wa.me");
  assert.match(
    url.searchParams.get("text"),
    /properties\/the-courtyard-residence/,
  );
  await btn("Close");
  await btn("Call Test Seeker");
  assert.equal(
    await p.locator("dialog a").getAttribute("href"),
    "tel:+919100000011",
  );
  await btn("Close");
  await card.getByRole("button", { name: "Email Test Seeker" }).click();
  assert.match(
    await p.locator("textarea[name=message]").inputValue(),
    /properties\/the-courtyard-residence/,
  );
  await field("recipient", "invalid");
  await btn("Send Email");
  assert.equal(await p.locator("dialog input:invalid").count(), 1);
  await field("recipient", "fixture@example.com");
  await field("subject", "Demo shortlist");
  await btn("Send Email");
  await see("Email simulated");
  await btn("Done");
  await p.reload();
  await see("Demo shortlist");
  console.log(
    "H phone, WhatsApp template, email validation and activity passed",
  );
  await go("/sell");
  await contact("Private Seller");
  await btn("Continue");
  await field("title", "Sunset Grove");
  await choose("Property type", "Villa");
  await choose("Location", "Manjeri");
  await field("price", "8000000");
  await field("area", "1800");
  await field("beds", "3");
  await field(
    "description",
    "Garden villa · Private Seller · fixture@example.com · 9100000011",
  );
  await field("notes", "Internal note only");
  await btn("Submit property");
  await see("Property submitted");
  const sub = (await db()).subs[0],
    id = sub.property.id;
  assert.equal(sub.review, "Pending");
  assert.equal((await db()).leads[0].kind, "Seller");
  await go("/admin/submissions");
  await btn("Pending");
  await btn("Review");
  await btn("Approve & create draft");
  await see("Draft created");
  assert.equal((await db()).homes[0].status, "Draft");
  await go("/properties/" + id);
  await see("Listing unavailable");
  await go(lead(buyer.id));
  await count(2);
  await go(edit(id));
  await btn("Publish property");
  await see("Sunset Grove");
  assert.notEqual((await db()).leads[0].status, "Converted");
  await go(lead(buyer.id));
  await count(3);
  await go(edit(id));
  await see("Matching Buyers (3)");
  await see("Test Seeker");
  await see("Maya Nair");
  await see("Faisal Rahman");
  await field("price", "12000000");
  await btn("Save changes");
  await see("Sunset Grove");
  await go(lead(buyer.id));
  await count(2);
  await go(edit(id));
  await field("price", "8000000");
  await btn("Save changes");
  await see("Sunset Grove");
  await go("/properties/" + id);
  await see("Sunset Grove");
  await btn("Call");
  assert.doesNotMatch(
    await p.locator("body").innerText(),
    /Private Seller|9100000011|fixture@example|Internal note/,
  );
  assert.equal(
    await p.locator("dialog a").getAttribute("href"),
    "tel:+919123450000",
  );
  console.log(
    "D/J seller approval, publication, price changes and privacy passed",
  );
  for (const [action, n] of [
    ["Mark sold", 2],
    ["Publish", 3],
    ["Move to draft", 2],
    ["Publish", 3],
  ]) {
    await go("/admin/properties");
    await btn("Actions for The Courtyard Residence");
    await btn(action);
    await see("Property updated");
    await go(lead(buyer.id));
    await count(n);
    if (action === "Mark sold") {
      await btn("Shortlist (1)");
      await see("Sold");
    }
  }
  await choose("Status for Test Seeker", "Converted");
  await see("Status updated");
  await go(edit(id));
  await see("Matching Buyers (2)");
  await go("/admin");
  await see("21%");
  console.log("F/G availability, closed buyer and analytics passed");
  for (let i = 0; i < 2; i++) {
    await go("/admin/settings");
    await btn("Reset Demo Data");
    await see("Demo data reset");
    const state = await db();
    assert.deepEqual(
      [
        state.leads.length,
        state.homes.length,
        state.tasks.length,
        state.subs.length,
      ],
      [12, 13, 6, 2],
    );
    await go(lead("l0"));
    await count(4);
  }
  console.log("K repeated reset passed");
  await go("/admin/submissions");
  await btn("Review");
  await btn("Reject");
  await see("Submission rejected");
  await btn("Rejected");
  await see("Orchid House");
  await go(lead("l0"));
  await btn("Shortlist Olive Grove Villa");
  await btn("Edit requirements");
  await field("max", "9100000");
  await btn("Save requirements");
  await btn("Shortlist (1)");
  await see("Outside preferences");
  await go("/admin/properties");
  await btn("Actions for Olive Grove Villa");
  await btn("Delete");
  await see("Property deleted");
  await go(lead("l0"));
  await btn("Shortlist (0)");
  await see("No shortlisted properties");
  console.log("Rejection, changed preferences and deleted references passed");
  assert.deepEqual(errors, []);
} catch (error) {
  console.log(
    await p
      .locator("body")
      .innerText()
      .then((s) => s.slice(-650)),
    errors,
  );
  await p.screenshot({ path: root + "/failure.jpg" });
  throw error;
} finally {
  await browser.close();
}
