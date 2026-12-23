const $ = (s) => document.querySelector(s);
const stage = $("#stage"),
  field = $(".showpiece"),
  reduced = matchMedia("(prefers-reduced-motion:reduce)");
const finishes = [
  ["Copper", "#ffd4a3", "#d87740", "#482010", "#100b09"],
  ["Titanium", "#eeeff1", "#9eb9d0", "#253142", "#0b0e15"],
  ["Verdigris", "#a1efdb", "#35ad90", "#173934", "#051615"],
];
const W = 1500,
  H = 942,
  T = Math.PI * 2;
let seed = 43;
function random() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, T);
}
function radial(ctx, x, y, r, colors) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  for (const [p, color] of colors) g.addColorStop(p, color);
  return g;
}
function paper(ctx, amount) {
  const pixels = ctx.getImageData(0, 0, W, H),
    p = pixels.data;
  for (let i = 0; i < p.length; i += 4) {
    const delta = (random() - 0.5) * amount;
    p[i] += delta;
    p[i + 1] += delta;
    p[i + 2] += delta;
  }
  ctx.putImageData(pixels, 0, 0);
}

// Three engraved plates. Rasterize only on a finish change, never on pointer movement.
function atmosphere([name, light, metal, earth, dark]) {
  const ctx = $("#sky").getContext("2d");
  const x = 780,
    y = 437,
    r = 182;
  ctx.fillStyle = radial(ctx, x, y, 820, [
    [0, metal],
    [0.23, metal],
    [0.5, earth],
    [0.92, dark],
  ]);
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.translate(x, y);
  ctx.globalCompositeOperation = "screen";
  for (let i = 0; i < 3200; i++) {
    const a = random() * T,
      spread = 0.55 + 0.15 * Math.sin(a * 6) + 0.1 * Math.sin(a * 14) + 0.15 * Math.sin(a * 24);
    const extent = r * (1.06 + Math.pow(random(), 2) * 1.8 * spread);
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    ctx.lineTo(Math.cos(a) * extent, Math.sin(a) * extent);
    ctx.strokeStyle = metal + "29";
    ctx.lineWidth = 0.35 + random() * 1.8;
    ctx.stroke();
  }
  for (let i = 0; i < 900; i++) {
    const sx = random() * W - W / 2,
      sy = random() * H - H / 2;
    const size = 0.55 + Math.pow(random(), 4) * 2;
    ctx.fillStyle = light;
    ctx.globalAlpha = 0.12 + random() * 0.58;
    circle(ctx, sx, sy, size);
    ctx.fill();
    if (size > 2.4) {
      ctx.fillRect(sx - 0.6, sy - 10, 1.2, 20);
      ctx.fillRect(sx - 7, sy - 0.6, 14, 1.2);
    }
  }
  ctx.restore();
  ctx.save();
  for (const radius of [254, 269, 333]) {
    ctx.setLineDash(radius === 269 ? [2, 11] : []);
    circle(ctx, x, y, radius);
    ctx.strokeStyle = light + "5e";
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  ctx.restore();
  // Fine graduations, alignment marks and a bright contact point.
  for (let i = 0; i < 144; i++) {
    const a = (T * i) / 144,
      from = i % 6 ? 324 : 316;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * from, y + Math.sin(a) * from);
    ctx.lineTo(x + Math.cos(a) * 333, y + Math.sin(a) * 333);
    ctx.strokeStyle = light + "71";
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
  ctx.fillStyle = radial(ctx, x, y, r * 1.7, [
    [0, light],
    [0.58, light],
    [0.61, light + "a0"],
    [0.75, metal + "50"],
    [1, metal + "00"],
  ]);
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = radial(ctx, x - 28, y - 36, r * 1.1, [
    [0, dark],
    [0.76, "#080809"],
    [1, dark],
  ]);
  circle(ctx, x, y, r);
  ctx.fill();
  ctx.strokeStyle = light;
  ctx.lineWidth = 4;
  ctx.stroke();
  const sx = x - r * 0.675,
    sy = y - r * Math.sqrt(1 - 0.675 ** 2);
  ctx.fillStyle = radial(ctx, sx, sy, 109, [
    [0, "#ffffff"],
    [0.08, light],
    [0.23, metal + "c1"],
    [1, metal + "00"],
  ]);
  ctx.fillRect(sx - 110, sy - 110, 220, 220);
  ctx.fillStyle = light;
  ctx.fillRect(sx - 57, sy - 1, 114, 2);
  ctx.fillRect(sx - 1, sy - 57, 2, 114);
  paper(ctx, 16);
}
function relief([name, light, metal, earth, dark]) {
  const ctx = $("#hills").getContext("2d");
  ctx.clearRect(0, 0, W, H);
  // Shrink each mountain profile toward its baseline to produce etched contour lines.
  const profile = [
    (u) =>
      0.48 +
      0.19 * Math.exp(-(((u - 0.53) / 0.23) ** 2)) +
      0.033 * Math.cos(u * 14) +
      0.012 * Math.sin(u * 43),
    (u) => 0.635 - 0.118 * Math.cos(u * 7 + 0.3) + 0.029 * Math.sin(u * 22),
    (u) => 0.709 + 0.093 * Math.sin(6 * u - 0.8) + 0.025 * Math.sin(15 * u),
    (u) => 0.876 + 0.058 * Math.cos(10 * u - 1),
  ];
  profile.forEach((fn, k) => {
    const pts = Array.from({ length: 501 }, (_, i) => {
      const u = i / 500;
      const grit =
        Math.sin(u * 178 + k * 7) * 0.003 +
        Math.sin(u * 412 + 2 * k) * 0.002 +
        Math.sin(u * 61 + k * 9) * 0.006;
      return (fn(u) + (k === 0 ? grit * 2.4 : grit)) * H;
    });
    const g = ctx.createLinearGradient(0, 450, 0, 900);
    g.addColorStop(0, k ? earth : metal);
    g.addColorStop(0.58, dark);
    g.addColorStop(1, dark);
    ctx.beginPath();
    pts.forEach((v, i) => ctx.lineTo(i * 3, v));
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
    for (let j = 0; j < 59; j++) {
      const t = j / 59;
      ctx.beginPath();
      pts.forEach((v, i) =>
        ctx.lineTo(i * 3, v + t * (H * 1.19 - v) + t * 42 * Math.sin(i * 0.023 + k)),
      );
      ctx.lineWidth = j === 0 ? 2.8 : 1.85;
      ctx.globalAlpha = j === 0 ? 0.96 : (0.76 - t * 0.62) * (k === 3 ? 0.4 : 1);
      ctx.strokeStyle = k === 2 || k === 0 || j === 0 ? light : metal;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  });
  paper(ctx, 17);
}
function reverse([name, light, metal, earth, dark]) {
  const ctx = $("#rose").getContext("2d");
  ctx.fillStyle = radial(ctx, W / 2, H / 2, 780, [
    [0, earth],
    [1, dark],
  ]);
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.translate(W / 2, H / 2);
  for (let j = 0; j < 79; j++) {
    ctx.beginPath();
    for (let i = 0; i <= 800; i++) {
      const t = (i * T) / 800,
        r = 212 + Math.cos(12 * t + j * 0.078) * 78;
      ctx.lineTo(Math.cos(t + j * 0.012) * r, Math.sin(t + j * 0.012) * r);
    }
    ctx.strokeStyle = j % 4 ? metal : light;
    ctx.globalAlpha = 0.63;
    ctx.lineWidth = 1.25;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = light;
  for (const r of [110, 118, 305, 318]) {
    ctx.setLineDash(r === 318 ? [3, 6] : []);
    circle(ctx, 0, 0, r);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(-500, 0);
  ctx.lineTo(-343, 0);
  ctx.moveTo(343, 0);
  ctx.lineTo(500, 0);
  ctx.stroke();
  ctx.font = 'italic 94px "Times New Roman"';
  ctx.textAlign = "center";
  ctx.fillStyle = light;
  ctx.fillText("U", 0, 30);
  ctx.restore();
  paper(ctx, 19);
}
function finish(n) {
  const palette = finishes[n];
  document.documentElement.style.setProperty("--gold", palette[1]);
  document.documentElement.style.setProperty("--base", palette[2]);
  $("#finish").textContent = $("#material").textContent = palette[0];
  document
    .querySelectorAll("[data-tone]")
    .forEach((b) => b.setAttribute("aria-pressed", +b.dataset.tone === n));
  seed = 43;
  atmosphere(palette);
  relief(palette);
  reverse(palette);
}
document
  .querySelectorAll("[data-tone]")
  .forEach((b) => (b.onclick = () => finish(+b.dataset.tone)));
finish(0);

const clamp = (x) => Math.max(-1, Math.min(1, x));
let target = [0, 0],
  current = [0, 0],
  frame = 0,
  last = 0;
function draw() {
  const [x, y] = current;
  const angle = reduced.matches ? 0 : -10 + 21 * x;
  const vars = {
    "--x": x,
    "--y": y,
    "--pitch": 6 - 17 * y + "deg",
    "--yaw": angle + "deg",
    "--z": -9 + 5 * x + "deg",
    "--lx": 40 + 46 * x + "%",
    "--ly": 40 + 45 * y + "%",
    "--angle": 50 + angle * 1.43 + "%",
  };
  Object.entries(vars).forEach(([key, value]) => field.style.setProperty(key, value));
  const rounded = Math.round(angle);
  $("#angle").textContent =
    (rounded < 0 ? "−" : "+") + String(Math.abs(rounded)).padStart(2, "0") + "°";
}
function tick(t) {
  const dt = Math.min(48, t - last);
  last = t;
  const k = 1 - Math.exp(-dt / 92);
  const settled = Math.hypot(target[0] - current[0], target[1] - current[1]) < 0.001;
  current = current.map((v, i) => (settled ? target[i] : v + k * (target[i] - v)));
  draw();
  frame = settled ? 0 : requestAnimationFrame(tick);
}
function aim(x = 0, y = 0) {
  target = reduced.matches ? [0, 0] : [clamp(x), clamp(y)];
  if (reduced.matches) {
    cancelAnimationFrame(frame);
    frame = 0;
    current = [0, 0];
    draw();
  } else if (!frame) {
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
}
function follow(e) {
  const box = stage.getBoundingClientRect();
  aim(
    ((e.clientX - box.x) / box.width - 0.5) * 2.35,
    ((e.clientY - box.y) / box.height - 0.5) * 2.35,
  );
}
let hold = null,
  dragged = false;
stage.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0) return;
  hold = [e.clientX, e.clientY];
  dragged = false;
  stage.setPointerCapture(e.pointerId);
  follow(e);
};
stage.onpointermove = (e) => {
  if (!e.isPrimary) return;
  if (hold && Math.hypot(e.clientX - hold[0], e.clientY - hold[1]) > 7) dragged = true;
  if (e.pointerType !== "touch" || hold) follow(e);
};
stage.onpointerup = (e) => {
  if (!e.isPrimary) return;
  hold = null;
  if (e.pointerType === "touch") aim();
};
stage.onpointercancel = () => {
  hold = null;
  dragged = true;
  aim();
};
stage.onpointerleave = () => {
  if (!hold) aim();
};
stage.onblur = () => aim();
window.addEventListener("blur", () => {
  hold = null;
  aim();
});
stage.onkeydown = (e) => {
  const offset = {
    ArrowLeft: [-0.28, 0],
    ArrowRight: [0.28, 0],
    ArrowUp: [0, -0.28],
    ArrowDown: [0, 0.28],
  }[e.key];
  if (offset) {
    e.preventDefault();
    aim(target[0] + offset[0], target[1] + offset[1]);
  }
  if (e.key === "Escape" || e.key === "Home") aim();
};
function flip() {
  const showBack = stage.getAttribute("aria-pressed") !== "true";
  stage.setAttribute("aria-pressed", showBack);
  $("#side").textContent = showBack ? "Reverse" : "Obverse";
  $("#flip span").textContent = showBack ? "Show front" : "Flip card";
}
stage.onclick = (e) => {
  if (!dragged || !e.detail) flip();
};
$("#flip").onclick = flip;
$("#details").onclick = () => $("dialog").showModal();
function preferences() {
  $("#gesture").textContent = reduced.matches
    ? "Motion reduced · Tap to flip"
    : "Move or drag to tilt · Arrow keys to adjust";
  aim();
}
reduced.addEventListener("change", preferences);
draw();
preferences();
