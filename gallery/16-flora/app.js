const $ = (s) => document.querySelector(s);
const items = [
  {
    id: 436634,
    title: ["A Vase of", "Flowers"],
    artist: "Margareta Haverman",
    date: "1716",
    pos: "41%",
    label: "瓶中花",
    medium: "木板油画  ·  79.4 × 60.3 cm",
    text: "从最上面的白色郁金香开始，顺着一列浅色花朵往下看。视线绕过橙红的花簇，最后落在右下角那串仿佛透着光的葡萄上。",
  },
  {
    id: 436961,
    title: ["Peonies", ""],
    artist: "Édouard Manet",
    date: "1864–65",
    pos: "20%",
    label: "牡丹",
    medium: "布面油画  ·  59.4 × 35.2 cm",
    text: "花瓶下方还有一朵散落的牡丹。先看花瓶最亮的一笔，再回到花瓣上。相近的白色经过不同方向的短笔触，分别成了釉面和褶皱。",
  },
  {
    id: 437995,
    title: ["Roses in a", "Bowl"],
    artist: "Henri Fantin-Latour",
    date: "1883",
    pos: "50%",
    label: "碗中玫瑰",
    medium: "布面油画  ·  29.8 × 41.6 cm",
    text: "试着从右边那枝暗红色玫瑰找起。在赭色的背景上，它的边缘几乎隐去。再把目光移到前排浅色玫瑰，花瓣之间的缝隙一下子清晰起来。",
  },
  {
    id: 436528,
    title: ["Irises", ""],
    artist: "Vincent van Gogh",
    date: "1890",
    pos: "50%",
    label: "鸢尾花",
    medium: "布面油画  ·  73.7 × 92.1 cm",
    text: "细长的叶片把视线引向画布的两个角。对比花瓶上的轮廓和右下角散落的鸢尾，线条一处稳住画面，一处把节奏带到桌面。",
  },
];
const painting = $("#painting"),
  images = $("#images"),
  modal = $("dialog");
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
let selected = -1,
  inspecting = false,
  hoverTimer,
  x = 50,
  y = 50;
const src = (item) => item.id + ".webp";
$("#flower").innerHTML = Array.from(
  { length: 14 },
  (_, i) => '<ellipse cy="-11" rx="4.3" ry="11" transform="rotate(' + (i * 360) / 14 + ')"/>',
).join("");
const buttons = items.map((item, i) => {
  const btn = document.createElement("button");
  btn.setAttribute("aria-label", item.label);
  btn.innerHTML = '<img src="' + src(item) + '" alt="">';
  btn.onpointerenter = (e) => {
    if (e.pointerType === "mouse" && !reduce.matches) hoverTimer = setTimeout(() => select(i), 120);
  };
  btn.onpointerleave = () => clearTimeout(hoverTimer);
  btn.onclick = () => select(i);
  $("nav").append(btn);
  return btn;
});

function select(index) {
  clearTimeout(hoverTimer);
  index = (index + items.length) % items.length;
  if (index === selected) return;
  setInspection(false);
  const animate = selected >= 0 && !reduce.matches;
  const forward = (index - selected + items.length) % items.length !== items.length - 1;
  selected = index;
  const item = items[index];
  const num = String(index + 1).padStart(2, "0");
  const art = document.createElement("span");
  art.className = "art";
  art.style.setProperty("--pos", item.pos);
  art.innerHTML = '<img alt="' + item.label + '局部" src="' + src(item) + '">';
  images.append(art);
  $(".lens").style.setProperty("--pos", item.pos);
  $(".lens img").src = src(item);
  $(".figure").textContent = "PLATE  " + ["I", "II", "III", "IV"][index] + "　 /　" + item.date;
  $("h1").innerHTML = item.title[1]
    ? "<span>" + item.title[0] + "</span><em>" + item.title[1] + "</em>"
    : "<em>" + item.title[0] + "</em>";
  $(".artist").textContent = item.artist;
  $(".number").innerHTML = num + "<i>/</i>04";
  $(".plate-id").textContent = "THE MET　/　" + item.id;
  buttons.forEach((btn, i) => btn.setAttribute("aria-current", i === index));
  function settle() {
    if (art !== images.lastElementChild) return;
    images.replaceChildren(art);
  }
  if (!animate) {
    settle();
    return;
  }
  // The last requested plate owns cleanup. Keep the outgoing pixels until covered.
  const origin = forward ? "22% 72%" : "78% 28%";
  const reveal = art.animate(
    [{ clipPath: "circle(0% at " + origin + ")" }, { clipPath: "circle(125% at " + origin + ")" }],
    { duration: 690, easing: "cubic-bezier(.53,.04,.15,1)" },
  );
  reveal.onfinish = settle;
  const label = $(".label");
  label.getAnimations().forEach((a) => a.cancel());
  label.animate(
    [
      { opacity: 0.15, transform: "translateY(10px)" },
      { opacity: 1, transform: "none" },
    ],
    { duration: 420, easing: "cubic-bezier(.2,.65,.2,1)" },
  );
}
function move(px, py) {
  x = Math.max(0, Math.min(px, 100));
  y = Math.max(0, Math.min(py, 100));
  painting.style.setProperty("--x", x + "%");
  painting.style.setProperty("--y", y + "%");
}
function locate(e) {
  const r = painting.getBoundingClientRect();
  move(((e.clientX - r.left) * 100) / r.width, ((e.clientY - r.top) * 100) / r.height);
}
let lensTimer;
function setInspection(value) {
  inspecting = value;
  clearTimeout(lensTimer);
  painting.setAttribute("aria-pressed", value);
  painting.classList.remove("tracking");
  if (value) {
    images.getAnimations({ subtree: true }).forEach((a) => a.finish());
    lensTimer = setTimeout(() => painting.classList.add("tracking"), 360);
  }
  $("#instruction").textContent = value ? "移动查细节 · 轻点退出" : "轻点画面查看笔触";
}
let down;
painting.onpointerdown = (e) => {
  down = [e.clientX, e.clientY];
  if (inspecting) {
    painting.setPointerCapture(e.pointerId);
    locate(e);
  }
};
painting.onpointermove = (e) => {
  if (!inspecting || !e.isPrimary) return;
  if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) down = null;
  painting.classList.add("tracking");
  locate(e);
};
painting.onclick = (e) => {
  if (inspecting && e.detail && !down) return;
  if (!inspecting) {
    if (e.detail) locate(e);
    else move(50, 50);
  }
  setInspection(!inspecting);
};
$("#prev").onclick = () => select(selected - 1);
$("#next").onclick = () => select(selected + 1);
document.addEventListener("keydown", (e) => {
  if (modal.open || e.altKey || e.metaKey || e.ctrlKey) return;
  const directions = {
    ArrowRight: [1, 0],
    ArrowLeft: [-1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
  };
  if (inspecting && e.key === "Escape") setInspection(false);
  const delta = directions[e.key];
  if (!delta) return;
  if (inspecting && document.activeElement === painting) {
    e.preventDefault();
    painting.classList.add("tracking");
    move(x + delta[0] * 6, y + delta[1] * 6);
  } else if (delta[0]) {
    e.preventDefault();
    select(selected + delta[0]);
    if (document.activeElement.closest("nav")) buttons[selected].focus();
  }
});
function open(about) {
  setInspection(false);
  clearTimeout(hoverTimer);
  const item = items[selected];
  modal.classList.toggle("about", about);
  $("#full").innerHTML = about
    ? ""
    : '<img alt="' + item.label + '完整图版" src="' + src(item) + '">';
  $("#title").textContent = about ? "花影画室" : item.title.join(" ").trim();
  $("#notes").innerHTML = about
    ? "<p>四位画家，四束花。画室依创作年代陈列四件纽约大都会艺术博物馆的公共领域作品。起初只看花朵，打开全画，才看得见它们所处的空间。</p><p>停留在缩略图上或按左右键换画。点画面开启放大镜，用手指拖动、鼠标移动或用方向键查找细节。再点一次或按 Esc 关闭。</p><p>个人策展练习 · 作品图版来自 The Met Open Access。</p>"
    : "<p>" +
      item.artist +
      " · " +
      item.date +
      "</p><p>" +
      item.text +
      "</p><p>" +
      item.medium +
      '<br><a href="https://www.metmuseum.org/art/collection/search/' +
      item.id +
      '" target="_blank" rel="noopener">大都会艺术博物馆藏品页 ↗</a></p>';
  modal.showModal();
  modal.scrollTop = 0;
}
$("#about").onclick = () => open(true);
$("#details").onclick = () => open(false);
reduce.onchange = () => {
  if (reduce.matches) document.getAnimations().forEach((a) => a.finish());
};
select(0);
