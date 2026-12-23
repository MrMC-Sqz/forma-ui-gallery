module.exports = async (page, assert) => {
  const settle = () =>
    page.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
    );
  const seek = async (position) => {
    await page.evaluate((p) => {
      const destination = document.getElementById("walden").getBoundingClientRect().top + scrollY;
      scrollTo({ top: destination * p, behavior: "instant" });
    }, position);
    await settle();
    return page.evaluate(() =>
      Number(document.querySelector(".stage").style.getPropertyValue("--open")),
    );
  };
  const arrived = async (selector) => {
    await page.waitForFunction(
      (q) => Math.abs(document.querySelector(q).getBoundingClientRect().top) < 2,
      selector,
    );
    await settle();
  };
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await settle();
  assert.equal(await seek(0), 0);
  const middle = await seek(0.48);
  assert(middle > 0.5 && middle < 0.75);
  assert.equal(await seek(1), 1);
  assert(await page.evaluate(() => !document.querySelector(".first").inert));
  assert(Math.abs((await seek(0.48)) - middle) < 0.004);
  assert.equal(await seek(0), 0);

  await page.click('header [data-open="studio"]');
  assert(await page.isVisible("dialog #studio"));
  await page.click("#studio button");
  await page.click('#index [href="#passage"]');
  await arrived("#passage");
  assert.match(await page.textContent("#reader span"), /^02/);
  await page.click("#reader button");
  await page.keyboard.press("Escape");
  assert(!(await page.isVisible("dialog")));
  await page.click("#passage .next");
  await arrived("#arc");
  assert.match(await page.textContent("#reader span"), /^03/);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await settle();
  assert.equal(
    await page.locator(".frame img").evaluate((img) => getComputedStyle(img).transform),
    "none",
  );
  await page.click("#arc .next");
  await page.waitForFunction(() => scrollY === 0);
  await page.click(".rail a");
  await arrived("#walden");
  assert.equal(await page.locator(".first").evaluate((el) => getComputedStyle(el).opacity), "1");
};
