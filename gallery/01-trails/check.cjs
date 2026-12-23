module.exports = async (page, assert) => {
  const title = () => page.locator("h1").innerText();
  await page.click("#prev");
  assert.equal(await title(), "Great Dunes");
  await page.keyboard.press("ArrowRight");
  assert.equal(await title(), "Dolomites");
  await page.click("#index");
  await page.locator(".row").nth(1).click();
  assert.equal(await title(), "Vík");
  await page.click("#read");
  assert.match(await page.locator("dialog p").innerText(), /wave/);
  await page.keyboard.press("Escape");
  assert.equal(await page.isVisible("dialog"), false);
};
