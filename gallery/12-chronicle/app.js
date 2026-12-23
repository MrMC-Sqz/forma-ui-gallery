const $ = (s) => document.querySelector(s);
const stories = [
  [
    "美术",
    $(".lead h2").textContent,
    "",
    "把手掌举起来，盖住画里的浪尖。富士山一下就远了。再放开手，浪和船一拥而上，雪顶却好像从纸背向你靠近了一点。",
    "画里的蓝色重复了许多回。山脚的蓝接上了浪的阴影，山巅的白又和近处翻卷的泡沫呼应。把它们连起来看，眼睛就有了一条可以来回走的路。",
    "葛饰北斋《神奈川冲浪里》，约 1830 至 1832 年。大都会艺术博物馆藏，编号 JP1847。",
  ],
  [
    "城市",
    "一座城的背面，沿河展开",
    "走过三座不通车的小桥，听修船师傅说起老码头的清晨。",
    "河街的门牌都挂在马路那一侧，最热闹的早市却在后门外。天色刚亮，师傅们就把船桨搁上岸，一字排开。",
    "过第三座桥，木屑有了新鲜的气味。船匠从小木凳上抬起头来，问我今天的水涨到哪一级石阶了。",
  ],
  [
    "器物",
    "给一盏旧灯换张纸",
    "一张带着细小纤维的薄纸，怎样改变饭桌上每个人的面容。",
    "我们把纸铺在餐桌上，对着旧灯罩一圈一圈描线。最后那道缝对不齐，只好略微叠起来，留下一条窄窄的影子。",
    "等灯亮起来，纸里的草梗都浮到表面。影子刚好落在外婆的茶杯后面，她伸手去拨了一下。",
  ],
  [
    "阅读",
    "书页之间的海风",
    "三本航海日记里，关于等待、迷路和归途的铅笔小字。",
    "航行到第十二天，船长第一次在日记里画了一扇窗。窗外没有陆地，只有一双被晾在绳子上的袜子。",
    "我喜欢那些被写在页边的小事。它们让地图上的那条细线有了湿度、气味，还有人。",
  ],
];
const modal = $("dialog"),
  reader = $("#reader"),
  saved = new Set();
let current = 0;
function trigger(text, id) {
  const btn = document.createElement("button");
  btn.textContent = text;
  btn.onclick = () => openStory(id);
  return btn;
}
stories.forEach(([section, title, excerpt], id) => {
  $("#contents").append(trigger(section, id));
  if (!id) return;
  const button = trigger("", id);
  button.className = "story";
  button.innerHTML =
    "<small><i>0" +
    (id + 1) +
    "</i>" +
    section +
    "</small><h3>" +
    title +
    "</h3><p>" +
    excerpt +
    "</p>";
  $("#list").append(button);
});
$(".lead button").onclick = () => openStory(0);
function sync() {
  $("#saved span").textContent = saved.size;
  $("#clip").textContent = saved.has(current) ? "移出剪报夹" : "加入剪报夹";
}
function show(section, title) {
  $("dialog small").textContent = section;
  $("#title").textContent = title;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  $("dialog form button").focus({ preventScroll: true });
}
function openStory(id) {
  current = id;
  const [section, title, , ...paragraphs] = stories[id];
  $("#tools").style.display = "flex";
  reader.innerHTML =
    (id === 0 ? '<img src="wave.webp" alt="神奈川冲浪里">' : "") +
    paragraphs.map((t) => "<p>" + t + "</p>").join("");
  sync();
  show(section + "　/　0" + (id + 1), title);
}
$("#clip").onclick = () => {
  if (saved.has(current)) saved.delete(current);
  else saved.add(current);
  sync();
};
$("#resize").onclick = (e) => {
  const large = reader.classList.toggle("large");
  e.target.setAttribute("aria-pressed", large);
  e.target.textContent = large ? "标准文字" : "放大文字";
};
$("#saved").onclick = () => {
  $("#tools").style.display = "none";
  reader.replaceChildren(...Array.from(saved, (id) => trigger(stories[id][1], id)));
  if (!saved.size) reader.innerHTML = "<p>打开任意文章，点「加入剪报夹」即可在这里重读。</p>";
  show("本次浏览", "剪报夹");
};
