// Regenerate the previews and exercise the actual files with networking disabled.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");
const root = path.resolve(__dirname, "..");

async function run() {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
  const selected = process.argv.slice(2).filter((arg) => /^\d\d$/.test(arg));
  const capture = process.argv.includes("--capture");
  const dirs = fs
    .readdirSync(root)
    .filter(
      (dir) => /^\d\d-/.test(dir) && (!selected.length || selected.includes(dir.slice(0, 2))),
    );
  const errors = [];
  try {
    for (const dir of dirs) {
      const folder = path.join(root, dir);
      const test = require(path.join(folder, "check.cjs"));
      for (const [width, height] of [
        [1280, 800],
        [390, 844],
        [768, 1024],
        [320, 640],
      ]) {
        const page = await browser.newPage({
          viewport: { width, height },
          offline: true,
          locale: "zh-CN",
        });
        const id = dir + " @ " + width;
        page.setDefaultTimeout(3800);
        page.on("pageerror", (e) => errors.push(id + " " + e.message));
        page.on("requestfailed", (r) => errors.push(id + " request failed " + r.url()));
        page.on("request", (r) => {
          if (/^https?:/.test(r.url())) errors.push(id + " external asset " + r.url());
        });
        try {
          await page.goto(pathToFileURL(path.join(folder, "index.html")).href);
          await page.evaluate(() => document.fonts.ready);
          await page.waitForTimeout(width === 1280 ? 850 : 95);
          const layout = await page.evaluate(() => ({
            width: document.documentElement.scrollWidth,
            images: [...document.images]
              .filter((img) => img.hasAttribute("src") && !img.naturalWidth)
              .map((img) => img.src),
          }));
          assert(layout.width <= width + 1, "content wider than screen: " + layout.width);
          assert.deepEqual(layout.images, []);
          if (capture && width === 1280) {
            const png = await page.screenshot({ animations: "disabled" });
            await require("sharp")(png)
              .webp({ quality: 91 })
              .toFile(path.join(folder, "preview.webp"));
          }
          if (process.env.SNAPSHOTS && [390, 1280].includes(width)) {
            await page.screenshot({
              path: path.join(process.env.SNAPSHOTS, dir + "-" + width + ".png"),
            });
          }
          await test(page, assert);
          console.log("PASS", id);
        } catch (e) {
          errors.push(id + " " + e.message.slice(0, 500));
        } finally {
          await page.close();
        }
      }
    }
  } finally {
    await browser.close();
  }
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exitCode = 1;
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
