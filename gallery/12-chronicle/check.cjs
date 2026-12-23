module.exports = async (page, assert) => {
  await page.locator(".lead button").click();
  await page.click("#clip");
  await page.click("#resize");
  assert.equal(await page.locator("#reader").getAttribute("class"), "large");
  await page.keyboard.press("Escape");
  await page.click("#saved");
  await page.click("#reader button");
  await page.click("#clip");
  await page.keyboard.press("Escape");
  assert.equal(await page.innerText("#saved span"), "0");
  await page.locator("#contents button").last().click();
  assert.equal(await page.innerText("#title"), "书页之间的海风");
};
