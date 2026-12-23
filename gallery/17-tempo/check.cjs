module.exports = async (page, assert) => {
  const el = (s) => page.locator(s);
  const done = () => el("#seek").inputValue();
  assert.equal(await el(".lane output").first().textContent(), "32.0%");
  assert.equal(await el(".lane output").last().textContent(), "85.4%");
  const result = await page.evaluate(() => {
    const el = document.createElement("div");
    document.body.append(el);
    let maxDiff = 0;
    for (const [, c] of presets) {
      curve = c;
      const anim = el.animate(
        [{ transform: "translateX(0)" }, { transform: "translateX(1000px)" }],
        { duration: 1000, fill: "both", easing: fn() },
      );
      anim.pause();
      for (let x = 0; x <= 100; x += 5) {
        anim.currentTime = x * 10;
        const measured = new DOMMatrixReadOnly(getComputedStyle(el).transform).m41;
        maxDiff = Math.max(maxDiff, Math.abs(measured / 1000 - progress(x / 100)));
      }
      anim.cancel();
    }
    el.remove();
    reset();
    return maxDiff;
  });
  assert(result < 0.001, "CSS deviation " + result);
  await el("#scenes button").nth(1).click();
  assert.equal(await el(".panel").count(), 2);
  await el("#presets button").last().click();
  assert.equal(await el("#selected").textContent(), "延后加速");
  await el("#seek").press("Home");
  assert.equal(await done(), "0");
  await el("#rate").click();
  assert.equal(await el("#rate").textContent(), "0.5×");
  await el("#play").click();
  await page.waitForFunction(() => document.querySelector("#seek").valueAsNumber > 50);
  await el("#play").click();
  const frozen = await done();
  assert(+frozen < 1000);
  await page.waitForTimeout(40);
  assert.equal(await done(), frozen);
  await el("#length").press("End");
  assert.equal(await el("#ms").textContent(), "1200 ms");
  await el("#scenes button").last().click();
  const dot = el(".handle").first();
  await dot.press("ArrowLeft");
  assert.equal(await el("#selected").textContent(), "自定义");
  const box = await dot.boundingBox();
  const prev = await el("code").textContent();
  await page.mouse.move(box.x + 8, box.y + 8);
  await page.mouse.down();
  await page.mouse.move(box.x - 30, box.y - 25, { steps: 4 });
  await page.mouse.up();
  assert.notEqual(prev, await el("code").textContent());
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async (t) => (window.css = t) },
    }),
  );
  await el("#copy").click();
  const css = await page.evaluate(() => window.css);
  assert(
    css.includes("1200ms") &&
      css.includes(await el("code").textContent()) &&
      css.includes("prefers-reduced-motion"),
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await el("#restart").click();
  assert.equal(await done(), "1000");
  await el("#reset").click();
  assert.equal(await done(), "320");
};
