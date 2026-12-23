module.exports = async (page, assert) => {
  await page.click(".docs");
  assert.ok(await page.isVisible("dialog[open]"));
  await page.click("dialog .launch");
  await page.selectOption("#currency", "EUR");
  await page.click("#wallet");
  assert.ok(await page.isVisible("#walletInfo"));
  await page.click("#pay");
  assert.match(await page.textContent("#receipt p"), /€45.00 via Wallet/);
  assert.equal(await page.textContent("#revenue"), "$47,977.00");
  await page.click("#again");
  assert.ok(await page.isEnabled("#currency"));
};
