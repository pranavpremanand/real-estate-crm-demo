import { p, go, wait, browser } from "./app.mjs";
import fs from "node:fs";
const dir = "landmark-demo-video/raw/";
const snap = (n) => p.screenshot({ path: dir + n + ".jpg", quality: 95 });
try {
  await go("/properties/the-courtyard-residence");
  await p
    .locator('[aria-label="Next photo"]')
    .first()
    .evaluate((e) => window.scrollBy(0, e.getBoundingClientRect().top - 660));
  await wait(800);
  await snap("gallery");
  await p.getByRole("button", { name: "Enquire", exact: true }).first().click();
  for (let [n, v] of Object.entries({
    name: "Diya Raj",
    phone: "9100000011",
    email: "diya@example.com",
    budget: "95 Lakh",
    notes: "Can we visit the villa this weekend?",
  })) {
    await p.locator("dialog [name=" + n + "]").fill(v);
    await wait(150);
    await snap("type" + n);
  }
  const b = p.getByRole("button", { name: "Send enquiry" }).first();
  await b.scrollIntoViewIfNeeded();
  await wait(400);
  await snap("form");
  fs.writeFileSync(dir + "form.json", JSON.stringify(await b.boundingBox()));
  await go("/");
  const h = p.locator(".journey");
  await h.evaluate((e) =>
    window.scrollBy(0, e.getBoundingClientRect().top - 250),
  );
  await wait(850);
  for (let i = 0; i < 105; i++) {
    await h.evaluate(
      (e, t) =>
        window.scrollBy({
          top:
            e.getBoundingClientRect().top -
            250 +
            (800 * (1 - Math.cos(Math.PI * t))) / 2,
          behavior: "instant",
        }),
      i / 104,
    );
    await wait(45);
    await snap("scroll" + i);
  }
  console.log("DONE");
} catch (e) {
  console.log(e.stack);
}
await browser.close();
process.exit();
