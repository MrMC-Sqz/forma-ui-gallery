module.exports = async (page, assert) => {
  const at = (s) => page.locator(s);
  const name = () => at(".artist").textContent();
  await at("#next").click();
  assert.equal(await name(), "Édouard Manet");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  assert.equal(await name(), "Vincent van Gogh");
  await at("#painting").focus();
  await page.keyboard.press("Enter");
  assert.equal(await at("#painting").getAttribute("aria-pressed"), "true");
  await page.keyboard.press("ArrowLeft");
  assert.equal(await at("#painting").evaluate((el) => el.style.getPropertyValue("--x")), "44%");
  assert.equal(await name(), "Vincent van Gogh");
  await page.keyboard.press("Escape");
  assert.equal(await at("#painting").getAttribute("aria-pressed"), "false");
  await at("#details").click();
  assert.match(await at("#full img").getAttribute("src"), /436528/);
  await page.keyboard.press("Escape");
  await at("nav button").first().click();
  await page.waitForFunction(() => document.querySelectorAll(".art").length === 1);
  assert.equal(await name(), "Margareta Haverman");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await at("#prev").click();
  assert.equal(
    await page.evaluate(
      () => document.getAnimations().filter((a) => a.playState === "running").length,
    ),
    0,
  );
  assert.equal(await name(), "Vincent van Gogh");
};
