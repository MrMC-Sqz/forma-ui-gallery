module.exports = async (page, assert) => {
  const mode = async () => page.getAttribute("#play", "aria-label");
  const image = async () => page.evaluate(() => document.querySelector("#art").toDataURL());
  if ((await mode()) === "Pause rotation") await page.click("#play");
  assert.equal(await mode(), "Play rotation");
  await page.click("#reset");
  const original = await image();
  const rect = await page.locator("#art").boundingBox();
  const x = rect.x + rect.width * 0.5,
    y = rect.y + rect.height * 0.5;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + rect.width * 0.21, y - rect.height * 0.16, { steps: 7 });
  await page.mouse.up();
  const moved = await image();
  assert(moved !== original, "Rotation should change the projection");
  await page.click("#smooth");
  assert.equal(await page.getAttribute("#smooth", "aria-pressed"), "true");
  assert((await image()) !== moved, "Smooth should remove dithering");
  await page.click("#dots");
  assert((await image()) === moved, "Changing the finish should preserve the angle");
  await page.click("#reset");
  assert((await image()) === original, "Reset should return to the first projection");
  await page.locator("#art").press("ArrowRight");
  assert((await image()) !== original);
  await page.click("nav button:nth-child(2)");
  assert.equal(await page.textContent("h1"), "Möbius");
  await page.click("nav button:nth-child(3)");
  assert.equal(await page.textContent("h1"), "Bloom");
  await page.click("#play");
  assert.equal(await mode(), "Pause rotation");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForFunction(
    () => document.querySelector("#play").getAttribute("aria-label") === "Play rotation",
  );
  const still = await image();
  await page.click("#about");
  await page.keyboard.press("Escape");
  assert(!(await page.isVisible("dialog")));
  assert((await image()) === still, "Reduced motion must stay paused");
};
