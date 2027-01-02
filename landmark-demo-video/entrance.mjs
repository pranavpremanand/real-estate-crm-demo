import { p, browser, go, wait } from "./app.mjs";
await go("/");
const c = await p.context().newCDPSession(p);
await c.send("Animation.enable");
await c.send("Animation.setPlaybackRate", { playbackRate: 0 });
await p.reload({ waitUntil: "load" });
await p.evaluate(() => document.fonts.ready);
for (let i = 0; i < 31; i++) {
  await p.evaluate(
    (t) =>
      document.getAnimations().forEach((a) => {
        if (a instanceof CSSAnimation) a.currentTime = t;
      }),
    i * 33.333,
  );
  await p.screenshot({
    path: "landmark-demo-video/raw/in" + i + ".jpg",
    quality: 95,
  });
}
await browser.close();
process.exit();
