module.exports = async (page, assert) => {
  await page.click("#mute");
  assert.equal(await page.inputValue("#volume"), "0");
  await page.click("#next");
  assert.equal(await page.textContent("#track"), "Salt Air");
  await page.click("#play");
  assert.ok(await page.isVisible(".playing"));
  await page.waitForFunction(() => document.querySelector("#seek").valueAsNumber > 0.1);
  await page.click("#play");
  assert.equal(await page.textContent("#status"), "PAUSED");
  await page.locator("#seek").press("Home");
  assert.equal(await page.inputValue("#seek"), "0");
  await page.click("#previous");
  assert.equal(await page.textContent("#track"), "Golden Hour");
  await page.click("#repeat");
  assert.equal(await page.getAttribute("#repeat", "aria-pressed"), "true");
};
