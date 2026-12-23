const $ = (s) => document.querySelector(s);
const list = (s) => [...document.querySelectorAll(s)];
const presets = [
  [
    "快速响应",
    [0.22, 1, 0.36, 1],
    "先快后慢。适合弹出菜单，操作一触发就有明显变化，尾段逐渐停稳。",
  ],
  ["平滑切换", [0.65, 0, 0.35, 1], "两端都慢。适合始终留在屏幕上的选中条，中段移动最快。"],
  [
    "轻微回弹",
    [0.28, 1.24, 0.54, 1],
    "短暂超过终点再回落。适合小范围确认反馈，注意给越界部分留空间。",
  ],
  [
    "延后加速",
    [0.56, 0, 0.82, 0.38],
    "前段变化较少。适合元素离场，频繁操作的入场反馈可能显得迟缓。",
  ],
];
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const round = (value) => Math.round(value * 100) / 100;
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
let curve,
  duration,
  t,
  scene,
  rate,
  frame = 0,
  active = false,
  timer;
const coords = (a, b, u) => 3 * (1 - u) * (1 - u) * u * a + 3 * (1 - u) * u * u * b + u * u * u;
// The CSS time fraction is x, not the parameter along the Bézier path.
function progress(x) {
  if (x === 0 || x === 1) return x;
  let lo = 0,
    hi = 1;
  for (let i = 0; i < 23; i++) {
    const mid = (lo + hi) / 2;
    if (coords(curve[0], curve[2], mid) < x) lo = mid;
    else hi = mid;
  }
  return coords(curve[1], curve[3], (lo + hi) / 2);
}
function curvePath([a, b, c, d]) {
  return (
    "M0 125 C" + 100 * a + " " + (125 - 100 * b) + " " + 100 * c + " " + (125 - 100 * d) + " 100 25"
  );
}
function select(group, n) {
  list(group + " button").forEach((b, i) => b.setAttribute("aria-pressed", i === n));
}
function rosette(i) {
  const colors = i ? ["#311fa4", "#8362f8", "#d3caff"] : ["#453f62", "#8883a7", "#ffffff"];
  const petals = Array.from(
    { length: 32 },
    (_, j) =>
      '<ellipse cx="12" cy="0" rx="35" ry="13" fill="url(#paint' +
      i +
      ')" stroke="' +
      colors[2] +
      '" transform="rotate(' +
      j * 11.25 +
      ')"/>',
  ).join("");
  return (
    '<svg viewBox="-52 -52 104 104" aria-hidden="true"><defs><linearGradient id="paint' +
    i +
    '" x1="0" x2="0.9" y2="1"><stop stop-color="' +
    colors[2] +
    '"/><stop offset=".48" stop-color="' +
    colors[1] +
    '"/><stop offset="1" stop-color="' +
    colors[0] +
    '"/></linearGradient></defs>' +
    petals +
    "</svg>"
  );
}
function showScene(n) {
  pause();
  scene = n;
  select("#scenes", n);
  list(".track").forEach((track, i) => {
    track.innerHTML = [
      '<div class="rail"><i class="ghost" style="--place:100%"></i><div class="token">' +
        rosette(i) +
        "</div></div>",
      '<div class="panel"><div><span>＋</span>新建项目</div><div><span>↗</span>从文件导入</div></div>',
      '<div class="segment"><i></i><span>概览</span><span>详情</span></div>',
    ][n];
  });
  if (t === 0 || t === 1) t = 0.32;
  paint();
}
function position(el, x, y) {
  el.style.left = x * 100 + "%";
  el.style.top = ((1.25 - y) / 1.5) * 100 + "%";
}
const fn = () => "cubic-bezier(" + curve.map((n) => n.toFixed(2)).join(", ") + ")";
function drawCurve() {
  const [a, b, c, d] = curve;
  const index = presets.findIndex((p) => p[1].every((v, k) => v === curve[k]));
  select("#presets", index);
  $("#selected").textContent = presets[index]?.[0] ?? "自定义";
  $(".advice").textContent =
    presets[index]?.[2] ??
    "横轴是时间，纵轴是完成度。拖动白点或聚焦后按方向键微调。按住 Shift 每次调整 0.1。";
  $("code").textContent = fn();
  $("#curve").setAttribute("d", curvePath(curve));
  $("#guides").setAttribute(
    "d",
    "M0 125 L" + 100 * a + " " + (125 - 100 * b) + " M100 25 L" + 100 * c + " " + (125 - 100 * d),
  );
  list(".handle").forEach((el, i) => {
    position(el, curve[2 * i], curve[2 * i + 1]);
    el.setAttribute(
      "aria-label",
      "控制点 " + (i + 1) + "，坐标 " + curve[2 * i] + "，" + curve[2 * i + 1] + "。方向键调整",
    );
  });
  paint();
}
function paint() {
  const value = progress(t);
  position($("#dot"), t, value);
  $("#marker").setAttribute("d", "M" + 100 * t + " 125V" + (125 - 100 * value) + "H0");
  $("#seek").value = Math.round(t * 1000);
  $("#elapsed").textContent = Math.round(t * duration) + " / " + duration + " ms";
  $("#ms").textContent = duration + " ms";
  $("#rate").textContent = rate + "×";
  $("#seek").setAttribute("aria-valuetext", "时间进度 " + Math.round(100 * t) + "%");
  list(".lane").forEach((lane, i) => {
    const p = i ? value : t;
    lane.querySelector("output").textContent = (100 * p).toFixed(1) + "%";
    lane.style.setProperty("--place", 100 * p + "%");
    lane.style.setProperty("--angle", p * 235 + "deg");
    lane.style.setProperty("--offset", (1 - p) * 18 + "px");
    lane.style.setProperty("--scale", 0.91 + 0.09 * p);
    lane.style.setProperty("--alpha", clamp(p));
  });
}
function pause() {
  active = false;
  cancelAnimationFrame(frame);
  $("#play").setAttribute("aria-label", "播放");
  $("#play").innerHTML = '<svg viewBox="0 0 24 24"><path d="M7 3 21 12 7 21Z"/></svg>';
}
function play() {
  if (active) {
    pause();
    return;
  }
  if (t >= 1) t = 0;
  if (reduce.matches) {
    t = 1;
    paint();
    notify("已减少动态效果，可拖动时间轴逐帧查看");
    return;
  }
  let prev = performance.now();
  active = true;
  $("#play").setAttribute("aria-label", "暂停");
  $("#play").innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zm8 0h4v16h-4z"/></svg>';
  function tick(now) {
    if (!active) return;
    t = clamp(t + (Math.max(0, now - prev) * rate) / duration);
    prev = now;
    paint();
    if (t >= 1) pause();
    else frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
}
function reset() {
  pause();
  curve = presets[0][1].slice();
  rate = 1;
  t = 0.32;
  duration = 480;
  $("#length").value = duration;
  showScene(0);
  drawCurve();
}
function notify(message) {
  clearTimeout(timer);
  $("#notice").textContent = message;
  timer = setTimeout(() => ($("#notice").textContent = ""), 2300);
}
presets.forEach(([name, values]) => {
  const btn = document.createElement("button");
  btn.innerHTML =
    '<svg viewBox="-10 -2 120 142"><path d="' +
    curvePath(values) +
    '" stroke-width="9"/></svg>' +
    name;
  btn.onclick = () => {
    pause();
    curve = values.slice();
    if (t === 0 || t === 1) t = 0.32;
    drawCurve();
  };
  $("#presets").append(btn);
});
list("#scenes button").forEach((b, i) => (b.onclick = () => showScene(i)));
list(".handle").forEach((b, i) => {
  function change(x, y) {
    pause();
    curve[i * 2] = round(clamp(x));
    curve[i * 2 + 1] = round(clamp(y, -0.25, 1.25));
    drawCurve();
  }
  b.onpointerdown = (e) => {
    if (e.button === 0) {
      pause();
      b.setPointerCapture(e.pointerId);
    }
  };
  b.onpointermove = (e) => {
    if (!b.hasPointerCapture(e.pointerId)) return;
    const r = $("#graph").getBoundingClientRect();
    change((e.clientX - r.left) / r.width, 1.25 - (1.5 * (e.clientY - r.top)) / r.height);
  };
  b.onkeydown = (e) => {
    const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[
      e.key
    ];
    if (!d) return;
    e.preventDefault();
    const step = e.shiftKey ? 0.1 : 0.01;
    change(curve[2 * i] + d[0] * step, curve[2 * i + 1] + d[1] * step);
  };
});
$("#reset").onclick = reset;
$("#seek").oninput = (e) => {
  pause();
  t = e.target.valueAsNumber / 1000;
  paint();
};
$("#length").oninput = (e) => {
  pause();
  duration = e.target.valueAsNumber;
  paint();
};
$("#rate").onclick = () => {
  rate = rate === 1 ? 0.5 : rate === 0.5 ? 0.25 : 1;
  paint();
};
$("#play").onclick = play;
$("#restart").onclick = () => {
  pause();
  t = 0;
  paint();
  play();
};
document.onvisibilitychange = () => {
  if (document.hidden) pause();
};
reduce.onchange = () => pause();
$("#copy").onclick = async () => {
  const [start, finish] = [
    ["translateX(0) rotate(0deg)", "translateX(var(--distance, 160px)) rotate(235deg)"],
    ["translateY(18px) scale(.91)", "translateY(0) scale(1)"],
    ["translateX(0)", "translateX(100%)"],
  ][scene];
  const timing = duration + "ms " + fn();
  const css =
    ".motion {\n  transform: " +
    start +
    ";" +
    (scene === 1 ? "\n  transform-origin: bottom;\n  opacity: 0;" : "") +
    "\n  transition: transform " +
    timing +
    (scene === 1 ? ", opacity " + timing : "") +
    ";\n}\n.motion.is-active {\n  transform: " +
    finish +
    ";" +
    (scene === 1 ? "\n  opacity: 1;" : "") +
    "\n}\n@media (prefers-reduced-motion: reduce) {\n  .motion { transition: none; }\n}";
  try {
    await navigator.clipboard.writeText(css);
    notify("已复制 CSS，切换 is-active 即可使用");
  } catch {
    $("textarea").value = css;
    $("dialog").showModal();
    $("textarea").select();
  }
};
reset();
