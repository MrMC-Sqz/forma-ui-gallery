// Check the silent previews and sample navigation without making network requests.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs"),
  path = require("node:path");
const { pathToFileURL, fileURLToPath } = require("node:url");
const base = path.resolve(__dirname, "..");
const url = (file) => pathToFileURL(path.join(base, file)).href;
const items = require("../catalog.json").slice(12);
const errors = [];
async function proof(b, width, height) {
  const page = await b.newPage({
    offline: true,
    viewport: { width, height },
    reducedMotion: "no-preference",
  });
  page.setDefaultTimeout(5000);
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("request", (req) => {
    if (/^https?:/.test(req.url())) errors.push(req.url());
  });
  const at = (s) => page.locator(s);
  const fit = async () =>
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await page.goto(url("index.html"));
  await fit();
  for (const [source, id] of [
    ["React Bits", "18"],
    ["UIverse", "19"],
    ["ceternity", "20"],
    ["motionsizes", "21"],
    ["滚动 拆解", "26"],
  ]) {
    await at("#query").fill(source);
    assert.equal(await at(".tile:visible").count(), 1, source);
    assert.equal(await at(".tile:visible").getAttribute("data-number"), id);
  }
  for (const term of ["Apple 交互设计", "苹果风"]) {
    await at("#query").fill(term);
    assert.deepEqual(
      await at(".tile:visible").evaluateAll((nodes) => nodes.map((el) => el.dataset.number)),
      ["22", "23", "24", "25", "26"],
    );
  }
  await at("#query").fill("");
  await at("#filters button").filter({ hasText: "按钮设计" }).click();
  const buttons = ["27", "28", "29", "30", "31"];
  const numbers = () =>
    at(".tile:visible").evaluateAll((list) => list.map((el) => el.dataset.number));
  assert.deepEqual(await numbers(), buttons);
  await at("#filters button").filter({ hasText: "全部" }).click();
  await at("#query").fill("按钮设计");
  assert.deepEqual(await numbers(), buttons);
  await at("#query").fill("交互设计");
  assert.equal(await at(".tile:visible").count(), items.length);
  if (width === 1280) {
    const shot = at('[data-number="18"] .shot');
    await shot.hover();
    await page.waitForSelector(".shot.playing");
    await page.mouse.move(1, 1);
    assert.equal(await at(".shot video").count(), 0);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await shot.hover();
    await page.waitForTimeout(370);
    assert.equal(await at(".shot video").count(), 0);
    await page.emulateMedia({ reducedMotion: "no-preference" });
  }
  await page.click(".feature-link");
  await page.waitForURL(url("motion.html"));
  await fit();
  assert.equal(await at(".playlist").count(), 1);
  assert.equal(await at(".playlist button").count(), items.length);
  assert.equal(Number(await at("#study-count").textContent()), items.length);
  assert.equal(await at("#toc a").count(), 6);
  for (const [dir] of items)
    assert((await at('#text a[href="' + dir + '/index.html"]').count()) > 0, dir);
  for (const href of await at("#text a").evaluateAll((list) => list.map((a) => a.href))) {
    if (href.startsWith("file:")) assert(fs.existsSync(fileURLToPath(href)), href);
    else assert(href.startsWith("https:"));
  }
  for (const [dir, title] of items) {
    const id = dir.slice(0, 2);
    await at('[data-id="' + id + '"]').click();
    await page.waitForFunction(() => document.querySelector("video").currentTime > 0);
    assert.equal(await at("#case").textContent(), title);
    assert.equal(await at("#notes").evaluate((a) => a.href), url("index.html") + "#" + id);
    assert.equal(await at("#try").evaluate((a) => a.href), url(dir + "/index.html"));
    assert.equal(await at("#film").evaluate((v) => v.currentSrc), url(dir + "/motion.mp4"));
    assert.equal(await at("#film").evaluate((v) => v.duration), 4.5);
    assert.equal(await at("#film").evaluate((v) => v.videoWidth), 896);
    await fit();
  }
  await at("#toggle").click();
  assert(await at("#film").evaluate((v) => v.paused));
  await at("#speed").click();
  assert.equal(await at("#film").evaluate((v) => v.playbackRate), 0.5);
  await at("#speed").click();
  assert.equal(await at("#film").evaluate((v) => v.playbackRate), 0.25);
  await at("#seek").press("End");
  await page.waitForFunction(() => document.querySelector("video").currentTime === 4.5);
  await at("#seek").press("Home");
  await page.waitForFunction(() => document.querySelector("video").currentTime === 0);
  if (width === 1280) {
    await at("#expand").click();
    await page.waitForFunction(() => !!document.fullscreenElement);
    await at("#expand").click();
    await page.waitForFunction(() => !document.fullscreenElement);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await at('[data-id="20"]').click();
  await at('[data-id="20"]').click();
  await page.waitForTimeout(230);
  assert.equal(await at("#film").evaluate((v) => v.paused && v.currentTime === 0), true);
  await page.reload();
  assert.equal(await at("#case").textContent(), "光刻收藏卡");
  await at("nav a").first().click();
  await page.waitForURL(url("motion.html") + "#guide");
  await fit();
  await page.close();
  console.log("PASS previews + study", width);
}
async function covers(b) {
  const sharp = require("sharp");
  const page = await b.newPage({
    offline: true,
    viewport: { width: 1440, height: 910 },
    reducedMotion: "reduce",
  });
  for (const [html, file, fullPage] of [
    ["motion.html", "motion-overview.webp", false],
    ["index.html", "overview.webp", true],
  ]) {
    await page.goto(url(html));
    await page.evaluate(() => document.fonts.ready);
    await sharp(await page.screenshot({ fullPage }))
      .webp({ quality: 91 })
      .toFile(path.join(base, file));
  }
  await page.close();
}
(async () => {
  const b = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
  try {
    for (const [w, h] of [
      [1280, 800],
      [390, 844],
      [768, 1024],
      [320, 640],
    ])
      await proof(b, w, h);
    assert.deepEqual(errors, []);
    if (process.argv.includes("--covers")) await covers(b);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
