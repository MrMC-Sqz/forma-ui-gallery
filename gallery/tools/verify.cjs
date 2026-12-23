// Browser checks for the static gallery and the legacy design index.
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL, fileURLToPath } = require("node:url");
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const catalog = require("../catalog.json");
const root = path.resolve(__dirname, "..");
const url = (file) => pathToFileURL(path.join(root, file)).href;
const issues = [];
async function check(browser, width) {
  const page = await browser.newPage({ viewport: { width, height: 844 }, offline: true });
  page.setDefaultTimeout(3500);
  page.on("pageerror", (e) => issues.push(e.message));
  page.on("requestfailed", (r) => issues.push(r.url()));
  // Capture the clipboard payload without changing the user's clipboard.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (str) => {
          if (window.noCopy) throw new Error("clipboard blocked");
          window.copied = str;
        },
      },
    });
  });
  const at = (s) => page.locator(s);
  const count = async (n) => {
    assert.equal(await at(".tile:visible").count(), n);
    assert.equal(await at("#count").textContent(), String(n));
  };
  await page.goto(url("index.html"));
  await count(catalog.length);
  assert.equal(
    await page.evaluate(() => [...document.images].every((i) => i.naturalWidth > 0)),
    true,
  );
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.keyboard.press("/");
  assert(await page.evaluate(() => document.activeElement.id === "query"));
  for (const term of ["8", "08号", "#08", "Grafana", "监控 NPU"]) {
    await at("#query").fill(term);
    await count(1);
    assert.equal(await at(".tile:visible").getAttribute("data-number"), "08");
  }
  await at("#query").fill("no_result_abc");
  await count(0);
  await page.click("#empty button");
  await at("#filters button").filter({ hasText: "工作工具" }).click();
  await count(catalog.filter((r) => r[3] === "工作工具").length);
  await at(".tile:visible .heart").first().click();
  await page.reload();
  await page.click("#favorites");
  await count(1);
  await page.click(".tile:visible .heart");
  await count(0);
  await page.click("#empty button");
  await count(catalog.length);
  if (width > 720) {
    await page.click("#view button:last-child");
    assert(await at("#catalog.list .desc").first().isVisible());
    await page.click("#view button:first-child");
  }
  await page.click("#help");
  await page.click("#playbook");
  assert.match(await at("#reader .prose").innerText(), /首.*token/);
  const examples = await at("#reader .prose a").evaluateAll((links) => links.map((a) => a.href));
  for (const [dir] of catalog) assert(examples.includes(url(dir + "/index.html")), dir);
  for (const entry of examples) assert(fs.existsSync(fileURLToPath(entry)), entry);
  await page.keyboard.press("Escape");
  const checkFolders =
    width === 1280 ? catalog : [catalog[0], catalog[6], catalog[7], catalog.at(-1)];
  for (const [dir] of checkFolders) {
    const id = dir.slice(0, 2),
      item = at('[data-number="' + id + '"]');
    const shot = item.locator(".shot");
    assert.equal(await shot.evaluate((a) => a.href), url(dir + "/index.html"));
    await item.locator(".copy").click();
    const payload = await page.evaluate(() => window.copied);
    assert(payload.includes(dir + "/README.md") && payload.includes(id + " 号"));
    await item.locator(".note").click();
    assert.equal(await at("#file").evaluate((a) => a.href), url(dir + "/README.md"));
    assert.equal(await at("#demo").evaluate((a) => a.href), url(dir + "/index.html"));
    const notes = await at("#reader .prose").innerText();
    assert(notes.includes(id) && notes.includes("提示词"));
    assert((await at('#reader .prose a[href^="https://github.com/"]').count()) >= 1);
    assert(await at("#reader").evaluate((e) => e.scrollWidth <= e.clientWidth + 1));
    await page.click("#use");
    assert.equal(payload, await page.evaluate(() => window.copied));
    for (const tab of (await at("#tabs button").all()).slice(1)) {
      await tab.click();
      const file = await tab.innerText();
      const source = fs.readFileSync(path.join(root, dir, file), "utf8");
      assert.equal(
        (await at("pre code").textContent()) === source,
        true,
        dir + "/" + file + " rendered source changed",
      );
      assert(await at(".scroll").evaluate((e) => e.scrollWidth <= e.clientWidth + 1));
    }
    await page.click("#copyFile");
    assert.equal(
      await page.evaluate(() => window.copied === document.querySelector("pre code").textContent),
      true,
    );
    await page.click("#reader .close");
  }
  await page.evaluate(() => (window.noCopy = true));
  await at(".copy").first().click();
  assert.match(await at("#manual textarea").inputValue(), /01-trails/);
  await page.keyboard.press("Escape");
  await page.goto(url("index.html") + "#08");
  await page.waitForSelector("#reader[open]");
  assert.match(await at("#itemName").textContent(), /Pulse/);
  await page.keyboard.press("Escape");
  if (width === 1280) {
    const [demo] = await Promise.all([page.waitForEvent("popup"), at(".shot").first().click()]);
    await demo.waitForLoadState("load");
    assert.equal(await demo.innerText("h1"), "Dolomites");
    await demo.close();
    await page.goto(url("../design-index.html"));
    assert.equal(await at("article").count(), 134);
    const local = await at('a[href$="DESIGN.md"]').evaluateAll((links) => links.map((l) => l.href));
    assert.equal(local.length, 134);
    local.forEach((link) => assert(fs.existsSync(fileURLToPath(link))));
    await at("#q").fill("Linear");
    const button = at("article:visible").filter({ hasText: "Linear" }).first().locator("button");
    await button.click();
    const expected = fileURLToPath(await button.locator("..").locator('a[href$="DESIGN.md"]').evaluate(a => a.href));
    assert((await page.evaluate(() => window.copied)).includes(expected));
    await at("#q").fill("");
    await at("#cat").selectOption("2");
    assert((await at("article:visible").count()) > 0);
    assert.equal(await at('article:visible:not([data-cat="2"])').count(), 0);
    await page.click('a[href="gallery/index.html"]');
    await count(catalog.length);
    console.log(
      "PASS original index, 134 local links, search, copy payload, category and gallery entry",
    );
  }
  await page.close();
  console.log("PASS gallery " + width + "px");
}
(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
  try {
    for (const width of [1280, 768, 390, 320]) await check(browser, width);
    assert.deepEqual(issues, []);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
