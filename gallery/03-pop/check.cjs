module.exports = async (page, assert) => {
  await page.click("nav [data-show=people]");
  await page.click("#people [data-show=events]");
  assert(await page.isVisible("#events"));
  await page.click("#events [data-show=tickets]");
  assert(await page.isDisabled("#minus"));
  await page.click("#plus");
  assert.equal(await page.textContent("#total"), "¥258");
  await page.click("[data-show=pass]");
  assert.equal(await page.textContent("#count"), "2 day passes");
  await page.keyboard.press("Escape");
  assert(!(await page.isVisible("dialog")));
};
