module.exports = async (page, assert) => {
  const el = (s) => page.locator(s);
  await el("#pause").click();
  assert.equal(await el("#feed").innerText(), "PAUSED");
  assert.equal(await el(".device").count(), 8);
  const trace = await el("#trace path").first().getAttribute("d");
  await el('[data-range="60"]').click();
  assert.notEqual(await el("#trace path").first().getAttribute("d"), trace);
  await el("#plot").focus();
  await page.keyboard.press("ArrowLeft");
  assert(await el("output").isVisible());
  await page.keyboard.press("Escape");
  assert(await el("output").isHidden());
  await el("#pause").click();
  assert.equal(await el("#feed").innerText(), "SIMULATED");
};
