// Shoot silent, short motion studies from the real local UI. No remote resources.
const fs = require("node:fs");
const path = require("node:path");
const { once } = require("node:events");
const { spawn } = require("node:child_process");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");
const base = path.resolve(__dirname, "..");
const smooth = (x) => {
  const v = Math.max(0, Math.min(1, x));
  return v * v * (3 - 2 * v);
};
const frameRate = 30;
async function action(p, id, f) {
  const click = (selector) =>
    p.evaluate((selector) => document.querySelector(selector).click(), selector);
  if (id === "13") {
    const fraction = smooth((f - 3) / 52) - smooth((f - 80) / 49);
    await p.evaluate((u) => {
      scrollTo({
        top: Math.round(
          (document.querySelector("#walden").getBoundingClientRect().top + scrollY) * u,
        ),
        behavior: "instant",
      });
      render();
    }, fraction);
  } else if (id === "14") {
    if (f === 4) await click("#play");
    if (f === 8 || f === 73) {
      const r = await p.locator(f === 8 ? "#tone" : "#tempo").boundingBox();
      p.center = { x: r.x + r.width * 0.5, y: r.y + r.height * 0.5 };
      await p.mouse.move(p.center.x, p.center.y);
      await p.mouse.down();
    }
    if (f >= 8 && f <= 65)
      await p.mouse.move(
        p.center.x,
        p.center.y + 84 * smooth((f - 8) / 28) - 119 * smooth((f - 36) / 29),
      );
    if (f >= 73 && f < 120)
      await p.mouse.move(
        p.center.x,
        p.center.y - 88 * smooth((f - 73) / 21) + 88 * smooth((f - 94) / 25),
      );
    if (f === 65 || f === 120) await p.mouse.up();
    if (f === 69) await click("#pattern");
    if (f === 123) await click("#reset");
  } else if (id === "15") {
    if (f === 4) await click("#day");
    if (f === 33) await click('[data-id="10"]');
    if (f === 80) await click("#close");
    if (f === 107) await click("#week");
  } else if (id === "16") {
    if (f === 4) await p.locator("#painting").click();
    if (f >= 5 && f <= 58) {
      const r = await p.locator("#painting").boundingBox(),
        s = smooth((f - 5) / 53);
      await p.mouse.move(
        r.x + r.width * (0.5 - 0.21 * Math.sin(5 * s)),
        r.y + r.height * (0.5 + 0.18 * Math.sin(s * 7)),
      );
    }
    if (f === 61) await click("#painting");
    if (f === 75) await click("nav button:last-child");
    if (f === 111) await click("nav button:first-child");
  } else if (id === "17") {
    if (f === 57) await click("#scenes button:last-child");
    if (f === 57) await click("#presets button:nth-child(2)");
    if (f === 108) await click("#reset");
    if (f < 57 || f >= 108)
      await p.evaluate(
        (n) => {
          t = n;
          paint();
        },
        f >= 108
          ? 0.32 * smooth((f - 108) / 24)
          : 0.32 + 0.68 * Math.min(1, f / 30) - smooth((f - 36) / 19),
      );
    else
      await p.evaluate(
        (n) => {
          t = n;
          paint();
        },
        Math.min(1, (f - 57) / 36),
      );
  } else if (id === "18") {
    if (f === 10) {
      await p.mouse.move(830, 390);
      await p.mouse.down();
    }
    if (f >= 10 && f <= 53) {
      const x = 144 * smooth((f - 10) / 23) - 116 * smooth((f - 33) / 20);
      await p.mouse.move(830 + x, 390 + 94 * smooth((f - 10) / 28) - 9 * smooth((f - 38) / 15));
    }
    if (f === 53) await p.mouse.up();
    if (f === 55) await click("#smooth");
    if (f === 69) await click("#dots");
    if (f === 79) await click("nav button:nth-child(2)");
    if (f === 103) await click("nav button:nth-child(3)");
    if (f === 108) await click("#play");
  } else if (id === "19") {
    if (f === 7) await click("#night");
    if (f === 34) await click("#lamp");
    if (f === 57) await click("#shade");
    if (f === 82) await click("#routine");
  } else if (id === "20") {
    if (!f) p.rect = await p.locator("#stage").boundingBox();
    const r = p.rect,
      s = smooth(f / 35),
      u = smooth((f - 57) / 24);
    await p.mouse.move(
      r.x + r.width * (0.18 + 0.66 * s - 0.49 * u + 0.35 * smooth((f - 105) / 26)),
      r.y + r.height * (0.25 + 0.42 * s - 0.41 * u + 0.14 * smooth((f - 105) / 26)),
    );
    if (f === 36 || f === 81) await click("#stage");
    if (f === 108) await click('[data-tone="2"]');
  } else if (id === "21") {
    await p.evaluate(
      (n) => {
        const el = document.querySelector("#time");
        el.value = Math.round(n);
        paint(n);
      },
      30 + 90 * smooth((f - 4) / 68) - 90 * smooth((f - 79) / 52),
    );
  } else if (id === "22") {
    if (f === 6) await click('main [data-paint="0"]');
    if (f === 18) await click('[data-mode="1"]');
    if (f === 48) await click('main [data-paint="2"]');
    if (f === 58) await click('[data-mode="2"]');
    if (f === 91) await click('main [data-paint="1"]');
    if (f === 100) await click('[data-mode="0"]');
  } else if (id === "23") {
    if (f === 7 || f === 113) await click("#library");
    if (f === 30) await click("#grid button:nth-child(2)");
    if (f === 53) await click("#heart");
    if (f === 65) await click("#next");
    if (f === 84 || f === 108) await click("#info");
  } else if (id === "24") {
    if (f === 9 || f === 76) await click("#focus");
    if (f === 31) await click("#art");
    if (f === 65) await p.keyboard.press("Escape");
    if (f === 99) await click('[data-id="2"]');
  } else if (id === "25") {
    if (f === 9) await click("#day1");
    if (f === 30) await click("#day2");
    if (f === 49) await click("#day5");
    if (f === 69) await click("#edit");
    if (f === 85 || f === 96) await click("#minus1");
    if (f === 111) await click("#save");
  } else if (id === "26") {
    await p.evaluate((value) => go(value), Math.min(1, Math.max(0, (f - 2) / 126)));
  } else if (id === "27") {
    if (f === 9) await click('[data-mode="down"]');
    if (f === 17) await click('[data-mode="live"]');
    if (f === 21) await click("#mounted button");
    if (f === 69) await click(".sample:nth-child(3)");
    if (f === 84) await click('[data-mode="focus"]');
    if (f === 96) await click('[data-mode="live"]');
    if (f === 97) await click(".sample:nth-child(4)");
    if (f === 114) await click(".sample:nth-child(5)");
    if (f === 122) await click('[data-mode="down"]');
    if (f === 129) await click('[data-mode="live"]');
  } else if (id === "28") {
    if (f === 6) await click("#fault");
    if ([16, 50, 102].includes(f)) await click("#deploy");
  } else if (id === "29") {
    if (f === 6) await click("#theme");
    if (f === 18) await click('[data-set="2"]');
    if (f === 37) await click('[data-gap="26"]');
    if (f === 56 || f === 112) await click("#repeat");
    if (f === 76) await click("#shuffle");
    if (f === 95) await click("#undo");
  } else if (id === "30") {
    if ([7, 39, 86].includes(f)) {
      const r = await p.locator("#print").boundingBox();
      await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
      await p.mouse.down();
    }
    if (f === 16) await p.mouse.move(10, 10);
    if ([23, 47, 95].includes(f)) await p.mouse.up();
    if (f === 31) await click("#choices button:nth-child(2)");
    if (f === 79) await click("#choices button:nth-child(3)");
  } else if (id === "31") {
    if (f === 7 || f === 49) await click("#move");
    if (f === 29) await click("#undo");
    if (f === 69) await click("#trash");
    if (f === 88) await click("#delete");
    if (f === 115) await p.keyboard.press("Escape");
  }
}
async function renderShot(b, id, extended = false) {
  const dir = path.join(
    base,
    fs.readdirSync(base).find((dir) => dir.startsWith(id + "-")),
  );
  const p = await b.newPage({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: extended ? 1 : 0.7,
    offline: true,
    reducedMotion: "no-preference",
  });
  const target = path.join(dir, extended ? "journey.mp4" : "motion.mp4");
  const useClock = ["22", "25", "27", "28", "29", "30", "31"].includes(id);
  if (useClock) {
    await p.clock.install({ time: new Date(2026, 0, 1, 10) });
    await p.clock.pauseAt(new Date(2026, 0, 1, 10, 0, 2));
  }
  await p.goto(pathToFileURL(path.join(dir, "index.html")).href);
  await p.evaluate(() => document.fonts.ready);
  if (id === "26" && !(await p.evaluate(() => live))) throw Error("Recording 26 requires WebGL 2");
  if (id === "24") await p.evaluate(() => document.getAnimations().forEach((a) => a.finish()));
  const enc = spawn(
    "ffmpeg",
    [
      "-v",
      "error",
      "-y",
      "-f",
      "image2pipe",
      "-framerate",
      String(frameRate),
      "-i",
      "-",
      "-an",
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-crf",
      "18",
      "-movflags",
      "+faststart",
      target,
    ],
    { stdio: ["pipe", "ignore", "inherit"] },
  );
  const done = once(enc, "close");
  try {
    for (let frame = 0; frame < (extended ? 600 : 135); frame++) {
      if (extended) await p.evaluate((x) => go(x), Math.max(0, Math.min(1, (frame - 15) / 555)));
      else await action(p, id, frame);
      if (useClock) await p.clock.runFor(33);
      // Step existing animations to make the UI transition legible in a small preview.
      if (
        ["15", "16", "19", "20", "22", "23", "24", "25", "27", "28", "29", "30", "31"].includes(id)
      )
        await p.evaluate((f) => {
          window.starts ||= new WeakMap();
          for (const a of document.getAnimations()) {
            const duration = a.effect.getComputedTiming().endTime;
            if (!Number.isFinite(duration) || !duration) continue;
            if (!window.starts.has(a)) {
              window.starts.set(a, f);
              a.pause();
            }
            const time =
              (f - window.starts.get(a)) * (location.pathname.includes("15-flow") ? 18 : 32);
            if (time >= duration) a.finish();
            else a.currentTime = time;
          }
        }, frame);
      const jpg = await p.screenshot({ type: "jpeg", quality: 96, scale: "device" });
      if (!enc.stdin.write(jpg)) await once(enc.stdin, "drain");
    }
  } finally {
    enc.stdin.end();
    await p.close();
  }
  const [code] = await done;
  if (code !== 0) throw Error("Encoder failed for " + target);
  console.log(id, fs.statSync(target).size);
}
(async () => {
  const browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "chrome",
    args: ["--mute-audio"],
  });
  try {
    if (process.argv.includes("--journey")) {
      await renderShot(browser, "26", true);
      return;
    }
    const ids = process.argv.slice(2);
    for (const id of ids.length
      ? ids
      : require("../catalog.json")
          .slice(12)
          .map(([dir]) => dir.slice(0, 2)))
      await renderShot(browser, id);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
