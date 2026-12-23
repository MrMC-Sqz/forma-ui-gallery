module.exports = async (page, assert) => {
  const time = page.locator("#time"),
    play = page.locator("#play");
  const read = () => page.locator("output").textContent();
  const sample = () =>
    page.evaluate(() => [
      ...document.querySelector("canvas").getContext("2d").getImageData(20, 18, 1, 1).data,
    ]);
  const start = await sample();
  assert.equal(await read(), "18:10");
  await time.press("End");
  assert.equal(await read(), "19:40");
  assert.notDeepEqual(start, await sample());
  await time.press("Home");
  assert.equal(await read(), "17:40");
  await time.press("ArrowRight");
  assert.equal(await read(), "17:41");
  await play.click();
  await page.waitForFunction(() => +document.querySelector("#time").value >= 3);
  await page.locator("#info").click();
  assert(await page.locator("dialog").isVisible());
  const stopped = await read();
  await page.waitForTimeout(180);
  assert.equal(stopped, await read());
  await page.keyboard.press("Escape");
  assert(!(await page.locator("dialog").isVisible()));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await time.evaluate((el) => {
    el.value = 30;
    el.dispatchEvent(new Event("input"));
  });
  assert.deepEqual(start, await sample());
  await time.press("End");
  await play.click();
  await page.waitForFunction(() => +document.querySelector("#time").value < 5);
  await play.click();
  assert.equal(await play.getAttribute("aria-label"), "Play twilight");
};
