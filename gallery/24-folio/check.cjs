module.exports = async (page, assert) => {
  const el = (s) => page.locator(s),
    narrow = page.viewportSize().width <= 690;
  if (!narrow) {
    await el("#focus").click();
    assert.equal(await el("#focus").getAttribute("aria-pressed"), "true");
    await el("#focus").click();
  }
  await el("#art").click();
  assert(await el("dialog").isVisible());
  await page.keyboard.press("Escape");
  if (narrow) await el("#back").click();
  await el('[data-id="2"]').click();
  assert.match(await el("#title").inputValue(), /京都/);
  await el("#body").fill("测试新内容");
  if (narrow) await el("#back").click();
  await el("#query").fill("测试新内容");
  assert.equal(await el(".item").count(), 1);
  await el("#new").click();
  await el("#title").fill("样张");
  await el("#body").fill("样张笔记");
  await el("#star").click();
  assert.equal(await el("#star").getAttribute("aria-pressed"), "true");
  if (narrow) await el("#back").click();
  if (await el("#menu").isVisible()) await el("#menu").click();
  await el('[data-filter="1"]').click();
  await el(".item").first().click();
  assert.equal(await el("#body").inputValue(), "样张笔记");
};
