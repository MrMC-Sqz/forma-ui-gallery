const $ = (sel) => document.querySelector(sel);
const viewer = $("#viewer"),
  canvas = $("canvas"),
  sheet = $("dialog"),
  reduced = matchMedia("(prefers-reduced-motion:reduce)");
let studio,
  mode = 0,
  finish = 1,
  space = 128,
  configured = false;
const paints = [
  ["原色银", "#dadbdf"],
  ["冰川蓝", "#9ab9d7"],
  ["深空黑", "#44464c"],
];
// Angles in radians, lens group separation from 0 to 1.
const views = [
  [-0.43, 0.235, 0],
  [-1.069, 0.16, 1],
  [Math.PI, 0.089, 0],
];
const hints = ["左右拖动，360° 查看机身", "镜组沿光轴展开 · 结构示意", "翻到背面，查看取景界面"];
let pose = [...views[0]],
  animation = 0,
  drag,
  manual = false;
const norm = (a) => Math.atan2(Math.sin(a), Math.cos(a));
function draw() {
  if (studio) studio.draw(...pose, finish);
  else $("#fallback").src = "static/view-" + mode + "-" + finish + ".webp";
  if (studio) viewer.setAttribute("aria-valuenow", Math.round((norm(pose[0]) * 180) / Math.PI));
}
function instant(i) {
  cancelAnimationFrame(animation);
  pose = [...views[i]];
  draw();
}
function show(i) {
  mode = i;
  drag = null;
  manual = false;
  $("#switcher").style.setProperty("--mode", i);
  for (const b of document.querySelectorAll("[data-mode]"))
    b.setAttribute("aria-pressed", +b.dataset.mode === i);
  $("#hint").textContent = !studio && i === 0 ? "静态预览 · 可切换视图和颜色" : hints[i];
  if (reduced.matches || !studio || pose.every((v, j) => v === views[i][j])) return instant(i);
  cancelAnimationFrame(animation);
  const from = [...pose],
    start = performance.now(),
    to = [...views[i]];
  to[0] = from[0] + norm(to[0] - from[0]);
  const duration = i === 2 || Math.abs(to[0] - from[0]) > 2 ? 860 : 680;
  function move(t) {
    const x = Math.max(0, Math.min(1, (t - start) / duration)),
      u = 1 - (1 - x) ** 4 * (1 + 4 * x);
    pose = to.map((v, j) => (manual && j === 0 ? pose[0] : from[j] + (v - from[j]) * u));
    draw();
    if (x < 1) animation = requestAnimationFrame(move);
  }
  animation = requestAnimationFrame(move);
}
function sync() {
  for (const b of document.querySelectorAll("[data-paint]"))
    b.setAttribute("aria-pressed", +b.dataset.paint === finish);
  for (const b of document.querySelectorAll("[data-space]"))
    b.setAttribute("aria-pressed", +b.dataset.space === space);
  const name = paints[finish][0],
    summary = name + " · " + space + " GB";
  $("#finish").textContent = configured ? summary : name;
  $("#picked").textContent = "机身颜色 · " + name;
  $("#total").textContent = summary + "　" + (space === 128 ? "¥4,499" : "¥4,999");
  draw();
}
for (const group of document.querySelectorAll(".options")) {
  paints.forEach(([name, tone], i) => {
    const button = document.createElement("button");
    button.className = "swatch";
    button.dataset.paint = i;
    button.style.setProperty("--tone", tone);
    button.setAttribute("aria-label", name);
    button.title = name;
    button.onclick = () => {
      finish = i;
      sync();
    };
    group.append(button);
  });
}
for (const b of document.querySelectorAll("[data-mode]")) b.onclick = () => show(+b.dataset.mode);
for (const b of document.querySelectorAll("[data-space]"))
  b.onclick = () => {
    space = +b.dataset.space;
    sync();
  };
let previous;
function openSheet(isSpec) {
  previous = [finish, space];
  $("#details").textContent = isSpec ? "技术规格" : "选配你的相机";
  $("#specs").hidden = !isSpec;
  $("#config").hidden = isSpec;
  sheet.showModal();
}
$("#spec").onclick = () => openSheet(true);
$("#custom").onclick = () => openSheet(false);
$("#confirm").onclick = () => {
  configured = true;
  previous = null;
  sync();
  sheet.close();
};
$("#close").onclick = () => sheet.close();
sheet.addEventListener("close", () => {
  if (previous) {
    [finish, space] = previous;
    sync();
  }
});
function rotate(a) {
  manual = true;
  pose[0] = norm(a);
  draw();
}
function setup() {
  try {
    if (canvas.getContext("webgl2", { alpha: true, antialias: true, preserveDrawingBuffer: true }))
      studio = buildCamera(canvas);
  } catch (error) {
    console.warn("无法创建实时预览", error);
  }
  if (!studio) return fallback();
  canvas.addEventListener("webglcontextlost", fallback);
  viewer.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    manual = true;
    drag = { id: e.pointerId, x: e.clientX, a: pose[0] };
    viewer.setPointerCapture(e.pointerId);
  };
  viewer.onpointermove = (e) => {
    if (drag && drag.id === e.pointerId)
      rotate(
        drag.a + ((e.clientX - drag.x) * Math.PI * 2) / Math.min(850, viewer.clientWidth * 1.25),
      );
  };
  viewer.onlostpointercapture = viewer.onpointercancel = () => {
    drag = null;
  };
  viewer.onkeydown = (e) => {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    if (e.key === "Home" || e.key === "End") show(e.key === "Home" ? 0 : 2);
    else rotate(pose[0] + (e.key === "ArrowRight" ? 1 : -1) * (e.shiftKey ? 0.035 : 0.175));
  };
  new ResizeObserver(() => {
    if (studio) {
      studio.resize();
      draw();
    }
  }).observe(viewer);
}
function fallback() {
  cancelAnimationFrame(animation);
  studio = null;
  canvas.hidden = true;
  $("#fallback").hidden = false;
  for (const key of [
    "role",
    "aria-valuemin",
    "aria-valuemax",
    "aria-valuenow",
    "aria-label",
    "tabindex",
  ])
    viewer.removeAttribute(key);
  viewer.style.cursor = "default";
  viewer.onpointerdown = viewer.onpointermove = viewer.onkeydown = null;
  show(mode);
}
reduced.onchange = () => {
  if (reduced.matches) instant(mode);
};
setup();
sync();
show(0);
