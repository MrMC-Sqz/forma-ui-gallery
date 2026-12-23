const $ = (s) => document.querySelector(s),
  group = document.body;
const mobile = matchMedia("(max-width:690px)");
const paths = {
  all: "M3 6h18v15H3zM6 3h12M7 11h10M7 15h6",
  folder: "M3 5h7l2 2h9v12H3z",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6",
  star: "M12 2l3 6.2 6.8 1-5 4.8 1.2 7-6-3.2L6 21l1.2-7-5-4.8 6.8-1z",
  focus: "M3 5h18v14H3zM10 5v14M6 9h1m-1 3h1",
  menu: "M3 6h18M3 12h18M3 18h18",
  new: "M12 5H4v15h15v-8M10 11L19 2l3 3-9 9-4 1z",
  back: "M15 4l-8 8 8 8",
  close: "M5 5l14 14M5 19 19 5",
  save: "M12 15V3M8 7l4-4 4 4M7 10H4v11h16V10h-3",
};
const icon = (name) =>
  `<i><svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[name]}"/></svg></i>`;
document.querySelectorAll("[data-icon]").forEach((b) => {
  b.insertAdjacentHTML("afterbegin", icon(b.dataset.icon));
  if (b.title) b.setAttribute("aria-label", b.title);
});

const categories = ["全部手记", "我的收藏", "旅行色卡", "印刷研究", "交互札记", "暖色", "冷色"];
const palettes = [
  ["#F5DFB6", "#F36A38", "#6296A2", "#255B6B", "#152E37"],
  ["#D9E3D0", "#DB8652", "#6F967E", "#386253", "#142D29"],
  ["#D6E0EB", "#F5CD83", "#627EA3", "#334675", "#1C213A"],
];

// Deterministic paper grain and small broken strokes evoke a hand-pulled print.
function picture(index) {
  const canvas = document.createElement("canvas"),
    c = canvas.getContext("2d");
  canvas.width = 1600;
  canvas.height = 702;
  const [sky, sun, water, rock, ink] = palettes[index];
  let seed = 123 + index * 27;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function poly(color, points) {
    c.beginPath();
    c.fillStyle = color;
    points.forEach(([x, y]) => c.lineTo(x, y));
    c.closePath();
    c.fill();
  }
  function ridge(color, fn, bottom = 702, grain = 5) {
    const pts = [[0, bottom]];
    for (let i = 0; i <= 1600; i += 2) pts.push([i, Math.min(bottom, fn(i) + grain * rand())]);
    poly(color, [...pts, [1600, bottom]]);
  }
  const g = c.createLinearGradient(0, 0, 0, 355);
  g.addColorStop(0, index === 0 ? "#dfdac0" : sky);
  g.addColorStop(1, index === 0 ? "#f9e3b9" : "#f9e6c7");
  c.fillStyle = g;
  c.fillRect(0, 0, 1600, 702);
  const center = [1010, 515, 1130][index];
  c.fillStyle = sun;
  c.beginPath();
  c.arc(center, 207, index === 0 ? 123 : 94, 0, 2 * Math.PI);
  c.fill();
  c.globalAlpha = 0.5;
  ridge(
    water,
    (x) =>
      320 +
      28 * Math.sin(x * 0.01) +
      13 * Math.cos(x * 0.026) -
      72 * Math.exp(-(((x - center + 350) / 186) ** 2)),
  );
  c.globalAlpha = 0.8;
  ridge(
    rock,
    (x) =>
      377 +
      14 * Math.cos(x * 0.015) +
      6 * Math.sin(x * 0.05) -
      143 * Math.exp(-(((x - 1300) / 180) ** 2)),
  );
  c.globalAlpha = 1;
  c.fillStyle = water;
  c.fillRect(0, 376, 1600, 326);
  for (let j = 0; j < 2000; j++) {
    const y = rand() * 320,
      reflection = rand() > 0.64;
    c.globalAlpha = 0.07 + rand() * (reflection ? 0.78 : 0.32);
    c.fillStyle = reflection ? (rand() > 0.68 ? sun : sky) : rand() > 0.46 ? sky : rock;
    c.fillRect(
      reflection ? center - 45 + (rand() - 0.5) * (78 + y * 0.59) : rand() * 1600,
      376 + y,
      rand() * 64,
      0.6 + rand() * 2.8,
    );
  }
  c.globalAlpha = 1;
  ridge(
    rock,
    (x) =>
      520 -
      279 * Math.exp(-(((x - 170) / 326) ** 2)) +
      9 * Math.sin(0.021 * x) +
      3 * Math.cos(0.075 * x),
    479,
    10,
  );

  if (index !== 1) {
    for (const [x, y, r] of [
      [799, 501, 1],
      [1230, 441, 0.43],
    ]) {
      c.save();
      c.translate(x, y);
      c.scale(r, r);
      poly(ink, [
        [-36, -4],
        [33, -4],
        [23, 4],
        [-24, 4],
      ]);
      poly("#fff4dc", [
        [-3, -94],
        [-3, -10],
        [-34, -10],
      ]);
      poly("#fff4dc", [
        [1, -77],
        [27, -10],
        [1, -10],
      ]);
      c.fillStyle = ink;
      c.fillRect(-2, -102, 2, 98);
      c.restore();
    }
  } else {
    ridge(rock, (x) => 390 + 60 * Math.cos(x * 0.005), 702, 17);
  }
  const edge = (x) =>
    index === 1
      ? 561 + 82 * Math.sin(0.005 * x) - 101 * Math.sin(0.009 * x)
      : 637 - 161 * Math.cos(0.0038 * x) + 29 * Math.sin(0.009 * x) - 43 * Math.cos(0.015 * x);
  ridge(ink, edge, 702, 16);
  for (let x = 0; x < 1600; x += rand() * 17 + 4) {
    const y = edge(x) + 10,
      h = 20 + rand() * (index === 1 ? 117 : 30);
    poly(ink, [
      [x - 14, y + 13],
      [x, y - h],
      [x + 11, y + 13],
    ]);
  }
  c.strokeStyle = ink;
  c.lineWidth = 3.3;
  for (const [x, y] of [
    [613, 164],
    [649, 144],
    [680, 177],
    [574, 142],
  ]) {
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + 10, y - 2, x + 14, y + 7);
    c.quadraticCurveTo(x + 19, y, x + 28, y - 2);
    c.stroke();
  }
  const p = c.getImageData(0, 0, 1600, 702);
  for (let i = 0; i < p.data.length; i += 4) {
    const v = (rand() + rand() - 1) * 44;
    for (let j = 0; j < 3; j++) p.data[i + j] += v;
  }
  c.putImageData(p, 0, 0);
  return canvas.toDataURL("image/jpeg", 0.93);
}
const prints = palettes.map((_, i) => picture(i));
const notes = [
  [
    "濑户内海的颜色",
    "船快到直岛时，海面突然亮了一下。试着把下午的光压缩成五种颜色，只留下远山、白帆和太阳。",
    2,
    0,
    true,
    ["给远山再减一层墨", "保留纸张的纤维感"],
  ],
  [
    "京都，山色三层",
    "最远的山和天几乎同色，近处松林的墨绿却很浓。把颜色排开，图形的前后关系就清楚了。",
    2,
    1,
    true,
    ["试印两种绿色油墨", "给树梢留出空隙"],
  ],
  [
    "旧书里的留白",
    "在一本旧展览图录里量了三种页边距。小字页的外侧比内侧多留一指，翻动时正好让拇指压在空白上。",
    3,
    null,
    false,
    ["做一份对开纸模型", "检查订口与页码"],
  ],
  [
    "蓝调时刻",
    "日落之后，山体慢慢沉入深蓝。画面里只给月亮留一点暖色，冷调就不会显得平。",
    2,
    2,
    false,
    ["减少反光的面积"],
  ],
  [
    "小尺寸图标的力度",
    "把图标缩到 16 像素后再看轮廓。实心和空心图形并排时，先检查视觉重心，再量外框。",
    4,
    null,
    false,
    ["对照 16 与 20 像素", "测试键盘焦点"],
  ],
  [
    "两种纸的吸墨差异",
    "同一张底片，在棉纸上边缘更柔和。把暗部的网点密度稍微降下来，细线才能分开。",
    3,
    null,
    false,
    ["整理纸样", "记录曝光时间"],
  ],
  [
    "阅读模式的切换",
    "进入专注模式时，正文应该留在原来的阅读位置。退出时要知道自己刚才读到哪一篇。",
    4,
    null,
    false,
    ["记录返回时的焦点位置"],
  ],
].map(([name, body, folder, art, star, tasks], i) => ({
  name,
  body,
  folder,
  art,
  star,
  tasks,
  id: i + 1,
  date: "12月" + (22 - i) + "日",
  checked: tasks.map((_, j) => !j),
}));
let category = 0,
  active = notes[0];
function matches(n, i) {
  return (
    i === 0 ||
    (i === 1 && n.star) ||
    i === n.folder ||
    (i === 5 && n.art === 0) ||
    (i === 6 && [1, 2].includes(n.art))
  );
}
function options() {
  $("#folders").innerHTML = categories
    .map(
      (title, i) =>
        `${i === 2 ? "<h4>文件夹</h4>" : i === 5 ? "<h4>色调</h4>" : ""}<button data-filter="${i}" aria-pressed="${i === category}">${i < 5 ? icon(["all", "star"][i] || "folder") : '<i class="dot" style="--dot:' + (i === 5 ? "#e78853" : "#5884af") + '"></i>'}${title}<span>${notes.filter((n) => matches(n, i)).length}</span></button>`,
    )
    .join("");
  $("h2").textContent = categories[category];
}
function results() {
  const q = $("#query").value.toLowerCase().trim();
  return notes.filter(
    (n) => matches(n, category) && (n.name + " " + n.body).toLowerCase().includes(q),
  );
}
function list() {
  const rows = results();
  $("#count").textContent = rows.length + " 篇手记";
  $("#list").replaceChildren();
  if (!rows.length) $("#list").innerHTML = "<small>没有匹配的手记</small>";
  for (const n of rows) {
    const btn = document.createElement("button");
    btn.className = "item";
    btn.dataset.id = n.id;
    btn.setAttribute("aria-pressed", active === n);
    btn.innerHTML = "<div><b></b><span></span><em></em></div>";
    btn.querySelector("b").textContent = n.name || "无标题";
    if (n.star) btn.querySelector("b").insertAdjacentHTML("beforeend", icon("star"));
    btn.querySelector("span").textContent = n.body || "暂无正文";
    btn.querySelector("em").textContent = n.date + "　" + categories[n.folder];
    if (n.art != null) {
      const img = new Image();
      img.src = prints[n.art];
      img.alt = "";
      btn.append(img);
    }
    $("#list").append(btn);
  }
}
function fit() {
  const el = $("#body");
  el.style.height = "auto";
  el.style.height = el.scrollHeight + "px";
}
function detail() {
  const n = active;
  for (const el of [$("article"), $("#star"), $("#preview")]) el.hidden = !n;
  $("#empty").hidden = !!n;
  $("#folder").textContent = n ? categories[n.folder] : "";
  if (!n) return;
  $("time").textContent = n.id <= 7 ? "2026 年 " + n.date : n.date + "　·　本次会话";
  $("#star").setAttribute("aria-pressed", n.star);
  $("#title").value = n.name;
  $("#body").value = n.body;
  fit();
  $("figure").hidden = n.art == null;
  if (n.art != null) {
    $("#art img").src = prints[n.art];
    $("#art img").alt = ["海面上的夕阳和两艘帆船", "京都的层叠青山", "月光下的海湾"][n.art];
    $("figcaption").textContent =
      "图 " +
      String(n.art + 1).padStart(2, "0") +
      "　·　" +
      ["直岛，海面上的落日", "京都，松林与薄雾", "海湾，月色初升"][n.art] +
      "　/　五色版画习作";
    $("#colors").innerHTML = palettes[n.art]
      .map((c) => `<span style="--swatch:${c}">${c}</span>`)
      .join("");
  }
  $("#todos").innerHTML = n.tasks.length ? "<h3>下一次试印</h3>" : "";
  if (n.art == null && n.tasks.length) $("#todos h3").textContent = "待办";
  n.tasks.forEach((t, i) => {
    const label = document.createElement("label"),
      input = document.createElement("input");
    input.type = "checkbox";
    input.checked = n.checked[i];
    input.onchange = () => (n.checked[i] = input.checked);
    label.append(input, t);
    $("#todos").append(label);
  });
  $(".reader").scrollTop = 0;
  if (!matchMedia("(prefers-reduced-motion:reduce)").matches)
    $("article").animate(
      [
        { opacity: 0.45, transform: "translateY(4px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 185, easing: "ease-out" },
    );
}
function choose(n, page = "detail") {
  active = n;
  group.dataset.page = page;
  list();
  detail();
}
$("#folders").onclick = (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  category = +btn.dataset.filter;
  $("#query").value = "";
  options();
  choose(results()[0], "list");
};
$("#list").onclick = (e) => {
  const btn = e.target.closest("button");
  if (btn) choose(notes.find((n) => n.id === +btn.dataset.id));
};
$("#list").onkeydown = (e) => {
  if (["ArrowDown", "ArrowUp"].includes(e.key)) {
    e.preventDefault();
    const btn =
      e.key === "ArrowDown" ? e.target.nextElementSibling : e.target.previousElementSibling;
    if (btn) {
      btn.focus();
      if (!mobile.matches) {
        btn.click();
        $('#list [data-id="' + btn.dataset.id + '"]').focus();
      }
    }
  }
};
$("#query").oninput = () => choose(results()[0], "list");
$("#query").onkeydown = (e) => {
  if (e.key === "Enter" && active) {
    choose(active);
    $("#title").focus();
  }
};
$("#title").oninput = (e) => {
  active.name = e.target.value;
  list();
};
$("#title").onkeydown = (e) => {
  if (e.key === "Enter") $("#body").focus();
};
$("#body").oninput = (e) => {
  active.body = e.target.value;
  fit();
  list();
};
$("#star").onclick = () => {
  active.star = !active.star;
  $("#star").setAttribute("aria-pressed", active.star);
  options();
  list();
};
$("#preview").onclick = () => {
  const a = document.createElement("a");
  const text = [
    active.name,
    active.body,
    ...active.tasks.map((t, i) => (active.checked[i] ? "[x] " : "[ ] ") + t),
  ].join("\n\n");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  a.download = (active.name || "Folio") + ".txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};
$("#new").onclick = () => {
  if (category >= 5) category = 0;
  const n = {
    name: "",
    body: "",
    id: notes.length + 1,
    tasks: [],
    checked: [],
    star: category === 1,
    folder: category >= 2 ? category : 4,
    date: "刚刚",
  };
  notes.unshift(n);
  $("#query").value = "";
  options();
  choose(n);
  $("#list").scrollTop = 0;
  $("#title").focus();
};
$("#art").onclick = () => {
  $("dialog img").src = $("#art img").src;
  $("dialog img").alt = $("#art img").alt;
  $("dialog").showModal();
};
$("dialog").onclick = (e) => {
  if (e.target === $("dialog")) $("dialog").close();
};
$("#menu").onclick = () => {
  group.dataset.page = "folders";
  $("#return").focus();
};
$("#return").onclick = () => {
  group.dataset.page = "list";
  $("#menu").focus();
};
$("#back").onclick = () => {
  group.dataset.page = "list";
  list();
};
function focusMode(on) {
  group.classList.toggle("center", on);
  $("#focus").setAttribute("aria-pressed", on);
  $("aside").inert = on;
  $(".inbox").inert = on;
}
$("#focus").onclick = () => focusMode(!group.classList.contains("center"));
document.onkeydown = (e) => {
  if ($("dialog").open) return;
  if (e.key === "Escape") {
    if (group.classList.contains("center")) focusMode(false);
    else if (group.dataset.page === "folders") group.dataset.page = "list";
    else if (e.target === $("#query")) {
      $("#query").value = "";
      choose(results()[0], "list");
    } else e.target.blur();
  }
};
mobile.addEventListener("change", () => focusMode(false));
new ResizeObserver(fit).observe($("article"));
options();
choose(active);
