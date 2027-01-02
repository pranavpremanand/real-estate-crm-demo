import { p, go, wait, browser } from "./app.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
const dir = "landmark-demo-video/raw/";
fs.mkdirSync(dir, { recursive: true });
const role = (r, name) => p.getByRole(r, { name, exact: true }).first(),
  B = (n) => role("button", n),
  click = (n) => B(n).click(),
  F = (n) => p.locator('[name="' + n + '"]:visible').first(),
  fill = (n, v) => F(n).fill(v),
  choose = async (n, v) => {
    await role("combobox", n).click();
    await role("option", v).click();
  },
  db = () => p.evaluate(() => JSON.parse(localStorage.getItem("landmark-v1"))),
  T = (s) => p.getByText(s).first();
async function align(l, y = 180) {
  await l.evaluate(
    (e, y) =>
      window.scrollBy({
        top: e.getBoundingClientRect().top - y,
        behavior: "instant",
      }),
    y,
  );
  await wait(500);
}
async function shot(n, l, ms = 430) {
  await wait(ms);
  const b = l ? await l.boundingBox() : null;
  console.log(n, b?.x, b?.y);
  const file = dir + n;
  fs.writeFileSync(file + ".json", JSON.stringify(b));
  if (!process.env.RESUME || !fs.existsSync(file + ".jpg"))
    await p.screenshot({ path: file + ".jpg", quality: 96, timeout: 12000 });
}
async function contact(name) {
  await fill("name", name);
  await fill("phone", name === "Diya Raj" ? "9100000011" : "9100000022");
  await fill("email", name.split(" ")[0].toLowerCase() + "@example.com");
}
const lead = "Diya Raj",
  home = "Palm Garden Villa";
try {
  if (!process.env.SKIP) {
    await go("/");
    await shot("hero", B("Next photograph"));
    await click("Next photograph");
    await shot("hero2", null, 850);
    for (let [n, re] of [
      ["featured", /Featured/],
      ["category", /Explore by/],
      ["sellbuy", /Find a place/],
      ["path", /From first/],
    ]) {
      let h = p.locator("h2").filter({ hasText: re }).first();
      await align(h, 130);
      await shot(n, null, 850);
    }
    await p.setViewportSize({ width: 390, height: 844 });
    await go("/");
    await shot("mobile");
    await align(p.locator(".featured"), 130);
    await shot("mob2", null, 850);
    await p.setViewportSize({ width: 1440, height: 744 });
    await go("/properties");
    await shot("search", B("Filters"));
    await click("Filters");
    await choose("Location", "Manjeri");
    await choose("Property type", "Villa");
    await role("combobox", "Budget").click();
    await shot("filter", role("option", /50 Lakh.*1 Crore/));
    await role("option", /50 Lakh.*1 Crore/).click();
    await shot("filters", B("Apply filters"));
    await click("Apply filters");
    await wait(650);
    await align(T("The Courtyard Residence"), 510);
    await shot("result", T("The Courtyard Residence"));
  }
  await go("/properties/the-courtyard-residence");
  await shot("detail", B("Fullscreen gallery"));
  await align(B("Next photo"), 660);
  await shot("gallery", B("Next photo"));
  await click("Next photo");
  await shot("gallery2", null, 600);
  await go("/properties/the-courtyard-residence");
  await align(B("Enquire"), 410);
  await shot("enquire", B("Enquire"));
  await click("Enquire");
  await shot("empty", F("name"));
  await contact(lead);
  await fill("budget", "95 Lakh");
  await fill("notes", "Can we visit the villa this weekend?");
  await B("Send enquiry").scrollIntoViewIfNeeded();
  await shot("form", B("Send enquiry"));
  await click("Send enquiry");
  await T("Enquiry received").waitFor();
  await shot("success", T("Enquiry received"));
  let buyer = (await db()).leads[0];
  assert.equal(buyer.name, lead);
  const profile = "/admin/leads/" + buyer.id;
  await go("/admin/leads");
  await shot("new", T(lead));
  await go("/admin");
  await shot("dash");
  console.log(await p.locator("main").innerText());
  await p.mouse.wheel(0, 460);
  await shot("dash2", null, 800);
  await go("/admin/leads");
  await click("Sellers");
  await shot("sellers", B("Buyers"));
  await click("Buyers");
  await role("searchbox", "Search leads").fill("Diya");
  await shot("buyers", T(lead));
  await go(profile);
  await role("combobox", "Status for " + lead).click();
  await shot("status", role("option", "Contacted"));
  await role("option", "Contacted").click();
  await shot("updated", role("combobox", "Status for " + lead));
  await align(F("notes"));
  await fill(
    "notes",
    "Prefers a garden villa near Manjeri. Arrange a weekend visit.",
  );
  await shot("note", B("Add note"));
  await click("Add note");
  await shot("added");
  await go(profile);
  await shot("icons", B("Email " + lead));
  await click("Email " + lead);
  await fill("subject", "Your villa visit in Manjeri");
  await fill(
    "message",
    "Hi Diya, would Saturday morning work for a visit to The Courtyard Residence?",
  );
  await shot("email");
  await go(profile);
  await click("Schedule follow-up");
  await click("Date");
  let d = new Date();
  d.setDate(d.getDate() + 1);
  if (d.getDate() === 1) await click("Next month");
  let date = d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  let day = B(new RegExp("^0?" + date.replace(/^0/, "") + "$"));
  await shot("date", day);
  await day.click();
  await click("Time");
  await choose("Hour", "11");
  await choose("Minute", "30");
  await shot("time", B(/Set time/));
  await click(/Set time/);
  await choose("Purpose", "Site visit");
  await shot("purpose", B("Save follow-up"));
  await click("Save follow-up");
  await wait(450);
  await align(B("Preview reminder"), 360);
  await shot("task", B("Preview reminder"));
  await click("Preview reminder");
  await shot("reminder");
  await go("/sell");
  await contact("Arun Dev");
  await align(F("name"));
  await shot("owner", B("Continue"));
  await click("Continue");
  await fill("title", home);
  await choose("Property type", "Villa");
  await choose("Location", "Manjeri");
  await fill("price", "8800000");
  await fill("area", "1850");
  await fill("beds", "3");
  await fill("baths", "3");
  await fill(
    "description",
    "A three-bedroom villa with a shaded garden and covered parking.",
  );
  await p
    .locator("input[type=file]")
    .first()
    .setInputFiles("public/photos/10.webp");
  await wait(600);
  await align(F("title"), 110);
  await shot("listing");
  await align(B("Submit property"), 570);
  await shot("submit", B("Submit property"));
  await click("Submit property");
  await T("Property submitted").waitFor();
  await align(T("Property submitted"), 280);
  await shot("submitted", T("Property submitted"));
  let id = (await db()).subs[0].property.id,
    edit = "/admin/properties/" + id + "/edit";
  await go("/admin/leads");
  await shot("sellerlead", T("Arun Dev"));
  await go("/admin/submissions");
  await click("Pending");
  await shot("pending", B("Review"));
  await click("Review");
  await shot("review", B("Approve & create draft"));
  await click("Approve & create draft");
  await T("Draft created").waitFor();
  assert.equal((await db()).homes[0].id, id);
  await go(edit);
  await align(B("Publish property"), 530);
  await shot("publish", B("Publish property"));
  await click("Publish property");
  await wait(650);
  await go("/properties/" + id);
  await T(home).waitFor();
  assert.doesNotMatch(
    await p.locator("body").innerText(),
    /Arun Dev|9100000022|arun@example/i,
  );
  await align(T(home), 400);
  await shot("published", T(home));
  await go(profile);
  await click("Edit requirements");
  for (let n of ["Villa", "Manjeri"])
    await p
      .locator("label")
      .filter({ hasText: new RegExp("^" + n + "$") })
      .locator("span")
      .last()
      .click();
  await fill("max", "9500000");
  await fill("beds", "3");
  await shot("criteria", B("Save requirements"));
  await click("Save requirements");
  await wait(700);
  await align(T("Buyer Requirements"), 130);
  await shot("match", T(/Matching Properties/));
  await align(T(/Matching Properties/), 115);
  await shot("matches", T(home));
  await go(edit);
  await align(T(/Matching Buyers/), 160);
  await shot("reverse", T(lead));
  console.log(await p.locator("main").innerText());
  await go("/admin/properties");
  await shot("grid", B("Actions for " + home));
  await click("Actions for " + home);
  await shot("actions");
  await go(edit);
  await align(F("price"), 300);
  await shot("price", F("price"));
  await fill("price", "8650000");
  await shot("change", F("price"));
  await click("Save changes");
  await wait(700);
  await go("/admin/properties");
  await shot("saved", T(home));
  assert.equal((await db()).homes.find((h) => h.id === id).price, 8650000);
  console.log("DONE");
} catch (e) {
  console.log(e.stack, (await p.locator("body").innerText()).slice(-1050));
  await shot("error");
  process.exit(1);
}
await browser.close();
process.exit();
