module.exports = async (page, assert) => {
  const grid = () => page.waitForFunction(() => document.querySelector("#viewer").hidden);
  const view = () =>
    page.waitForFunction(
      () => document.activeElement.id === "library" && !document.querySelector("#viewer").hidden,
    );
  const title = () => page.textContent("h2");
  assert.equal(await title(), "Moraine Lake");
  await page.click("#library");
  await grid();
  await page.click("#grid button:nth-child(2)");
  await view();
  assert.equal(await title(), "Flakstad");
  await page.click("#heart");
  assert.equal(await page.getAttribute("#heart", "aria-pressed"), "true");
  await page.click("#info");
  assert.equal(await page.textContent("#artist"), "Ben Wicks");
  await page.keyboard.press("Escape");
  assert(!(await page.isVisible("#detail")));
  await page.keyboard.press("ArrowRight");
  assert.equal(await title(), "Great Dunes");
  await page.keyboard.press("Escape");
  await grid();
  assert(
    await page.evaluate(
      () => document.activeElement === document.querySelectorAll("#grid button")[2],
    ),
  );
  await page.click("#faves");
  assert.equal(await page.locator("#grid button:visible").count(), 1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.click("#grid button:visible");
  await view();
  assert.equal(await title(), "Flakstad");
  await page.click("#heart");
  await page.click("#fit");
  assert.equal(await page.getAttribute("#fit", "aria-pressed"), "true");
  await page.click("#picture");
  assert(await page.evaluate(() => document.querySelector("#chrome").inert));
  await page.click("#picture");
  assert(!(await page.evaluate(() => document.querySelector("#chrome").inert)));
  const { width, height } = page.viewportSize();
  await page.mouse.move(width * 0.72, height * 0.5);
  await page.mouse.down();
  await page.mouse.move(width * 0.25, height * 0.5, { steps: 6 });
  await page.mouse.up();
  assert.equal(await title(), "Great Dunes");
  await page.click("#prev");
  assert.equal(await title(), "Flakstad");
  await page.click("#next");
  assert.equal(await title(), "Great Dunes");
  await page.keyboard.press("Escape");
  await grid();
  assert.equal(await page.locator("#grid button:visible").count(), 9);
};
