module.exports = async (page, assert) => {
  const at = (s) => page.locator(s);
  const sample = at(".sample");
  const main = at("#mounted button");
  const box = () => main.boundingBox();
  const state = (key) => at('[data-mode="' + key + '"]').click();
  const width = page.viewportSize().width;
  assert.equal(await sample.count(), 8);
  for (let i = 0; i < 8; i++) {
    await sample.nth(i).click();
    assert.equal(await sample.nth(i).getAttribute("aria-pressed"), "true");
    assert((await box()).width > 90);
    assert((await at("#dimensions").innerText()).includes("px"));
  }
  await at("#next").click();
  assert.equal(await at("#name").textContent(), "立体键帽");
  await state("focus");
  assert((await main.evaluate((el) => getComputedStyle(el).outlineWidth)) === "3px");
  await state("down");
  await state("wait");
  assert.equal(await main.getAttribute("aria-busy"), "true");
  await state("done");
  assert(await main.evaluate((el) => el.hasAttribute("data-done")));
  await state("off");
  assert(await main.isDisabled());
  await state("live");
  assert(await main.isEnabled());
  const r = await box();
  await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
  await page.mouse.down();
  await page.mouse.move(2, 2);
  await page.mouse.up();
  assert.equal(await main.getAttribute("aria-busy"), "false");
  await main.focus();
  await main.press("Space");
  assert.equal(await main.getAttribute("aria-busy"), "true");
  await main.press("Enter");
  assert.deepEqual(await box(), r);
  assert(await main.evaluate((el) => el === document.activeElement));
  await page.waitForSelector("#mounted [data-done]");
  assert.deepEqual(await box(), r);
  await at("#height").press("End");
  await at("#radius").press("Home");
  await at("#label").fill("发布<&项目");
  await at('[data-side="right"]').click();
  await at("#zoom button").last().click();
  assert.equal(await at("#mounted .pl-front").textContent(), "发布<&项目");
  const b = await box();
  assert(b.x >= 0 && b.x + b.width <= width);
  await at("#get").click();
  const field = at("textarea");
  const src = await field.inputValue();
  assert(
    src.includes("发布&lt;&amp;项目") &&
      src.includes("min-height:64px") &&
      src.includes("border-radius:0px"),
  );
  assert(!src.includes("data-preview"));
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async (text) => (window.copied = text) },
    }),
  );
  await at("#copy").click();
  assert.equal(await page.evaluate(() => window.copied), src);
  await at("#formats button").last().click();
  assert(!(await field.inputValue()).includes("<style>"));
  if (width === 1280) {
    const [download] = await Promise.all([page.waitForEvent("download"), at("#download").click()]);
    const html = await require("node:fs/promises").readFile(await download.path(), "utf8");
    const p = await page.context().browser().newPage({ offline: true });
    try {
      p.setDefaultTimeout(3000);
      await p.setContent(html);
      await p.locator("button").press("Enter");
      await p.waitForSelector("button[aria-busy=true]");
      await p.waitForSelector("button[data-done]");
      assert.equal(await p.locator(".pl-front").textContent(), "发布<&项目");
    } finally {
      await p.close();
    }
  }
  await page.keyboard.press("Escape");
  await at("#reset").click();
  assert.equal(await at("#label").inputValue(), "导出文件");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await main.click();
  assert.equal(await main.evaluate((el) => el.getAnimations({ subtree: true }).length), 0);

  if (width !== 320) return;
  // At the smallest viewport, check each preset with a long label and the largest preview.
  const phone = await page
    .context()
    .browser()
    .newPage({
      viewport: { width: 320, height: 640 },
      offline: true,
      hasTouch: true,
      isMobile: true,
      reducedMotion: "reduce",
    });
  try {
    phone.setDefaultTimeout(3800);
    await phone.goto(page.url());
    await phone.locator("#zoom button").last().tap();
    for (let i = 0; i < 8; i++) {
      await phone.locator(".sample").nth(i).tap();
      await phone.locator("#label").fill("导出高清矢量文件");
      await phone.locator("#height").press("End");
      for (const key of ["live", "hover", "down", "focus", "wait", "done", "off"]) {
        await phone.locator('[data-mode="' + key + '"]').tap();
        const { inset, visible } = await phone.evaluate(() => {
          const stage = document.querySelector("#stage").getBoundingClientRect();
          const button = document.querySelector("#mounted button").getBoundingClientRect();
          const visible = [...document.querySelectorAll("#mounted .pl-face>span")]
            .filter((node) => getComputedStyle(node).visibility === "visible")
            .map((node) => node.textContent);
          return {
            inset: Math.min(
              button.left - stage.left,
              stage.right - button.right,
              button.top - stage.top,
              stage.bottom - button.bottom,
            ),
            visible,
          };
        });
        assert(inset > 12);
        assert.deepEqual(visible, [
          key === "wait" ? "处理中" : key === "done" ? "已完成" : "导出高清矢量文件",
        ]);
      }
    }
    await phone.locator("[data-mode=live]").tap();
    await phone.locator("#mounted button").tap();
    await phone.waitForSelector("#mounted [aria-busy=true]");
    await phone.waitForSelector("#mounted [data-done]");
    await phone.locator("#get").tap();
    await phone.evaluate(() => Object.defineProperty(navigator, "clipboard", { value: undefined }));
    await phone.locator("#copy").tap();
    assert(
      await phone
        .locator("textarea")
        .evaluate((el) => el.selectionStart === 0 && el.selectionEnd === el.value.length),
    );
  } finally {
    await phone.close();
  }
};
