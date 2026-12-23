// Compose a portable silent reel. Keep each original clip visible edge to edge.
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { pathToFileURL } = require("node:url");
const { execFileSync } = require("node:child_process");
const { chromium } = require("playwright");
const base = path.resolve(__dirname, "..");
const catalog = require("../catalog.json");
async function main() {
  const work = fs.mkdtempSync(path.join(os.tmpdir(), "forma-reel-"));
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
  const encode = (...args) =>
    execFileSync("ffmpeg", ["-loglevel", "error", "-y", ...args], { cwd: work });
  try {
    const window = await browser.newPage({
      offline: true,
      viewport: { width: 896, height: 70 },
      reducedMotion: "reduce",
    });
    await window.goto(pathToFileURL(path.join(base, "motion.html")).href);
    const clips = await window
      .locator(".playlist button")
      .evaluateAll((all) =>
        all.map((b) => [
          b.dataset.id,
          b.querySelector("b").textContent,
          b.querySelector("small").textContent,
        ]),
      );
    const ids = process.argv.slice(2);
    const items = ids.length
      ? ids.map((id) => {
          const item = clips.find((clip) => clip[0] === id);
          if (!item) throw Error("No preview for " + id);
          return item;
        })
      : clips;
    const output = ids.length ? "preview-" + ids.join("-") + ".mp4" : "interaction-reel.mp4";
    const list = [];
    for (const [index, [id, title, technique]] of items.entries()) {
      const [dir, , name] = catalog.find(([dir]) => dir.startsWith(id + "-"));
      await window.setContent(
        "<style>*{box-sizing:border-box}body{display:flex;align-items:center;margin:0;height:70px;gap:17px;padding:0 26px;color:#1b1b1a;background:#fbfaf8;font:18px -apple-system,BlinkMacSystemFont,sans-serif}i{color:#d13d1f;font:18px monospace}b{font-size:22px}small{color:#645d5a;font-size:17px}strong{margin-left:auto;font-weight:500}em{width:6px;height:6px;border-radius:50%;background:#ddd8d6}div{display:flex;gap:5px;padding-left:6px}em.current{background:#ed4b21}</style><i>" +
          id +
          "</i><b>" +
          title +
          "</b><small>" +
          name +
          "</small><strong>" +
          technique +
          "</strong><div>" +
          items.map((_, i) => (i === index ? '<em class="current"></em>' : "<em></em>")).join("") +
          "</div>",
      );
      const label = path.join(work, "caption.png");
      await window.screenshot({ path: label });
      encode(
        "-i",
        path.join(base, dir, "motion.mp4"),
        "-i",
        label,
        "-filter_complex",
        "[0:v]pad=896:630:0:0[bg];[bg][1:v]overlay=0:560:format=auto,format=yuv420p",
        "-an",
        "-c:v",
        "libx264",
        "-crf",
        "18",
        "-preset",
        "fast",
        id + ".mp4",
      );
      list.push("file " + id + ".mp4");
    }
    fs.writeFileSync(path.join(work, "list.txt"), list.join("\n"));
    encode(
      "-f",
      "concat",
      "-i",
      "list.txt",
      "-c",
      "copy",
      "-movflags",
      "+faststart",
      path.join(base, output),
    );
    console.log("Compiled", items.length, "clips.");
  } finally {
    await browser.close();
    fs.rmSync(work, { recursive: true, force: true });
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
