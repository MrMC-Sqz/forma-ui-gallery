const $ = (sel) => document.querySelector(sel);
const clips = [
  [
    "27",
    "按钮样式与状态",
    "先按一下预览中的按钮，再选「按下」让它停住。切到其他款式对照键程、阴影和焦点，试试导出代码。",
  ],
  [
    "28",
    "等待与重试",
    "打开「模拟一次构建失败」，点两次开始部署。失败后重试，在结果里核对项目名和任务编号。",
  ],
  [
    "29",
    "工具栏与选择",
    "切换到印章，拖过三格后撤销一次。用方向键浏览工具栏，比较焦点和当前选中工具。",
  ],
  [
    "30",
    "机械按压与取消",
    "按住红键，滑到键外松手。检查编号没变，再选一朵花印出来。打开贴纸册，点贴纸可以保存。",
  ],
  [
    "31",
    "撤销与确认",
    "把一幅作品移到回收站，试试撤销。再次移入，打开回收站，在永久删除前按 Esc 取消。",
  ],
  [
    "26",
    "滚动驱动与拆解",
    "打开样例，向下滚到镜组分开，再慢慢回滚。打开「时间轴」拖到 46%，对照旋转、拆解、放大和文字曲线。",
  ],
  [
    "22",
    "三维选配",
    "左右拖动机身，换一种颜色。点「镜组」查看拆解，再切到背面，观察视角怎样接续。",
  ],
  ["21", "光影与时间轴", "拖动时间轴，观察光源与山脊的变化。缩窄窗口，看看太阳怎样避开标题。"],
  ["13", "滚动叙事", "向下滚半屏，再回滚一小段。留意画框、标题和照片怎样按原路收回。"],
  ["23", "网格与全屏", "点左上角返回网格，展开另一张照片。换片后再返回，看看它会回到哪个位置。"],
  [
    "16",
    "悬停与放大",
    "指针快速划过几张缩略图，再停在一张上。点画面开启放大镜，顺着花瓣查看笔触。",
  ],
  ["18", "旋转与网点着色", "把雕塑转到喜欢的角度，切换 Dither 和 Smooth，比较五色网点与连续光照。"],
  ["20", "视差与翻面", "移动指针，观察山脊、刻线和反光如何错开。轻点卡面翻转，换一种金属试试。"],
  [
    "14",
    "拖动与精调",
    "向上拖动旋钮，再按住 Shift 拖同一段距离。打开样例播放声音，听两次调整的差别。",
  ],
  [
    "19",
    "开关联动",
    "切换日夜、打开阅读灯。试着在一键作息执行到一半时手动操作，观察哪一步会停下。",
  ],
  ["24", "分栏与专注", "收起侧栏，放大版画再关闭。改写第一行文字，观察列表摘要如何同步。"],
  [
    "15",
    "共享元素转场",
    "点开一条日程，再关闭编辑器。拖动日程换时间，试试遇到冲突和撤销时的反馈。",
  ],
  [
    "25",
    "目标与趋势",
    "拖动圆环切换日期，再试着调整目标。对照进度环和每周柱图，看看哪一部分保持不变。",
  ],
  ["17", "时间与曲线", "将时间停在 32%，比较两组进度。拖动曲线控制点，带走适合当前动作的 CSS。"],
];
const player = $("#film"),
  seek = $("#seek"),
  reduced = matchMedia("(prefers-reduced-motion:reduce)");
let active, raf;
function refresh() {
  const now = player.currentTime;
  $("#elapsed").textContent = now.toFixed(1);
  seek.value = now;
  seek.style.setProperty("--pos", (now / Number(seek.max)) * 100 + "%");
  seek.setAttribute("aria-valuetext", now.toFixed(2) + " 秒");
}
function loop() {
  refresh();
  if (!player.paused) raf = requestAnimationFrame(loop);
}
function transport() {
  const paused = player.paused,
    name = player.ended ? "重新播放" : paused ? "播放预览" : "暂停预览";
  $("#toggle").title = name;
  for (const el of [$("#toggle"), $("#screenButton")]) el.setAttribute("aria-label", name);
  $("#toggle path").setAttribute("d", paused ? "M6 3L21 12 6 21Z" : "M5 4H10V20H5ZM14 4H19V20H14Z");
  cancelAnimationFrame(raf);
  loop();
}
function play() {
  player.play().catch(() => transport());
}
function toggle() {
  if (player.paused) play();
  else player.pause();
}
function choose(id, preview) {
  const [num, technique, tip] = clips.find((c) => c[0] === id) || clips[0];
  const item = library.find((it) => it.id === num);
  if (active === num) {
    if (preview && !reduced.matches) {
      player.currentTime = 0;
      play();
    }
    return;
  }
  active = num;
  for (const el of document.querySelectorAll(".playlist button"))
    el.setAttribute("aria-pressed", el.dataset.id === num);
  $("#case").textContent = item.title;
  $("#name").textContent = item.name;
  $("#number").textContent = num;
  $("#insight").textContent = tip;
  $("#try").href = item.dir + "/index.html";
  $("#notes").href = "index.html#" + num;
  $("#error").hidden = true;
  player.pause();
  player.poster = item.dir + "/preview.webp";
  player.src = item.dir + "/motion.mp4";
  player.setAttribute("aria-label", technique + " · " + item.title + " 操作预览，无声");
  player.load();
  transport();
  if (preview && !reduced.matches) play();
}
$("#study-count").textContent = String(clips.length).padStart(2, "0");
for (const [id, technique] of clips) {
  const item = library.find((it) => it.id === id);
  const b = document.createElement("button");
  b.dataset.id = id;
  const image = document.createElement("img");
  image.src = item.dir + "/preview.webp";
  image.alt = "";
  const words = document.createElement("span"),
    title = document.createElement("b"),
    sub = document.createElement("small"),
    num = document.createElement("i");
  title.textContent = item.title;
  sub.textContent = technique;
  num.textContent = id;
  words.append(title, sub);
  b.append(image, words, num);
  b.onclick = () => {
    choose(id, true);
    const url = new URL(location.href);
    url.hash = id;
    try {
      history.replaceState(null, "", url);
    } catch {
      location.hash = id;
    }
    if ($(".stage").getBoundingClientRect().top < -8)
      $("#player").scrollIntoView({ block: "start" });
  };
  $("#studies").append(b);
}
player.onplay = player.onpause = player.onended = transport;
player.onloadedmetadata = () => {
  seek.max = player.duration;
  $("#duration").textContent = player.duration.toFixed(1) + "s";
  refresh();
};
player.onseeked = refresh;
player.onerror = () => {
  $("#error").hidden = false;
};
$("#toggle").onclick = $("#screenButton").onclick = toggle;
seek.oninput = () => {
  const n = Number(seek.value);
  player.pause();
  player.currentTime = n;
  refresh();
};
$("#speed").onclick = () => {
  const speed =
    player.defaultPlaybackRate === 1 ? 0.5 : player.defaultPlaybackRate === 0.5 ? 0.25 : 1;
  player.defaultPlaybackRate = player.playbackRate = speed;
  $("#speed").textContent = speed + "×";
  $("#speed").setAttribute("aria-label", "调整播放速度，当前 " + speed + " 倍");
};
$("#expand").onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if ($(".stage").requestFullscreen) await $(".stage").requestFullscreen();
    else if (player.webkitEnterFullscreen) player.webkitEnterFullscreen();
    else {
      player.controls = true;
      $("#screenButton").hidden = true;
    }
  } catch {
    player.controls = true;
    $("#screenButton").hidden = true;
  }
};
document.addEventListener("fullscreenchange", () => {
  const text = document.fullscreenElement ? "退出全屏" : "全屏预览";
  $("#expand").title = text;
  $("#expand").setAttribute("aria-label", text);
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) player.pause();
});
reduced.addEventListener("change", () => {
  if (reduced.matches) player.pause();
});
$("#text").innerHTML = motionGuide;
for (const [i, h] of [...document.querySelectorAll("#text h2")].entries()) {
  h.id = "part-" + (i + 1);
  const link = document.createElement("a");
  link.textContent = h.textContent.split("、").at(-1);
  link.href = "#" + h.id;
  $("#toc").append(link);
}
window.addEventListener("hashchange", () => {
  if (clips.some((c) => c[0] === location.hash.slice(1))) choose(location.hash.slice(1), false);
  else player.pause();
});
choose(location.hash.slice(1), false);
