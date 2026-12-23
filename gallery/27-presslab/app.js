const $ = (id) => document.querySelector(id);
const icons = {
  reset: "M4 5v6h6M4 11a8 8 0 1 1 1 5",
  code: "m7 6-6 6 6 6M17 6l6 6-6 6M14 3 10 21",
  left: "m15 6-6 6 6 6",
  right: "m9 6 6 6-6 6",
  iconLeft: "M1 9h6v6H1zM10 10h13M10 14h13",
  iconRight: "M17 9h6v6h-6zM1 10h13M1 14h13",
  none: "M4 10h16M4 14h16",
  note: "M9 18h6m-5 3h4M9 15c0-2-4-2.7-4-7a7 7 0 0 1 14 0c0 4.3-4 5-4 7",
  close: "m6 6 12 12M18 6 6 18",
  copy: "M8 8h13v13H8zM16 5V3H3v13h2",
  download: "M12 2v13M6 9l6 6 6-6M3 15v5h18v-5",
  arrow: "M3 12h17m-7-7 7 7-7 7",
  sparkle: "M11 4C10 11 9 12 2 13c7 1 8 2 9 9 1-7 2-8 9-9-7-1-8-2-9-9ZM19 2v6M16 5h6",
  play: "M7 4v16l13-8z",
  plus: "M4 12h16M12 4v16",
  bolt: "M14 2 4 14h7l-1 8 10-12h-7z",
  trash: "M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7",
  northeast: "M5 19 19 5M6 5h13v13",
  tick: "m4 12 5 5 11-11",
  loading: "M21 12a9 9 0 1 1-9-9",
  live: "M5 3l15 9-7 1-3 7z",
};
function icon(key) {
  return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="${key === "play" ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[key]}"/></svg>`;
}
document
  .querySelectorAll("i[data-icon]")
  .forEach((node) => (node.innerHTML = icon(node.dataset.icon)));

const skins = [
  {
    id: "key",
    title: "立体键帽",
    name: "Keycap",
    label: "导出文件",
    glyph: "download",
    side: "left",
    h: 54,
    r: 15,
    bg: "linear-gradient(140deg,#f0f1f2,#d1d3d6)",
    tip: "键面下沉 4px，底座保持原位。按住后移出再松手，试试能否取消。",
    face: `color:#341400;border:1px solid #cf3a06;background:linear-gradient(165deg,#ff9240,#ff671f 65%,#f55815);box-shadow:inset 0 2px 1px #ffcb82,inset 0 -2px 2px #d34508,inset 3px 0 4px #ffa554,0 1px 1px #a6350d,0 3px 0 #b6390c,0 5px 0 #8d2a06,0 6px 2px #652004a8,0 9px 9px #5623105c,0 16px 24px -7px #ff591452;text-shadow:0 1px #ffc57f80;`,
    hover: "transform:translateY(-1px);filter:brightness(1.04);",
    down: "transform:translateY(4px);box-shadow:inset 0 2px 2px #ffb879,inset 0 -2px 3px #cd4915,0 1px 0 #82290c,0 3px 4px #5623105c;",
  },
  {
    id: "solid",
    title: "实色胶囊",
    name: "Solid",
    label: "开始使用",
    glyph: "arrow",
    side: "right",
    h: 50,
    r: 25,
    bg: "#e8e5dd",
    tip: "让最重要的动作占据最深的色块。悬停时只移动箭头，文字和点击范围保持原位。",
    face: "color:white;background:#19191a;box-shadow:0 2px 4px #1112;",
    hover: "background:#36363a;",
    glyphHover: "translate:4px 0;",
  },
  {
    id: "glow",
    title: "光晕渐变",
    name: "Glow",
    label: "智能生成",
    glyph: "sparkle",
    side: "left",
    h: 48,
    r: 12,
    ink: "#ece7ff",
    bg: "radial-gradient(ellipse at 60% 145%,#7552cb,#241949 62%,#16122b)",
    tip: "用亮边勾出轮廓，压暗文字背后的渐变。等待时保留文字，光效只负责修饰。",
    face: `color:white;border:1px solid #bfa2ff;background:linear-gradient(120deg,#4c2ab4,#7636c7);box-shadow:0 0 0 3px #c69fff26,inset 0 2px 4px #dfceff66,0 2px 23px #9456f8a6;`,
    hover:
      "box-shadow:0 0 0 4px #c69fff40,inset 0 2px 4px #dfceff88,0 0 35px #a064ff;transform:translateY(-2px);",
    glyphHover: "rotate:20deg;",
  },
  {
    id: "glass",
    title: "磨砂玻璃",
    name: "Glass",
    label: "播放预览",
    glyph: "play",
    side: "left",
    h: 50,
    r: 25,
    ink: "#fff",
    bg: "radial-gradient(ellipse 88% 118% at 110% 102%,#071244 10%,#2556bf 47%,#6fa6ec 56%,transparent 57%),radial-gradient(ellipse 100% 150% at -7% 2%,#122e78 10%,#1957cc 49%,#72bfea 59%,#295aba 60%,#0b2769 85%)",
    tip: "把半透明表面放在有明暗变化的图上。导出为独立网页后，可换成自己的封面再检查对比度。",
    face: "color:#fff;background:#0b204eb8;border:1px solid #ffffffa3;backdrop-filter:blur(13px);-webkit-backdrop-filter:blur(13px);box-shadow:0 5px 17px #02164145,inset 0 1px 1px #ffffff80;text-shadow:0 1px 2px #0a2241;",
    hover: "background:#102c65e0;transform:translateY(-2px);",
  },
  {
    id: "pop",
    title: "硬边撞色",
    name: "Pop",
    label: "立即挑战",
    glyph: "bolt",
    side: "left",
    h: 48,
    r: 11,
    bg: "#f4bfd7",
    tip: "硬阴影向右下延伸，按下时让色块沿同一方向抵达底座。适合活动和趣味任务。",
    face: "color:#1d1409;background:#ffe74e;border:2.5px solid #201b13;box-shadow:4px 4px #201b13;font-weight:800;",
    hover: "transform:translate(-1px,-1px);box-shadow:5px 5px #201b13;",
    down: "transform:translate(4px,4px);box-shadow:0 0 #201b13;",
  },
  {
    id: "tonal",
    title: "浅色填充",
    name: "Tonal",
    label: "新建分组",
    glyph: "plus",
    side: "left",
    h: 46,
    r: 11,
    bg: "#e3eee6",
    tip: "给重复出现的次级动作较轻的底色。加号和动词共同解释新建的对象。",
    face: "color:#064c33;background:#a8e5c5;border:1px solid #136d4526;",
    hover: "background:#8cdeb2;",
    glyphHover: "rotate:90deg;",
  },
  {
    id: "line",
    title: "编辑风格",
    name: "Editorial",
    label: "阅读样章",
    glyph: "northeast",
    side: "right",
    h: 46,
    r: 0,
    bg: "#f2e6d3",
    tip: "细线留出完整的点击高度。真正跳到另一页时，记得用带 href 的链接承载导航。",
    face: "color:#382413;background:linear-gradient(currentColor,currentColor) left bottom 5px/100% 1px no-repeat;font-family:Songti SC,serif;letter-spacing:.07em;padding:0 4px;",
    hover: "color:#92360c;",
    glyphHover: "translate:3px -3px;",
  },
  {
    id: "danger",
    title: "警示描边",
    name: "Danger",
    label: "移到废纸篓",
    glyph: "trash",
    side: "left",
    h: 46,
    r: 10,
    bg: "#faeae6",
    tip: "动词写明后果。可恢复的操作提供撤销，永久删除前先核对对象。这里仅模拟外观。",
    face: "color:#ae2025;border:1.5px solid #c34145;background:#fff8f6;padding:0 18px;",
    hover: "background:#b32025;color:white;",
  },
];
const modes = {
  live: "实操",
  hover: "悬停",
  down: "按下",
  focus: "焦点",
  wait: "等待",
  done: "成功",
  off: "禁用",
};
const settings = skins.map((s) => ({ ...s }));
const two = (n) => String(n + 1).padStart(2, "0");
// 同一套规则负责左侧标本、试按区和导出的组件。预览锁定状态只在实验室生成。
function styles(s, lab = false) {
  const base = `.presslab.pl-${s.id}`;
  const ready =
    base + ':not(:disabled,[aria-disabled="true"])' + (lab ? ":not([data-preview])" : "");
  const hover = (selector) => `${selector} .pl-face { ${s.hover} }
${s.glyphHover ? `${selector} .pl-front svg { ${s.glyphHover} }` : ""}`;
  const down = s.down || "transform:scale(.955);filter:brightness(.91);";
  const ring = `outline: 3px solid ${s.ink ? "white" : "#195adc"};outline-offset:5px;`;
  return `${base} {
  display:inline-grid; appearance:none; cursor:pointer; touch-action:manipulation;
  vertical-align:middle; padding:0; margin:0; border:0; background:none;
  font:650 16px/1.3 -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;
  border-radius:${s.r}px; -webkit-tap-highlight-color:transparent;
}
${base} .pl-face {
  display:grid; place-items:center; box-sizing:border-box; pointer-events:none;
  border-radius:inherit; min-height:${s.h}px; padding:0 25px;
  transition:transform 160ms ease-out,filter 140ms,background-color 140ms,box-shadow 170ms,color 140ms;
  ${s.face.replace(/;(?!$)/g, ";\n  ")}
}
${base} .pl-face > span {
  display:flex; align-items:center; justify-content:center; gap:9px;
  grid-area:1/1; white-space:nowrap; flex-direction:${s.side === "right" ? "row-reverse" : "row"};
}
${base} .pl-face svg {width:1.22em;height:1.22em;transition:translate 160ms,rotate 210ms;}
@media (hover:hover) {
  ${hover(ready + ":hover")}
}
${ready}:active .pl-face { ${down} transition-duration:48ms; }
${base}:focus-visible { ${ring} }
${base}:disabled { cursor:not-allowed; filter:grayscale(.85); opacity:.54; }
${base}[aria-disabled="true"] { cursor:default; }
${base}[aria-busy="true"] { cursor:progress; }
${base} .pl-wait, ${base} .pl-done,
${base}:is([aria-busy="true"],[data-done]) .pl-front { visibility:hidden; }
${base}[aria-busy="true"] .pl-wait, ${base}[data-done] .pl-done { visibility:visible; }
${base}[aria-busy="true"] .pl-wait svg { animation:pl-spin .8s linear infinite; }
@keyframes pl-spin { to { transform:rotate(1turn); } }
${
  lab
    ? `${hover(base + '[data-preview="hover"]')}
${base}[data-preview="down"] .pl-face { ${down} }
${base}[data-preview="focus"] { ${ring} }`
    : ""
}
@media (prefers-reduced-motion:reduce) {
  ${base} .pl-face, ${base} .pl-face svg { transition:none; }
  ${base}[aria-busy="true"] .pl-wait svg { animation:none; }
}
@media (forced-colors:active) {
  ${base} .pl-face { border:2px solid ButtonText; }
  ${base}:focus-visible { outline:3px solid Highlight; }
}`;
}

function markup(s, tile = false) {
  const tag = tile ? "span" : "button";
  const label = document.createElement("span");
  label.textContent = s.label.trim() || skins.find((x) => x.id === s.id).label;
  return `<${tag} ${tile ? 'aria-hidden="true"' : 'type="button"'} class="presslab pl-${s.id}">
  <span class="pl-face">
    <span class="pl-front">${s.side === "none" ? "" : icon(s.glyph)}${label.innerHTML}</span>
    <span class="pl-wait">${icon("loading")}处理中</span>
    <span class="pl-done">${icon("tick")}已完成</span>
  </span>
</${tag}>`;
}
// 这两个函数也会随下载的独立页面一起运行。
function setPhase(button, phase, status) {
  button.disabled = phase === "off";
  button.toggleAttribute("data-done", phase === "done");
  button.setAttribute("aria-busy", String(phase === "wait"));
  if (["wait", "done"].includes(phase)) button.setAttribute("aria-disabled", "true");
  else button.removeAttribute("aria-disabled");
  status.textContent = { wait: "模拟处理中", done: "模拟完成", off: "已禁用" }[phase] || "";
}
function connect(button, status) {
  let timer;
  button.addEventListener("click", () => {
    if (button.disabled || button.getAttribute("aria-disabled") === "true") return;
    setPhase(button, "wait", status);
    timer = setTimeout(() => {
      setPhase(button, "done", status);
      timer = setTimeout(() => setPhase(button, "live", status), 1400);
    }, 920);
  });
  return () => clearTimeout(timer);
}
let current = 0,
  mode = "live",
  zoom = 1.5,
  button,
  cancel = () => {};
function press(group, index) {
  [...$(group).children].forEach((child, i) =>
    child.setAttribute("aria-pressed", String(index === i)),
  );
}
function theme(node, s) {
  node.style.setProperty("--bg", s.bg);
  node.style.setProperty("--ink", s.ink || "#4f4e50");
}
function fit() {
  const stage = $("#stage"),
    w = button.offsetWidth,
    h = button.offsetHeight;
  const scale = Math.min(zoom, (stage.clientWidth - 52) / w, (stage.clientHeight - 78) / h);
  $("#mounted").style.setProperty("--zoom", scale);
  $("#dimensions").textContent = `${w} × ${h} px` + (scale < zoom ? ` · ${scale.toFixed(2)}×` : "");
}
function pin(key) {
  cancel();
  mode = key;
  press("#modes", Object.keys(modes).indexOf(key));
  if (mode === "live") button.removeAttribute("data-preview");
  else button.dataset.preview = mode;
  setPhase(button, mode, $("#result"));
  if (mode === "live") $("#result").textContent = "点击试按 · 模拟操作";
  else $("#result").textContent = "状态预览 · " + modes[mode];
}
const rules = document.createElement("style");
const tiles = document.createElement("style");
tiles.textContent = skins
  .map((s) => styles(s).replaceAll(".presslab", "#styles .presslab"))
  .join("\n");
document.head.append(tiles);
document.head.append(rules);
function render() {
  const s = settings[current];
  rules.textContent = styles(s, true);
  $("#mounted").innerHTML = markup(s);
  button = $("#mounted button");
  button.addEventListener("click", () => {
    if (button.getAttribute("aria-disabled") !== "true" && mode !== "live") pin("live");
  });
  pin(mode);
  cancel = connect(button, $("#result"));
  press("#position", ["left", "none", "right"].indexOf(s.side));
  for (const key of ["height", "radius"]) {
    const node = $("#" + key);
    node.value = key === "height" ? s.h : s.r;
    node.style.setProperty("--pct", (100 * (node.value - node.min)) / (node.max - node.min) + "%");
    $(`output[for=${key}]`).value = node.value + " px";
  }
  fit();
}
function select(index) {
  current = (index + skins.length) % skins.length;
  const s = settings[current];
  press("#styles", current);
  const tile = $("#styles").children[current];
  if ($("#styles").scrollWidth > $("#styles").clientWidth)
    $("#styles").scrollLeft = tile.offsetLeft - $("#styles").offsetLeft - 4;
  $("#tag").textContent = two(current) + " / " + s.name.toUpperCase();
  $("#label").value = s.label;
  $("#name").textContent = s.title;
  $("#tip").textContent = s.tip;
  theme($("#stage"), s);
  render();
}

skins.forEach((s, index) => {
  const tile = document.createElement("button");
  tile.className = "sample";
  tile.title = s.title;
  tile.setAttribute("aria-label", s.title + " · " + s.label);
  tile.innerHTML = `<small>${two(index)}</small>${markup(s, true)}<i>${icon("tick")}</i>`;
  theme(tile, s);
  tile.onclick = () => select(index);
  $("#styles").append(tile);
});
$("#prev").onclick = () => select(current - 1);
$("#next").onclick = () => select(current + 1);
$("#styles").onkeydown = (e) => {
  if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
  e.preventDefault();
  const i = [...$("#styles").children].indexOf(e.target);
  select(i + (e.key === "ArrowLeft" ? -1 : 1));
  $("#styles").children[current].focus({ preventScroll: true });
};
Object.entries(modes).forEach(([key, text]) => {
  const choice = document.createElement("button");
  choice.innerHTML = (key === "live" ? icon("live") : "") + text;
  choice.dataset.mode = key;
  choice.onclick = () => pin(key);
  $("#modes").append(choice);
});
function chooseZoom(index) {
  zoom = [1, 1.5, 2][index];
  press("#zoom", index);
  fit();
}
[...$("#zoom").children].forEach((node, i) => (node.onclick = () => chooseZoom(i)));
[...$("#position").children].forEach(
  (node) =>
    (node.onclick = () => {
      settings[current].side = node.dataset.side;
      render();
    }),
);
for (const [id, key] of [
  ["height", "h"],
  ["radius", "r"],
  ["label", "label"],
]) {
  $("#" + id).oninput = (e) => {
    settings[current][key] = id === "label" ? e.target.value : e.target.valueAsNumber;
    render();
  };
}
$("#label").onchange = () => {
  if (!$("#label").value.trim()) $("#label").value = settings[current].label = skins[current].label;
};
$("#reset").onclick = () => {
  Object.assign(settings[current], skins[current]);
  mode = "live";
  select(current);
  chooseZoom(1);
};
select(0);
chooseZoom(1);
new ResizeObserver(fit).observe($("#stage"));

function showCode(index) {
  press("#formats", index);
  const s = settings[current],
    css = styles(s),
    html = markup(s);
  $("textarea").value = [`<style>\n${css}\n</style>\n${html}`, css, html][index];
  $("textarea").scrollTop = 0;
  $("#feedback").textContent = "包含悬停、按下和键盘焦点样式。";
}
$("#get").onclick = () => {
  showCode(0);
  $("#code").showModal();
};
$("#close").onclick = () => $("#code").close();
[...$("#formats").children].forEach((node, i) => (node.onclick = () => showCode(i)));
$("#copy").onclick = async () => {
  const field = $("textarea");
  try {
    await navigator.clipboard.writeText(field.value);
    $("#feedback").textContent = "已复制";
  } catch {
    field.focus();
    field.select();
    $("#feedback").textContent = "已选中，请按 ⌘C 或 Ctrl+C 复制。";
  }
};
$("#download").onclick = () => {
  const s = settings[current];
  const doc = `<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Presslab · ${s.title}</title>
<style>
body {margin:0;min-height:100svh;display:grid;place-content:center;justify-items:center;gap:32px;background:${s.bg};color:${s.ink || "#424242"};font:14px system-ui;}
[role=status] {min-height:1.6em}
${styles(s)}
</style>
${markup(s)}
<span role="status">点击体验模拟反馈</span>
<script>
${setPhase.toString()}
${connect.toString()}
connect(document.querySelector("button"),document.querySelector("[role=status]"));
</script>
</html>`;
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([doc], { type: "text/html" }));
  link.download = `presslab-${s.id}.html`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
};
