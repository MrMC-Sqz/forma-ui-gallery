module.exports = async (page, assert) => {
  await page.click("#switch");
  assert.equal(await page.getAttribute("#switch", "aria-pressed"), "true");
  await page.click(".swatches [data-finish=olive]");
  assert.equal(await page.textContent("#label"), "Olive");
  await page.click("#add");
  assert.ok(await page.isVisible("#drawer[open]"));
  assert.equal(await page.textContent("#drawer small"), "Olive");
  await page.click('[aria-label="Add Olive"]');
  assert.match(await page.textContent("#contents"), /€590/);
  await page.click('[aria-label="Remove Olive"]');
  await page.click("#back");
  assert.equal(await page.textContent("#count"), "1");
  await page.click("summary");
  assert.ok(await page.isVisible("details[open] p"));
};
