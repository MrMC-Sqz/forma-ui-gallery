module.exports = async (page, assert) => {
  const el = (s) => page.locator(s);
  const stage = el("#stage");
  const low = await page.evaluate(() => matchMedia("(prefers-reduced-motion:reduce)").matches);
  const initial = await el("#angle").innerText();
  await stage.focus();
  await page.keyboard.press("ArrowRight");
  if (!low)
    await page.waitForFunction(
      (initial) => document.querySelector("#angle").textContent !== initial,
      initial,
    );
  else assert.equal(await el(".lens").evaluate((n) => getComputedStyle(n).transform), "none");
  await page.keyboard.press("Enter");
  assert.equal(await stage.getAttribute("aria-pressed"), "true");
  await el("#flip").click();
  assert.equal(await stage.getAttribute("aria-pressed"), "false");
  await el('[data-tone="2"]').click();
  assert.equal(await el("#finish").textContent(), "Verdigris");
  await el("#details").click();
  assert(await el("dialog").isVisible());
  assert.equal(await el("#material").textContent(), "Verdigris");
  await page.keyboard.press("Escape");
  await stage.scrollIntoViewIfNeeded();
  const box = await stage.boundingBox();
  const x = box.x + box.width * 0.27,
    y = box.y + box.height * 0.35;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.8, y + 36, { steps: 6 });
  await page.mouse.up();
  assert.equal(await stage.getAttribute("aria-pressed"), "false");
  await stage.click();
  assert.equal(await stage.getAttribute("aria-pressed"), "true");
};
