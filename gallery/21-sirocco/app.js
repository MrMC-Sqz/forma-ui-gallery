const scene = document.querySelector("main"),
  canvas = document.querySelector("canvas"),
  ctx = canvas.getContext("2d", { alpha: false }),
  slider = document.querySelector("#time"),
  play = document.querySelector("#play"),
  notes = document.querySelector("dialog"),
  clock = document.querySelector("output"),
  label = document.querySelector("strong");
let W,
  H,
  portrait,
  grain,
  frame,
  playing = false,
  from,
  started;
// A seeded, stationary texture. Reversing time always restores exactly the same landscape.
let seed = 127;
function rand() {
  return (seed = (seed * 16807) % 2147483647) / 2147483647;
}
const values = Array.from({ length: 1024 }, rand);
const clamp = (x) => Math.max(0, Math.min(1, x));
const fade = (x) => x * x * (3 - 2 * x);
function noise(x) {
  const i = Math.floor(x),
    k = fade(x - i);
  return (1 - k) * values[i % 1024] + k * values[(i + 1) % 1024];
}
const dust = Array.from({ length: 590 }, () => [rand(), rand() * 0.68, rand(), rand()]);
const sky = [
  [
    [24, 45, 64],
    [103, 101, 100],
    [243, 168, 90],
    [255, 217, 147],
    [249, 143, 49],
  ],
  [
    [26, 22, 47],
    [80, 48, 79],
    [204, 94, 60],
    [255, 169, 72],
    [241, 95, 36],
  ],
  [
    [9, 11, 31],
    [25, 32, 74],
    [64, 71, 124],
    [162, 111, 129],
    [199, 109, 94],
  ],
  [
    [4, 9, 24],
    [12, 23, 52],
    [27, 52, 86],
    [56, 85, 126],
    [53, 74, 107],
  ],
];
const blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * clamp(t));
const color = (rgb, alpha = 1) => "rgba(" + rgb.join(",") + "," + clamp(alpha) + ")";
function grad(x, y, u, v, stops) {
  const g = ctx.createLinearGradient(x, y, u, v);
  for (const [offset, c] of stops) g.addColorStop(offset, c);
  return g;
}
function skyAt(p) {
  const phase = Math.min(p * 3, 2.99999),
    i = Math.floor(phase);
  return sky[i].map((c, j) => color(blend(c, sky[i + 1][j], fade(phase - i))));
}
function paintSky(p, hor) {
  const [a, b, c, d, e] = skyAt(p);
  ctx.fillStyle = grad(0, 0, 0, hor, [
    [0, a],
    [0.3, b],
    [0.72, c],
    [0.94, d],
    [1, e],
  ]);
  ctx.fillRect(0, 0, W, H);
  const night = fade(clamp((p - 0.35) / 0.5));
  const unit = Math.min(W, H),
    x = W * (0.706 + p * 0.152),
    y = H * (portrait ? 0.39 : 0.245) + H * p * 0.47;
  const glow = ctx.createRadialGradient(x, y, 0, x, y, unit * 0.69);
  for (const [at, opacity] of [
    [0, 1],
    [0.18, 0.7],
    [0.4, 0.36],
    [0.7, 0.13],
    [1, 0],
  ])
    glow.addColorStop(at, color([255, 158, 47], opacity * (1 - night)));
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, hor + 20);
  for (const [xx, yy, r, v] of dust) {
    ctx.fillStyle = color([255, 246, 219], (0.07 + night * 0.91) * v);
    ctx.beginPath();
    ctx.arc(xx * W, yy * H, (0.3 + 1.15 * r ** 4) * Math.max(0.78, W / 1280), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.save();
  ctx.shadowBlur = unit * 0.055;
  ctx.shadowColor = "#ffcc62";
  ctx.fillStyle = grad(0, y - unit * 0.1, 0, y + unit * 0.1, [
    [0, "#fffde1"],
    [0.68, "#ffefa4"],
    [1, "#ffce68"],
  ]);
  ctx.beginPath();
  ctx.arc(x, y, unit * (portrait ? 0.116 : 0.108), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Very thin veils of windblown dust cross the disk.
  for (let i = 0; i < 48; i++) {
    const v = hor * (0.33 + 0.63 * values[i]),
      l = W * values[i + 231],
      w = W * (0.05 + 0.65 * values[i + 48]);
    const glint = color([248, 176, 115], (0.055 + 0.06 * values[i + 174]) * (1 - 0.85 * night));
    ctx.fillStyle = grad(l - w, v, l + w, v, [
      [0, "#ffb97a00"],
      [0.5, glint],
      [1, "#ffb97a00"],
    ]);
    ctx.fillRect(l - w, v, 2 * w, H * 0.004 * values[i + 120]);
  }
}
let ridges = [];
function ranges(p, hor) {
  const t = fade(clamp((p - 0.28) / 0.61));
  for (let j = 0; j < 7; j++) {
    const far = blend([225, 116, 52], [78, 26, 36], j / 7);
    const night = blend([44, 63, 93], [10, 16, 34], j / 7);
    if (!ridges[j]) {
      const edge = new Path2D();
      const sea = hor + H * (j * 0.024 - 0.043);
      edge.moveTo(0, H);
      for (let x = 0; x <= W; x += 1) {
        const q = (2.3 * x) / W + j * 32;
        const h =
          noise(q) +
          0.45 * noise(3 * q) +
          0.21 * noise(13 * q) +
          0.058 * noise(55 * q) +
          0.029 * noise(q * 160);
        edge.lineTo(x, sea - H * 0.051 * (h - 0.7));
      }
      edge.lineTo(W, H);
      edge.closePath();
      ridges[j] = edge;
    }
    ctx.fillStyle = color(blend(far, night, t), 0.48 + 0.061 * j);
    ctx.fill(ridges[j]);
  }
}
// Each dune has a separate face in light and a crest that turns into shade.
const dunes = [
  [0.49, 0.622, 0.17, 0.77, 0.6, 0.42, 0.24],
  [0.91, 0.516, 0.44, 0.68, 0.78, 0.34, 0.12],
  [0.19, 0.548, -0.17, 0.74, 0.08, 0.51, 0.26],
  [0.675, 0.608, -0.14, 0.852, 0.24, 0.62, 0.35],
  [1.03, 0.581, 0.56, 0.975, 0.8, 0.46, 0.44],
  [0.3, 0.744, -0.2, 1.07, 0.63, 0.52, 0.48],
  [0.827, 0.795, 0.24, 1.1, 0.68, 0.26, 0.61],
];
function drawDune([x, y, foot, base, split, f, shadow], i, t, adjust) {
  y += adjust;
  base += adjust;
  ctx.save();
  ctx.scale(W, H);
  // Two smooth curves define the silhouette, a third carves out the leeward slope.
  const dune = new Path2D();
  dune.moveTo(foot, base);
  dune.bezierCurveTo(foot + (x - foot) * 0.55, base - 0.01, x - 0.085, y, x, y);
  dune.bezierCurveTo(x + 0.088, y + 0.012, x + 0.12, y + 0.099, x + 0.57, base + 0.02);
  dune.lineTo(1.5, 1.5);
  dune.lineTo(foot, 1.5);
  dune.closePath();
  ctx.clip(dune);
  const shade = (warm, cool) => color(blend(warm, cool, t));
  const light = shade(
    [255 - 135 * shadow, 124 - 105 * shadow, 41 - 24 * shadow],
    [52 - 51 * shadow, 76 - 65 * shadow, 106 - 75 * shadow],
  );
  const mid = shade(
    [190 - 170 * shadow, 60 - 65 * shadow, 18],
    [22 - 22 * shadow, 38 - 38 * shadow, 64 - 45 * shadow],
  );
  const deep = shade([57 - 48 * shadow, 17 - 15 * shadow, 22 - 13 * shadow], [6, 9, 21]);
  ctx.fillStyle = grad(x, y, x + f * 0.032, base, [
    [0, light],
    [0.42, mid],
    [1, deep],
  ]);
  ctx.fillRect(-0.3, y, 1.7, 1.3);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.bezierCurveTo(x - 0.06, y + 0.006, split + 0.14, base - 0.032, split, base + 0.055);
  ctx.lineTo(1.5, 1.3);
  ctx.lineTo(1.5, y - 0.1);
  ctx.lineTo(x, y - 0.1);
  ctx.closePath();
  ctx.fillStyle = grad(x, y, x + 0.009, base, [
    [0, shade([108 - 123 * shadow, 33 - 39 * shadow, 20], [14, 21, 42])],
    [0.64, deep],
    [1, shade([23, 9, 19], [4, 7, 14])],
  ]);
  ctx.fill();
  ctx.strokeStyle = shade([224 - 230 * shadow, 96 - 107 * shadow, 26], [40, 52, 77]);
  ctx.lineWidth = 0.00075;
  ctx.stroke(dune);
  ctx.restore();
}
function paint(position = +slider.value) {
  const time = +slider.value,
    p = position / 120,
    hor = H * (portrait ? 0.615 : 0.536);
  const mins = 17 * 60 + 40 + time;
  clock.textContent = Math.floor(mins / 60) + ":" + String(mins % 60).padStart(2, "0");
  label.textContent =
    time < 46 ? "Golden hour" : time < 75 ? "Sunset" : time < 102 ? "Blue hour" : "Nightfall";
  slider.setAttribute("aria-valuetext", clock.textContent + " · " + label.textContent);
  slider.style.setProperty("--value", p * 100 + "%");
  paintSky(p, hor);
  ranges(p, hor);
  dunes.forEach((d, i) => drawDune(d, i, fade(clamp((p - 0.24) / 0.54)), portrait ? 0.078 : 0));
  ctx.fillStyle = grain;
  ctx.fillRect(0, 0, W, H);
}
function resize() {
  ridges = [];
  const scale = Math.min(devicePixelRatio, 1920 / scene.clientWidth, 1600 / scene.clientHeight);
  W = canvas.width = Math.round(scene.clientWidth * scale);
  H = canvas.height = Math.round(scene.clientHeight * scale);
  portrait = W <= H;
  const tile = document.createElement("canvas");
  tile.width = tile.height = 233;
  const g = tile.getContext("2d");
  const px = g.createImageData(233, 233);
  seed = 137;
  for (let i = 0; i < px.data.length; i += 4) {
    px.data[i] = px.data[i + 1] = px.data[i + 2] = rand() > 0.5 ? 255 : 0;
    px.data[i + 3] = rand() * 15;
  }
  g.putImageData(px, 0, 0);
  grain = ctx.createPattern(tile, "repeat");
  paint();
}
function setPlaying(on) {
  cancelAnimationFrame(frame);
  playing = on;
  play.setAttribute("aria-label", on ? "Pause twilight" : "Play twilight");
  play
    .querySelector("path")
    .setAttribute("d", on ? "M6 4H10V20H6ZM14 4H18V20H14Z" : "M7 4L20 12L7 20Z");
  if (!on) return;
  from = +slider.value === 120 ? 0 : +slider.value;
  started = performance.now();
  frame = requestAnimationFrame(tick);
}
function tick(now) {
  const next = Math.min(120, from + Math.max(0, now - started) / 100);
  slider.value = Math.floor(next);
  paint(next);
  if (next === 120) setPlaying(false);
  else frame = requestAnimationFrame(tick);
}
play.onclick = () => setPlaying(!playing);
slider.oninput = () => {
  setPlaying(false);
  paint();
};
slider.onpointerdown = () => setPlaying(false);
document.querySelector("#info").onclick = () => {
  setPlaying(false);
  notes.showModal();
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden) setPlaying(false);
});
new ResizeObserver(resize).observe(scene);
resize();
