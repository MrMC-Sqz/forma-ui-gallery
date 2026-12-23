module.exports = async (page, assert) => {
  const el = (s) => page.locator(s);
  await el(".tabs button").nth(1).click();
  assert((await el("pre").nth(1).textContent()).includes("ordered"));
  await el(".copy").first().click();
  await page.waitForFunction(() =>
    /Copied|Selected/.test(document.querySelector(".copy").textContent),
  );
  await el("#theme").click();
  assert(await el("html.dark").count());
  await el("#search").click();
  await el("input").fill("tail latency");
  await el("input").press("Enter");
  await page.waitForURL("**#tail");
  if (await el("#menu").isVisible()) await el("#menu").click();
  await el('#chapters a[href="#median"]').click();
  await page.waitForURL("**#median");
  await page.waitForSelector('#chapters a[aria-current][href="#median"]', { state: "attached" });
};
