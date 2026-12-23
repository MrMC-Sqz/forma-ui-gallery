module.exports = async (page, assert) => {
  const el = (s) => page.locator(s);
  assert.equal(await el("#copy section").count(), 5);
  if (!(await page.evaluate(() => live))) {
    assert.equal(await el("section img:visible").count(), 5);
    assert(await el("#actions").isHidden());
    return;
  }
  const read = () => page.evaluate(() => state);
  const seek = async (value) => {
    await page.evaluate(
      (x) => window.scrollTo({ top: start + x * travel, behavior: "instant" }),
      value,
    );
    await page.waitForFunction((x) => Math.abs(state.p - x) < 0.0005, value);
    return read();
  };
  const width = page.viewportSize().width;
  assert.equal(await page.evaluate(() => travel), page.viewportSize().height * 6);
  assert.equal((await read()).p, 0);
  await page.mouse.wheel(0, 220);
  await page.waitForFunction(() => state.p > 0);
  const middle = await seek(0.345);
  assert(middle.separation[0] === 0 && middle.separation[3] > 0);
  assert(middle.caption[2].opacity > 0.45 && middle.caption[2].opacity < 0.55);
  assert.equal(await el("#stage").evaluate((e) => e.getBoundingClientRect().top), 0);
  const split = await seek(0.46);
  assert(split.separation.every((v) => v === 1));
  assert.equal(split.caption[2].opacity, 1);
  assert.equal(split.index, 2);
  const still = await page.screenshot({ type: "png" });
  const close = await seek(0.669);
  assert(close.zoom > 1.2 && close.separation.every((v) => v === 0));
  assert.equal(close.caption[3].opacity, 1);
  if (width === 1280) assert(close.yaw > 355);
  const end = await seek(0.98);
  assert(end.modelOpacity === 0 && end.caption[4].opacity === 1);
  assert.deepEqual(await seek(0.46), split);
  // Reversing across the full close-up should restore the exact same image.
  assert(still.equals(await page.screenshot({ type: "png" })), "different pixels at same position");
  await el("#inspect").click();
  assert.equal(await el("#panel svg polyline").count(), 4);
  assert.equal(await el("#gap").textContent(), "100%");
  await el("#scrub").press("Home");
  assert.equal((await read()).p, 0);
  await el("#scrub").press("ArrowRight");
  assert((await read()).p > 0);
  await el("#markers button").nth(1).click();
  assert.equal((await read()).index, 1);
  await page.keyboard.press("Escape");
  assert(await el("#panel").isHidden());
  await page.keyboard.press("ArrowRight");
  assert.equal((await read()).index, 2);
  await el("#play").click();
  await page.waitForFunction(() => state.p > 0.465);
  await page.mouse.wheel(0, -80);
  await page.waitForFunction(() => auto === 0);
  await el("#rail button").last().click();
  assert.equal((await read()).p, 1);
  await el("#again").click();
  assert.equal((await read()).p, 0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForFunction(() => !live);
  assert.equal(await el("section img:visible").count(), 5);
  assert.equal(await el("#actions").isHidden(), true);
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
};
