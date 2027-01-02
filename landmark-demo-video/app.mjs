import { chromium } from "playwright";
import next from "next";
import { createRequestResponseMocks } from "next/dist/server/lib/mock-request.js";
import fs from "node:fs";
export const url = process.env.LOCAL
  ? "http://localhost:3478"
  : "https://realestatecrmdemo.vercel.app";
export const browser = await chromium.launch();
export const p = await browser.newPage({
  viewport: { width: 1440, height: 744 },
  deviceScaleFactor: 1.5,
  baseURL: url,
});
p.setDefaultTimeout(4500);
if (process.env.LOCAL) {
  const app = next({ dev: false, dir: process.cwd() });
  await app.prepare();
  const handler = app.getRequestHandler();
  await p.route("**/*", async (r) => {
    const u = new URL(r.request().url());
    if (u.origin !== url) return r.abort();
    let path = decodeURIComponent(u.pathname);
    if (path === "/_next/image") path = u.searchParams.get("url");
    if (!path.startsWith("/") || path.includes("..") || path.includes("\\"))
      return r.abort();
    try {
      if (path.startsWith("/_next/static/"))
        return await r.fulfill({ path: ".next/" + path.slice(7) });
      if (path.startsWith("/photos/") || path === "/favicon.svg")
        return await r.fulfill({ path: "public" + path });
      let headers = { ...r.request().headers(), host: u.host };
      delete headers["accept-encoding"];
      let chunks = [];
      const { req, res } = createRequestResponseMocks({
        url: u.pathname + u.search,
        headers,
        socket: { remoteAddress: "127.0.0.1" },
        method: "GET",
        resWriter: (b) => {
          chunks.push(Buffer.from(b));
          return true;
        },
      });
      await handler(req, res);
      await r.fulfill({
        status: res.statusCode,
        contentType: String(res.getHeader("content-type") || "text/html"),
        body: Buffer.concat(chunks),
      });
    } catch (e) {
      console.error(path, e.stack);
      await r.abort().catch(() => {});
    }
  });
}
export const wait = (n) => p.waitForTimeout(n);
export async function go(path) {
  await p.goto(path, { waitUntil: "domcontentloaded" });
  await p.evaluate(() => document.fonts.ready);
  await wait(750);
}
if (process.argv[1].endsWith("app.mjs")) {
  for (let path of [
    "/",
    "/properties/the-courtyard-residence",
    "/admin/leads/l0",
    "/admin/properties/the-courtyard-residence/edit",
    "/about",
    "/services",
    "/privacy-policy",
    "/contact",
    "/properties",
    "/sell",
    "/admin",
    "/admin/submissions",
    "/admin/follow-ups",
    "/admin/leads",
    "/admin/settings",
    "/admin/properties",
    "/admin/properties/new",
  ]) {
    await go(path);
    console.log(
      path,
      (await p.locator("body").innerText()).slice(
        0,
        path.includes("l0") ? 850 : 90,
      ),
    );
  }
  await browser.close();
  process.exit();
}
