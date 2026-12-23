// Stills from the actual model for static reading, then test without WebGL.
const { chromium } = require("playwright");
const sharp = require("sharp");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const assert = require("node:assert/strict");
const base = path.resolve(__dirname, "../26-optics");
const url = pathToFileURL(path.join(base, "index.html")).href;
(async () => {
  const b = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
  try {
    if (process.argv.includes("--render")) {
      const p = await b.newPage({
        offline: true,
        viewport: { width: 1456, height: 820 },
        deviceScaleFactor: 1.55,
        reducedMotion: "no-preference",
      });
      await p.goto(url);
      assert(await p.evaluate(() => live), "Generating stills requires WebGL 2");
      for (let i = 0; i < 4; i++) {
        const data = await p.evaluate((i) => {
          const s = frameAt(chapters[i].at, 16 / 9);
          s.x = s.y = 0.5;
          s.span = [4.4, 4.35, 6.05, 3.68][i];
          studio.draw(s);
          return canvas.toDataURL("image/png");
        }, i);
        await sharp(Buffer.from(data.split(",")[1], "base64"))
          .resize({ width: 1512 })
          .webp({ quality: 92 })
          .toFile(path.join(base, "stills", i + ".webp"));
      }
      await p.close();
    }
    for (const reduced of [true, false]) {
      const p = await b.newPage({
        offline: true,
        viewport: { width: 390, height: 844 },
        reducedMotion: reduced ? "reduce" : "no-preference",
      });
      if (!reduced)
        await p.addInitScript(() => {
          const get = HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
            return kind === "webgl2" ? null : get.call(this, kind, ...args);
          };
        });
      await p.goto(url);
      assert(await p.locator("canvas").isHidden());
      assert.equal(await p.locator("section img:visible").count(), 5);
      assert(
        await p.evaluate(() =>
          [...document.images].every((img) => img.complete && img.naturalWidth > 0),
        ),
      );
      assert(await p.locator("#actions").isHidden());
      assert.equal(await p.locator("#enable").isVisible(), reduced);
      if (reduced) {
        await p.click("#enable");
        assert(await p.evaluate(() => live));
        await p.click("#plain");
        assert(await p.locator("canvas").isHidden());
      }
      await p.close();
      console.log(
        "PASS",
        reduced ? "reduced motion + optional replay" : "offline with WebGL disabled",
      );
    }
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
