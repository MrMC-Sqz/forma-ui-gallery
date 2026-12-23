const $ = (s) => document.querySelector(s);
const buttons = (el) => [...el.querySelectorAll("button")];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const paths = {
  undo: "M10 5 4 10l6 5M4 10h10a6 5 0 0 1 0 10h-4",
  redo: "M14 5l6 5-6 5m6-5H10a6 5 0 0 0 0 10h4",
  help: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2.2c-1 .7-2 1-2 2.8M12 17v.3",
  close: "M5 5l14 14M5 19 19 5",
  down: "M5 9l7 7 7-7",
  download: "M12 2v13m-5-5 5 5 5-5M4 15v5h16v-5",
  frame: "M8 3v18M16 3v18M3 8h18M3 16h18",
  repeat: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  cursor: "M5 3l15 10-7 1-3 7Z",
  brush: "M4 15c0-4 6-1 6-5 0-2-2-3-2-5a4 3 0 0 1 8 0c0 2-2 3-2 5 0 4 6 1 6 5v2H4zM5 21h14",
  rotate: "M14 3h7v7m-1-5A9 9 0 1 0 21 15",
  swap: "M3 7h17l-4-4M21 17H4l4 4",
  shuffle: "M3 6h2c7 0 6 12 13 12h3m-4-4 4 4-4 4M3 18h2q2 0 4-3m5-6q2-3 4-3h3l-4-4m4 4-4 4",
  check: "M4 12l5 5L20 6",
};
const icon = (name) =>
  `<svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[name]}"/></svg>`;
document.querySelectorAll("[data-icon],[data-symbol]").forEach((el) => {
  const mark = icon(el.dataset.icon || el.dataset.symbol);
  if (el.dataset.icon) el.insertAdjacentHTML("afterbegin", "<i>" + mark + "</i>");
  else el.innerHTML = mark;
});

const sets = [
  ["夏日花园", "#FFEECF", "#FF4F2C", "#254BD6", "#FFC928", "#FFA7C4", "#087458"],
  ["海岸晨光", "#FFF6DD", "#F58D5E", "#183B65", "#F9D45F", "#8ED6ED", "#398A92"],
  ["傍晚霓虹", "#EAE5FF", "#FC578A", "#2B1A55", "#C0ED6D", "#AAA0FF", "#0B806C"],
  ["秋日果园", "#F9EDDB", "#A33734", "#294644", "#E98E30", "#E6B3A5", "#849E64"],
  ["黑白铅印", "#FDFDFD", "#393939", "#131313", "#D4D4D4", "#A1A1A1", "#656565"],
];
const names = ["雏菊", "回声", "叶片", "星芒", "棋盘", "水波", "花瓣", "风车", "门廊"];
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const path = (d) => `<path d="${d}"/>`;
const circ = (r, color) => `<circle cx="50" cy="50" r="${r}" fill="${color}"/>`;
function motif(shape, fg, bg, accent) {
  switch (shape) {
    case 0:
      return (
        repeat(
          9,
          (i) => `<ellipse cx="50" cy="28" rx="9.8" ry="24" transform="rotate(${40 * i} 50 50)"/>`,
        ) + circ(14, accent)
      );
    case 1:
      return repeat(
        7,
        (i) => `<circle cx="0" cy="100" r="${100 - i * 14}" fill="${i % 2 ? bg : fg}"/>`,
      );
    case 2:
      return path(
        "M46 100V52Q0 50 0 0Q49 2 50 46Q51 2 100 0Q100 50 54 52V100ZM45 100Q0 97 0 54Q43 54 45 100M55 100Q57 54 100 54Q99 96 55 100",
      );
    case 3:
      return path(
        "M50 1Q56 41 85 15Q60 44 99 50Q60 56 85 85Q56 60 50 99Q44 60 15 85Q40 56 1 50Q40 44 15 15Q44 41 50 1",
      );
    case 4:
      return repeat(
        8,
        (i) =>
          `<rect x="${(2 * (i % 2) + (Math.floor(i / 2) % 2)) * 25}" y="${Math.floor(i / 2) * 25}" width="25.02" height="25.02"/>`,
      );
    case 5:
      return repeat(
        3,
        (i) =>
          `<path transform="translate(0 ${i * 31 + 7})" d="M0 7 Q12.5 -5 25 7T50 7T75 7T100 7V22Q87.5 34 75 22T50 22T25 22T0 22Z"/>`,
      );
    case 6:
      return (
        repeat(
          4,
          (i) => `<path transform="rotate(${i * 90} 50 50)" d="M50 50 Q0 50 0 0Q50 0 50 50"/>`,
        ) + circ(10, accent)
      );
    case 7:
      return repeat(
        4,
        (i) =>
          `<path transform="rotate(${i * 90} 50 50)" d="M50 50V0A50 50 0 0 1 100 50Q66 16 50 50"/>`,
      );
    case 8:
      return repeat(
        3,
        (i) =>
          `<path d="M${i * 16} 100V50a${50 - 16 * i} ${50 - 16 * i} 0 0 1 ${100 - 32 * i} 0v50Z" fill="${i % 2 ? bg : fg}"/>`,
      );
  }
}

// All design coordinates are expressed in a 300-unit square. The editor
// and the two export formats use the exact same geometry.
const seed = [
  [0, 0, 1, 3],
  [1, 2, 0, 3, 1],
  [2, 5, 3, 1, 0],
  [4, 0, 1],
  [8, 3, 2],
  [6, 1, 4, 0],
  [5, 3, 5],
  [7, 2, 4],
  [8, 0, 1, 3, 1],
  [0, 4, 5, 3],
  [1, 1, 0, 5, 3],
  [4, 2, 3],
  [6, 2, 0, 1],
  [3, 1, 3],
  [4, 3, 5],
  [1, 2, 4, 1, 1],
  [5, 0, 2],
  [2, 5, 0],
  [8, 0, 4, 1, 2],
  [2, 0, 2, 1, 1],
  [0, 3, 1, 0],
  [6, 5, 3, 1],
  [3, 2, 4],
  [1, 0, 1],
].map(([shape, fg, bg, accent = 0, rot = 0]) => ({ shape, fg, bg, accent, rot }));
let design = { tiles: seed, theme: 0, gap: 0 };
let selected = 8,
  brush = false,
  proof = false,
  stroke = null;
const past = [],
  future = [];
const board = $("#tiles"),
  tools = $("#tools");
const colors = () => sets[design.theme].slice(1);
function block(t) {
  const c = colors(),
    g = design.gap,
    scale = (300 - g) / 100;
  return `<g transform="translate(${g / 2} ${g / 2}) scale(${scale}) rotate(${t.rot * 90} 50 50)" fill="${c[t.fg]}"><rect width="100" height="100" fill="${c[t.bg]}"/>${motif(t.shape, c[t.fg], c[t.bg], c[t.accent])}</g>`;
}
function artwork(proof = false) {
  const n = proof ? 2 : 1;
  const pattern = design.tiles
    .map(
      (t, i) =>
        `<g transform="translate(${300 * (i % 6)} ${300 * Math.floor(i / 6)})">${block(t)}</g>`,
    )
    .join("");
  return `<svg viewBox="0 0 1800 1200" width="1800" height="1200" xmlns="http://www.w3.org/2000/svg"><rect width="1800" height="1200" fill="white"/><g transform="scale(${1 / n})">${repeat(n * n, (i) => `<g transform="translate(${1800 * (i % n)} ${1200 * Math.floor(i / n)})">${pattern}</g>`)}</g></svg>`;
}
board.innerHTML = repeat(24, (i) => `<button class="tile" data-i="${i}" tabindex="-1"></button>`);
$("#shapes").innerHTML = names
  .map(
    (name, i) =>
      `<button data-shape="${i}" aria-label="${name}" data-hint="${name}"><svg viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">${motif(i, "currentColor", "var(--paper,#f6f6f8)", "var(--paper,#f6f6f8)")}</svg></button>`,
  )
  .join("");
$("#themes").innerHTML = sets
  .map(
    ([title, ...list], i) =>
      `<button role="menuitemradio" tabindex="-1" data-set="${i}"><span class="dots">${list.map((color) => `<i style="background:${color}"></i>`).join("")}</span>${title}</button>`,
  )
  .join("");
$("#colors").innerHTML = repeat(6, (i) => `<button data-color="${i}">${icon("check")}</button>`);
function press(button, on) {
  button.setAttribute("aria-pressed", on);
}
function checked(button, on) {
  button.setAttribute("aria-checked", on);
}
function tabStop(group, target) {
  buttons(group).forEach((b) => (b.tabIndex = b === target ? 0 : -1));
}
function drawTile(i) {
  const tile = design.tiles[i],
    btn = board.children[i];
  const where = `第 ${Math.floor(i / 6) + 1} 行，第 ${(i % 6) + 1} 列`;
  btn.setAttribute(
    "aria-label",
    `${where}，${names[tile.shape]}，图案色 ${colors()[tile.fg]}，朝向 ${tile.rot * 90} 度`,
  );
  btn.innerHTML = `<svg viewBox="0 0 300 300" aria-hidden="true">${block(tile)}</svg>`;
  press(btn, i === selected);
}
function render() {
  const t = design.tiles[selected];
  const focus = board.contains(document.activeElement)
    ? document.activeElement
    : board.children[selected];
  design.tiles.forEach((_, i) => drawTile(i));
  tabStop(board, focus);
  board.classList.toggle("paint", brush);
  board.hidden = proof;
  $("#proof").hidden = !proof;
  if (proof) $("#proof").innerHTML = artwork(true);
  press($("#repeat"), proof);
  press($("#brush"), brush);
  press($("#select"), !brush);
  $("#undo").disabled = !past.length;
  $("#redo").disabled = !future.length;
  $("#position").textContent =
    `第 ${Math.floor(selected / 6) + 1} 行 · 第 ${(selected % 6) + 1} 列`;
  buttons($("#shapes")).forEach((b, i) => press(b, t.shape === i));
  buttons($("#themes")).forEach((b, i) => checked(b, design.theme === i));
  $("#theme span").textContent = sets[design.theme][0];
  buttons($("#colors")).forEach((b, i) => {
    const color = colors()[i],
      rgb = [1, 3, 5].map((x) => parseInt(color.slice(x, x + 2), 16));
    b.style.setProperty("--chip", color);
    b.style.setProperty(
      "--check",
      rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11 > 145 ? "#141414" : "#fff",
    );
    b.dataset.hint = color;
    b.setAttribute("aria-label", "图案色 " + color);
    press(b, t.fg === i);
  });
  $("#colorText").textContent = `图案 ${colors()[t.fg]}　 底色 ${colors()[t.bg]}`;
  $("#value").textContent = design.gap + " px";
  $("#spacing").style.setProperty("--index", [0, 10, 26].indexOf(design.gap));
  buttons($("#spacing")).forEach((b) => {
    checked(b, +b.dataset.gap === design.gap);
    b.tabIndex = +b.dataset.gap === design.gap ? 0 : -1;
  });
  $("#hint").textContent = proof
    ? "正在预览 2 × 2 重复图案，导出为单份"
    : brush
      ? "拖过花砖连续盖印，撤销可恢复整笔"
      : "点选花砖，再调整图案和颜色";
}
function pop(el) {
  if (reduced.matches) return;
  el.getAnimations().forEach((a) => a.cancel());
  el.animate(
    [
      { opacity: 0.65, transform: "scale(.96)" },
      { opacity: 1, transform: "none" },
    ],
    { duration: 175, easing: "ease-out" },
  );
}
function push(before) {
  past.push(before);
  if (past.length > 60) past.shift();
  future.length = 0;
}
function commit(next) {
  if (stroke || JSON.stringify(next) === JSON.stringify(design)) return;
  push(design);
  design = next;
  render();
  pop(proof ? $("#proof") : board.children[selected].firstElementChild);
}
function replace(t) {
  const tiles = design.tiles.slice();
  tiles[selected] = t;
  commit({ ...design, tiles });
}
function restore(src, dest) {
  if (!src.length || stroke) return;
  dest.push(design);
  design = src.pop();
  render();
  pop($("#paper"));
}
$("#undo").onclick = () => restore(past, future);
$("#redo").onclick = () => restore(future, past);
$("#repeat").onclick = () => {
  proof = !proof;
  render();
};
function tool(paint) {
  brush = paint;
  proof = false;
  render();
}
$("#select").onclick = () => tool(false);
$("#brush").onclick = () => tool(true);
$("#rotate").onclick = () => {
  const t = design.tiles[selected];
  replace({ ...t, rot: (t.rot + 1) % 4 });
};
$("#invert").onclick = () => {
  const t = design.tiles[selected];
  replace({ ...t, fg: t.bg, bg: t.fg });
};
$("#shuffle").onclick = () => {
  const tiles = seed.map((t) => ({ ...t, rot: Math.floor(Math.random() * 4) }));
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }
  commit({ ...design, tiles });
  pop($("#paper"));
};
buttons($("#colors")).forEach(
  (b, i) =>
    (b.onclick = () => {
      const t = design.tiles[selected];
      const fg = i,
        bg = i === t.bg ? t.fg : t.bg;
      const accent = t.accent === i ? t.fg : t.accent;
      replace({ ...t, fg, bg, accent });
    }),
);
buttons($("#shapes")).forEach(
  (b, shape) =>
    (b.onclick = () => {
      const t = design.tiles[selected];
      if (t.shape === shape) return;
      const accent = [t.accent, 3, 1, 0].find((i) => i !== t.fg && i !== t.bg);
      replace({ ...t, shape, accent });
    }),
);
buttons($("#spacing")).forEach(
  (b) => (b.onclick = () => commit({ ...design, gap: +b.dataset.gap })),
);
$("#help").onclick = () => $("dialog").showModal();

// During a stroke apply visual changes immediately and retain a single undo checkpoint.
function paint(i) {
  if (i === selected || design.tiles[i] === design.tiles[selected]) return;
  const tiles = design.tiles.slice();
  tiles[i] = tiles[selected];
  design = { ...design, tiles };
  drawTile(i);
}
board.onpointerdown = (e) => {
  if (!brush || !e.isPrimary || e.button !== 0) return;
  const b = e.target.closest(".tile");
  if (!b) return;
  b.setPointerCapture(e.pointerId);
  stroke = { before: design, id: e.pointerId, last: +b.dataset.i };
  paint(+b.dataset.i);
};
board.onpointermove = (e) => {
  if (!stroke || e.pointerId !== stroke.id) return;
  const b = document.elementFromPoint(e.clientX, e.clientY)?.closest(".tile");
  if (!b) {
    stroke.last = null;
    return;
  }
  const end = +b.dataset.i,
    start = stroke.last ?? end;
  const x = start % 6,
    y = Math.floor(start / 6);
  const dx = (end % 6) - x,
    dy = Math.floor(end / 6) - y;
  const steps = Math.max(1, Math.abs(dx), Math.abs(dy));
  for (let j = 1; j <= steps; j++) {
    const center = j / steps;
    paint(6 * Math.round(y + center * dy) + Math.round(x + center * dx));
  }
  stroke.last = end;
};
function endStroke(cancel) {
  if (!stroke) return;
  if (cancel) design = stroke.before;
  else if (JSON.stringify(design) !== JSON.stringify(stroke.before)) push(stroke.before);
  stroke = null;
  render();
}
board.onpointerup = (e) => {
  if (e.pointerId === stroke?.id) endStroke(false);
};
board.onpointercancel = board.onlostpointercapture = (e) => {
  if (e.pointerId === stroke?.id) endStroke(true);
};
window.addEventListener("blur", () => endStroke(true));
board.onclick = (e) => {
  const b = e.target.closest(".tile");
  if (!b) return;
  const i = +b.dataset.i;
  if (brush) {
    if (e.detail === 0) {
      stroke = { before: design };
      paint(i);
      endStroke(false);
    }
  } else {
    selected = i;
    render();
    tabStop(board, b);
  }
};
// One keyboard stop per control group. Focus in the canvas previews the next
// destination; activation is separate so a key press never stamps by accident.
function rove(el, columns, selectOnMove = false) {
  const options = buttons(el);
  el.addEventListener("focusin", (e) => {
    if (e.target.tagName === "BUTTON") tabStop(el, e.target);
  });
  el.addEventListener("keydown", (e) => {
    const index = options.indexOf(e.target);
    if (index < 0 || e.ctrlKey || e.metaKey || e.altKey) return;
    const direction = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns }[
      e.key
    ];
    let next;
    if (e.key === "Home") next = 0;
    else if (e.key === "End") next = options.length - 1;
    else if (direction) next = (index + direction + options.length) % options.length;
    else return;
    e.preventDefault();
    const b = options[next];
    b.focus();
    if (selectOnMove) b.click();
  });
}
tabStop(tools, $("#select"));
rove(tools, 1);
rove(board, 6);
tabStop($("#shapes"), $("#shapes [data-shape='8']"));
rove($("#shapes"), 3);
tabStop($("#colors"), $("#colors [data-color='0']"));
rove($("#colors"), 1);
rove($("#spacing"), 1, true);

let openMenu = null;
function closeMenu(returnFocus = true) {
  if (!openMenu) return;
  const { button, items } = openMenu;
  button.setAttribute("aria-expanded", "false");
  items.hidden = true;
  openMenu = null;
  if (returnFocus) button.focus();
}
function menu(trigger, choose) {
  const button = $(trigger),
    items = document.getElementById(button.getAttribute("aria-controls"));
  function open(last = false) {
    closeMenu(false);
    openMenu = { button, items };
    items.hidden = false;
    button.setAttribute("aria-expanded", "true");
    buttons(items)
      .at(last ? -1 : 0)
      .focus();
  }
  button.onclick = () => (items.hidden ? open() : closeMenu());
  button.onkeydown = (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      open(e.key === "ArrowUp");
    }
  };
  items.onkeydown = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      closeMenu();
    }
    if (e.key === "Tab") closeMenu();
  };
  buttons(items).forEach(
    (b) =>
      (b.onclick = () => {
        closeMenu();
        choose(b);
      }),
  );
  rove(items, 1);
}
document.addEventListener("pointerdown", (e) => {
  if (openMenu && !openMenu.button.parentElement.contains(e.target)) closeMenu(false);
});
menu("#theme", (b) => commit({ ...design, theme: +b.dataset.set }));
function download(blob, extension) {
  const anchor = document.createElement("a");
  anchor.href = URL.createObjectURL(blob);
  anchor.download = "palette-pattern." + extension;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(anchor.href), 3000);
  $("#hint").textContent = "已生成 " + extension.toUpperCase() + " 文件";
}
menu("#download", async (b) => {
  const blob = new Blob([artwork()], { type: "image/svg+xml;charset=utf-8" });
  if (b.dataset.type === "svg") return download(blob, "svg");
  const image = new Image();
  image.src = URL.createObjectURL(blob);
  try {
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = 1800;
    canvas.height = 1200;
    canvas.getContext("2d").drawImage(image, 0, 0);
    canvas.toBlob((file) => {
      if (file) download(file, "png");
      else $("#hint").textContent = "位图生成失败，试试 SVG 格式";
    });
  } catch {
    $("#hint").textContent = "位图生成失败，试试 SVG 格式";
  } finally {
    URL.revokeObjectURL(image.src);
  }
});
document.addEventListener("keydown", (e) => {
  if (openMenu || $("dialog").open || e.defaultPrevented || e.altKey || e.isComposing) return;
  if (stroke) {
    if (e.key === "Escape") endStroke(true);
    return;
  }
  if (e.key === "F6") {
    e.preventDefault();
    const destination = tools.contains(document.activeElement)
      ? proof
        ? $("#repeat")
        : board.querySelector('[tabindex="0"]')
      : tools.querySelector('[tabindex="0"]');
    destination.focus();
    return;
  }
  if (e.ctrlKey || e.metaKey) {
    if (e.key.toLowerCase() === "z") {
      e.preventDefault();
      (e.shiftKey ? $("#redo") : $("#undo")).click();
    }
    return;
  }
  if (e.key === "Escape") {
    tool(false);
    return;
  }
  const action = { r: "rotate", x: "invert", v: "select", b: "brush", s: "shuffle" }[
    e.key.toLowerCase()
  ];
  if (action && !e.repeat) {
    e.preventDefault();
    $("#" + action).click();
  }
});
render();
