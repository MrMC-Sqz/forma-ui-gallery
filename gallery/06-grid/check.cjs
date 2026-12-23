module.exports = async (page, assert) => {
  await page.click("#next");
  assert.match(await page.textContent("h1"), /Transit/);
  await page.click("#more");
  assert.match(await page.textContent("#info"), /Hall B/);
  await page.click("#close");
  await page.click("#programme");
  await page.click("#info button:last-child");
  assert.match(await page.textContent("h1"), /Degrees/);
  await page.keyboard.press("ArrowRight");
  assert.match(await page.textContent("h1"), /Sound/);
  await page.click("#visit");
  assert(await page.isVisible("dialog"));
  await page.click("#close");
};
