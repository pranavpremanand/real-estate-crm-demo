import { chromium } from "playwright";
import fs from "node:fs";
process.chdir("landmark-demo-video");
const b = await chromium.launch(),
  p = await b.newPage({ viewport: { width: 1920, height: 992 } });
const encode = (f) => fs.readFileSync(f).toString("base64");
const css =
  "<style>@font-face{font-family:display;src:url(data:font/woff2;base64," +
  encode(
    "../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2",
  ) +
  ")}@font-face{font-family:body;src:url(data:font/woff2;base64," +
  encode(
    "../node_modules/@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2",
  ) +
  ")}body{margin:0;color:#f6f3ed;background:#313851;font:32px body;overflow:hidden}*{box-sizing:border-box}section{position:absolute;left:114px;top:92px}h1{font:118px/1.02 display;margin:112px 0 45px;letter-spacing:-2px}small{font:25px body;letter-spacing:3px;color:#c2cbd3}footer{position:absolute;bottom:46px;left:114px;font:24px body;color:#c2cbd3}aside{position:absolute;right:0;width:770px;height:992px;background-size:cover;background-position:center}label{font:60px display;display:flex;gap:16px;align-items:center}strong{font-weight:500}</style>";
async function render(html, n, h = 992) {
  await p.setContent(css + html);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({
    path: "raw/" + n + ".png",
    clip: { x: 0, y: 0, width: 1920, height: h },
  });
}
let mark = fs
  .readFileSync("../src/ui.tsx", "utf8")
  .match(/<path d="M2 36[^>]+>/)[0];
for (let end of [false, true]) {
  await render(
    '<aside style="background-image:url(data:image/webp;base64,' +
      encode("../public/photos/" + (end ? 10 : 1) + ".webp") +
      ')"></aside><section><label><svg width="54" height="60" viewBox="0 0 36 40" stroke="currentColor" stroke-width="1.6" fill="none">' +
      mark +
      "</svg>Landmark</label><h1>" +
      (end
        ? "Your agency.<br>Your website & CRM."
        : 'Real Estate Website<br><span style="color:#c2cbd3">+ Lead Management CRM</span>') +
      "</h1>" +
      (end
        ? "<small>GET YOUR OWN BRANDED WEBSITE & CRM</small><br><br><strong>CodeCrest Studio &nbsp; / &nbsp; +91 97780 11255</strong>"
        : "<small>PROFESSIONAL PACKAGE &nbsp; / &nbsp; CODECREST STUDIO</small>") +
      "</section><footer>Interactive product demo · Sample data and simulated backend services</footer>",
    end ? "end" : "intro",
  );
}
await render(
  "<section><small>LANDMARK &nbsp; / &nbsp; MOBILE</small><h1>Property search<br>on the go.</h1></section>" +
    ["mobile", "mob2"]
      .map(
        (n, i) =>
          '<img style="position:absolute;top:48px;height:895px;right:' +
          (i ? 75 : 535) +
          'px;border-radius:30px;border:6px solid #c2cbd3" src="data:image/jpeg;base64,' +
          encode("raw/" + n + ".jpg") +
          '">',
      )
      .join(""),
  "mobile",
);
let t = 0,
  chapter,
  clips = [],
  srt = [],
  clock = (t) =>
    new Date(Math.round((t * 1000) / 30))
      .toISOString()
      .slice(11, 23)
      .replace(".", ",");
for (let line of fs
  .readFileSync("timeline.txt", "utf8")
  .trim()
  .split(/\r?\n/)) {
  if (!line.includes("|")) {
    chapter = line.trim();
    continue;
  }
  let [shots, caption] = line.split(" | "),
    start = t;
  for (let item of shots.split(" ")) {
    let [n, d] = item.split(":"),
      frames = Math.round(+d * 30);
    clips.push({ n, frames, chapter, sub: srt.length });
    t += frames;
  }
  srt.push(
    [srt.length + 1, clock(start) + " --> " + clock(t), caption].join("\n"),
  );
  await p.setContent(
    css +
      '<div style="height:88px;display:flex;align-items:center;padding:0 46px;gap:30px"><small style="width:255px;letter-spacing:1px;font-size:23px">' +
      chapter.toUpperCase() +
      '</small><span style="border-left:1px solid #8991a4;height:36px"></span><div id="ml" style="white-space:nowrap;font:41px body,Nirmala UI">' +
      caption +
      "</div></div>",
  );
  let size = await p.evaluate(async () => {
    await document.fonts.ready;
    let e = document.querySelector("#ml"),
      s = 41;
    while (e.scrollWidth > 1510 && s > 20) e.style.fontSize = --s + "px";
    return s;
  });
  if (size < 35) console.log(size, caption);
  await p.screenshot({
    path: "raw/sub" + (srt.length - 1) + ".png",
    clip: { x: 0, y: 0, width: 1920, height: 88 },
  });
}
fs.writeFileSync("landmark-product-demo-ml.srt", srt.join("\n\n") + "\n");
fs.writeFileSync("raw/timeline.json", JSON.stringify(clips));
console.log(t, t / 30);
await b.close();
