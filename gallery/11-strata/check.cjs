module.exports = async (page, assert) => {
  const value = () => page.locator("#temp").textContent();
  assert.equal(await value(), "21°");
  await page.locator("#hours button").first().click();
  assert.equal(await value(), "18°");
  await page.selectOption("select", { index: 1 });
  assert.equal(await value(), "23°");
  await page.getByText("°F", { exact: true }).click();
  assert.equal(await value(), "73°");
  assert.equal(await page.locator("#chart circle").count(), 7);
};
