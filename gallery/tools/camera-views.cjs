// Render the same model into offline stills and test the WebGL-free path.
const { chromium } = require("playwright"),
  sharp = require("sharp");
const assert = require("node:assert/strict"),
  path = require("node:path");
const { pathToFileURL } = require("node:url");
const root = path.resolve(__dirname, "../22-aperture");
const url = pathToFileURL(path.join(root, "index.html")).href;
(async () => {
  const b = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
  try {
    if (process.argv.includes("--render")) {
      const p = await b.newPage({
        offline: true,
        reducedMotion: "reduce",
        viewport: { width: 1280, height: 800 },
        deviceScaleFactor: 2,
      });
      await p.goto(url);
      assert(await p.locator("canvas").isVisible(), "WebGL 2 required for re-rendering");
      for (let m = 0; m < 3; m++)
        for (let i = 0; i < 3; i++) {
          const pixels = await p.evaluate(
            ([m, i]) => {
              finish = i;
              show(m);
              return canvas.toDataURL();
            },
            [m, i],
          );
          const source = sharp(Buffer.from(pixels.split(",")[1], "base64"));
          const { width, height } = await source.metadata();
          const w = Math.round(height * 1.57);
          await source
            .extract({ width: w, height, left: Math.floor((width - w) / 2), top: 0 })
            .webp({ quality: 93 })
            .toFile(path.join(root, "static", "view-" + m + "-" + i + ".webp"));
        }
      await p.close();
    }
    const page = await b.newPage({ offline: true, viewport: { width: 390, height: 844 } });
    await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (id, ...args) {
        return id === "webgl2" ? null : get.call(this, id, ...args);
      };
    });
    await page.goto(url);
    assert(await page.locator("#fallback").isVisible());
    await require(path.join(root, "check.cjs"))(page, assert);
    for (let m = 0; m < 3; m++)
      for (let i = 0; i < 3; i++) {
        await page.locator('[data-mode="' + m + '"]').click();
        await page.locator('main [data-paint="' + i + '"]').click();
        await page.locator("#fallback").evaluate((el) => el.decode());
      }
    console.log("PASS static preview + all nine combinations");
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
