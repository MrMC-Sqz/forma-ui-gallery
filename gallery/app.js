const $ = (selector) => document.querySelector(selector);
const paths = {
  help: '<circle cx="12" cy="12" r="9.5"/><path d="M9.2 9a2.85 2.85 0 0 1 5.6.5c0 2.4-2.8 2.2-2.8 4.1M12 17v.1"/>',
  heart:
    '<path d="M20.2 5.6c-2.5-2.5-6-1.9-8.2.8C9.8 3.7 6.3 3.1 3.8 5.6c-2.3 2.3-2.1 6 .5 8.7L12 21l7.7-6.7c2.6-2.7 2.8-6.4.5-8.7Z"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  external: '<path d="M5 19 19 5M6 5h13v13"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2.5"/><path d="M15.5 5V4.5A2.5 2.5 0 0 0 13 2H5a2.5 2.5 0 0 0-2.5 2.5V13A2.5 2.5 0 0 0 5 15.5h.3"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/><rect x="14" y="14" width="7" height="7" rx="1.2"/>',
  list: '<path d="M8 5h13M8 12h13M8 19h13M3 5h.3M3 12h.3M3 19h.3"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  book: '<path d="M12 6q-5-3-10-1v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
};
const icon = (name) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + paths[name] + "</svg>";
document.querySelectorAll("[data-icon]").forEach((el) => (el.outerHTML = icon(el.dataset.icon)));
const catalog = $("#catalog"),
  search = $("#query"),
  reader = $("#reader");
let activeCategory = "全部",
  savedOnly = false,
  saved = new Set(),
  current = null,
  clock;
try {
  saved = new Set(
    JSON.parse(localStorage.getItem("forma.saved.v1") || "[]").filter((id) =>
      library.some((item) => item.id === id),
    ),
  );
} catch {
  /* Storage is optional when opening local files. */
}

function inform(text) {
  clearTimeout(clock);
  const notice = $("#notice");
  (reader.open ? reader : document.body).append(notice);
  notice.textContent = text;
  clock = setTimeout(() => (notice.textContent = ""), 2300);
}

function folderOf(item) {
  const url = new URL(item.dir + "/", location.href);
  return location.protocol === "file:"
    ? decodeURIComponent(url.pathname).replace(/^\/(\w:)/, "$1")
    : url.href;
}
async function copyPrompt(item) {
  const text =
    "请参考本地风格库 " +
    item.id +
    " 号「" +
    item.title +
    " · " +
    item.name +
    "」。先读取 " +
    folderOf(item) +
    "README.md，再对照同目录的 index.html、style.css 和 app.js。" +
    item.rule +
    " 根据当前项目的内容与技术栈重新实现，保留原有功能、键盘操作和移动端适配。不要带入样例中的虚构数据。\n\n本次需求：";
  await copyText(text, "已复制 " + item.id + " 号提示词，粘贴后补充需求即可");
}
async function copyText(text, result) {
  try {
    await navigator.clipboard.writeText(text);
    inform(result);
  } catch {
    $("#manual textarea").value = text;
    $("#manual").showModal();
    $("#manual textarea").select();
  }
}

function renderTile(item) {
  const tile = document.createElement("article");
  tile.className = "tile";
  tile.dataset.number = item.id;
  tile.innerHTML = `
    <a class="shot" href="${item.dir}/index.html" target="_blank" rel="noopener" aria-label="打开 ${item.id} ${item.title} 样例">
      <img src="${item.dir}/preview.webp" alt="${item.name} 的实际页面预览" width="1280" height="800">
      <span class="peek">体验样例${icon("external")}</span>
    </a>
    <div class="info">
      <div class="meta">
        <div class="caption"><span class="number">${item.id}</span><h2><a href="${item.dir}/index.html" target="_blank" rel="noopener">${item.title}</a></h2></div>
        <button class="heart" title="收藏或取消收藏" aria-label="收藏 ${item.title}">${icon("heart")}</button>
      </div>
      <p class="desc">${item.detail}</p>
      <div class="actions">
        <span class="name">${item.name}</span>
        <button class="note" aria-label="阅读 ${item.title} 笔记和源码">${icon("book")}笔记</button>
        <button class="copy" aria-label="复制 ${item.title} 提示词">${icon("copy")}复制提示词</button>
      </div>
    </div>`;
  tile.querySelector(".note").onclick = () => openReader(item);
  tile.querySelector(".copy").onclick = () => copyPrompt(item);
  tile.querySelector(".heart").onclick = () => {
    if (saved.has(item.id)) saved.delete(item.id);
    else saved.add(item.id);
    try {
      localStorage.setItem("forma.saved.v1", JSON.stringify([...saved]));
    } catch {
      inform("浏览器未开放本地存储，本次收藏仅保留到关闭页面");
    }
    filter();
  };
  return tile;
}
function filter() {
  const terms = search.value
    .trim()
    .normalize("NFKC")
    .replace(/^#(?=\d)/, "")
    .toLowerCase()
    .split(/\s+/);
  let count = 0;
  library.forEach((item, i) => {
    const tile = catalog.children[i];
    const haystack = [
      item.id,
      item.id + "号",
      item.title,
      item.name,
      item.category,
      item.keywords,
      item.detail,
    ]
      .join(" ")
      .toLowerCase();
    const shown =
      (!savedOnly || saved.has(item.id)) &&
      (activeCategory === "全部" ||
        activeCategory === item.category ||
        (activeCategory === "按钮设计" && item.keywords.includes("按钮设计"))) &&
      terms.every((term) =>
        /^\d{1,2}号?$/.test(term)
          ? Number(term.replace("号", "")) === Number(item.id)
          : haystack.includes(term),
      );
    tile.hidden = !shown;
    tile.querySelector(".heart").setAttribute("aria-pressed", saved.has(item.id));
    if (shown) count++;
  });
  for (const el of $("#filters").children)
    el.setAttribute("aria-pressed", el.textContent === activeCategory);
  $("#favorites").setAttribute("aria-pressed", savedOnly);
  $(".total").textContent = saved.size;
  $("#count").textContent = count;
  $("#empty").hidden = count !== 0;
  $("#empty p").textContent =
    savedOnly && !saved.size
      ? "点按样例旁的爱心，把喜欢的风格收藏到这里。"
      : "可以换个关键词，或清除当前筛选。";
}
function openReader(item) {
  current = item;
  $("#itemName").textContent = item.id ? item.id + "　" + item.name : item.name;
  $("#demo").hidden = $("#use").hidden = !item.id;
  $("#file").textContent = item.id ? "README.md" : "复用手册.md";
  $("#demo").href = item.dir + "/index.html";
  $("#file").href = item.id ? item.dir + "/README.md" : "复用手册.md";
  $("#reader .prose").innerHTML = item.html;
  $("#tabs").replaceChildren(
    ...["学习笔记", ...Object.keys(item.files)].map((file) => {
      const tab = document.createElement("button");
      tab.textContent = file;
      tab.onclick = () => {
        const notes = file === "学习笔记";
        $("#reader .prose").hidden = !notes;
        $("pre").hidden = notes;
        $("#copyFile").hidden = notes;
        $("pre code").innerHTML = notes ? "" : item.files[file];
        for (const btn of $("#tabs").children) btn.setAttribute("aria-pressed", tab === btn);
        $(".scroll").scrollTo(0, 0);
      };
      return tab;
    }),
  );
  $("#tabs").firstChild.click();
  reader.showModal();
  $("#tabs").scrollLeft = 0;
}
$(".bar #use").onclick = () => copyPrompt(current);
$("#playbook").onclick = () => {
  $("#guide").close();
  openReader({ id: "", dir: ".", name: "跨项目复用手册", html: playbook, files: {} });
};
$("#copyFile").onclick = () => copyText($("pre code").textContent, "已复制当前文件的源码");
$("#help").onclick = () => $("#guide").showModal();
document.querySelectorAll("dialog").forEach((d) => {
  d.querySelector(".close").onclick = () => d.close();
  d.addEventListener("click", (e) => {
    const r = d.getBoundingClientRect();
    if (
      e.target === d &&
      (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
    )
      d.close();
  });
});
for (const category of new Set(["全部", ...library.map((item) => item.category), "按钮设计"])) {
  const button = document.createElement("button");
  button.textContent = category;
  button.onclick = () => {
    activeCategory = category;
    filter();
  };
  $("#filters").append(button);
}
[...$("#view").children].forEach(
  (button, i) =>
    (button.onclick = () => {
      catalog.classList.toggle("list", !!i);
      for (const btn of $("#view").children) btn.setAttribute("aria-pressed", btn === button);
    }),
);
$("#favorites").onclick = () => {
  savedOnly = !savedOnly;
  activeCategory = "全部";
  search.value = "";
  filter();
};
$("#empty button").onclick = () => {
  savedOnly = false;
  activeCategory = "全部";
  search.value = "";
  filter();
};
search.oninput = filter;
document.addEventListener("keydown", (event) => {
  if (
    event.key === "/" &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey &&
    !$("dialog[open]") &&
    document.activeElement !== search
  ) {
    event.preventDefault();
    search.focus();
    search.select();
  }
});
catalog.append(...library.map(renderTile));
if (new URLSearchParams(location.search).get("topic") === "buttons") activeCategory = "按钮设计";
filter();
function followNumber() {
  const item = library.find((it) => it.id === location.hash.slice(1));
  if (item && !reader.open) openReader(item);
}
window.addEventListener("hashchange", followNumber);
followNumber();

// One silent preview, only after an intentional hover. The sample itself remains a link.
const canPreview = matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)");
const preview = document.createElement("video");
preview.muted = true;
preview.playsInline = true;
preview.setAttribute("aria-hidden", "true");
let waiting;
function stopPreview() {
  clearTimeout(waiting);
  preview.pause();
  preview.parentElement?.classList.remove("playing");
  preview.remove();
}
preview.onended = stopPreview;
preview.onplaying = () => preview.parentElement?.classList.add("playing");
for (const item of library.filter((it) => it.id >= "13")) {
  const shot = document.querySelector('[data-number="' + item.id + '"] .shot');
  shot.onpointerenter = (e) => {
    if (!canPreview.matches || e.pointerType !== "mouse") return;
    stopPreview();
    waiting = setTimeout(() => {
      if (!shot.matches(":hover") || shot.closest("[hidden]") || document.hidden) return;
      shot.querySelector(".peek").before(preview);
      preview.src = item.dir + "/motion.mp4";
      preview.play().catch(() => {
        if (preview.parentElement === shot) stopPreview();
      });
    }, 280);
  };
  shot.onpointerleave = stopPreview;
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopPreview();
});
canPreview.addEventListener("change", stopPreview);
