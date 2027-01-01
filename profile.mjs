import { chromium } from "playwright";
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on("pageerror", (e) => console.error(e.message));
page.on("console", (m) => {
  if (m.type() === "error") console.error(m.text().slice(0, 200));
});
await page.goto(process.argv[2] || "http://localhost:3000");
await page.waitForTimeout(1500);
const sample = () =>
  page.evaluate(() => {
    let off = 0,
      running = 0;
    for (const el of document.querySelectorAll("body *"))
      for (const part of [null, "::before", "::after"]) {
        const style = getComputedStyle(el, part);
        if (
          style.animationName === "none" ||
          style.animationPlayState !== "running" ||
          !el.getAnimations().some((a) => a.playState === "running")
        )
          continue;
        running++;
        let r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) off++;
      }
    return {
      y: scrollY,
      off,
      running,
      nodes: document.body.querySelectorAll("*").length,
      canvas: document.querySelectorAll("canvas").length,
      lenis: document.documentElement.className,
    };
  });
console.log("top", await sample());
await page.evaluate(() => {
  window.framesMs = [];
  window.ys = [];
  let last = performance.now();
  requestAnimationFrame(function raf(t) {
    framesMs.push(t - last);
    ys.push(scrollY);
    last = t;
    if (framesMs.length < 170) requestAnimationFrame(raf);
  });
});
for (let i = 0; i < 15; i++) {
  await page.mouse.wheel(0, 180);
  await page.waitForTimeout(50);
}
await page.waitForTimeout(550);
console.log(
  await page.evaluate(() => {
    let a = framesMs.slice(1).sort((x, y) => x - y);
    return {
      samples: a.length,
      p95: a[Math.floor(a.length * 0.95)],
      slow: a.filter((x) => x > 34).length,
      positions: ys.slice(0, 10),
    };
  }),
);
for (let v of [0.55, 1]) {
  await page.evaluate((v) => scrollTo(0, document.body.scrollHeight * v), v);
  await page.waitForTimeout(1050);
  console.log(await sample());
}
await page.setViewportSize({ width: 390, height: 844 });
await page.evaluate(() => scrollTo(0, 0));
await page.waitForTimeout(1000);
console.log("mobile", await sample());
await browser.close();
