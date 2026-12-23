const $ = (id) => document.getElementById(id);
const compact = matchMedia("(max-width:850px)");
const apps = [
  ["view", "Postcards", "Postcards.exe"],
  ["note", "Letter", "Letter.txt"],
  ["paint", "Colors", "Desktop colors"],
  ["about", "About", "About this desk"],
];
function icon(type) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  canvas.setAttribute("aria-hidden", "true");
  const ctx = canvas.getContext("2d");
  const ink = "#161434",
    paper = "#fffdf0";
  const r = (x, y, w, h, c = ink) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  };
  const box = (x, y, w, h, c) => {
    r(x, y, w, h);
    r(x + 1, y + 1, w - 2, h - 2, c);
  };
  if (type === "view") {
    box(0, 2, 20, 16, paper);
    r(2, 4, 16, 11, "#61beff");
    r(12, 5, 3, 3, "#ffe06c");
    for (let i = 0; i < 16; i++) {
      const h = Math.max(8 - Math.abs(i - 5), 5 - Math.abs(i - 13));
      r(i + 2, 15 - h, 1, h, i < 6 ? "#81df6b" : "#238365");
      if (h > 6) r(i + 2, 15 - h, 1, h - 6, paper);
    }
  } else if (type === "note") {
    box(2, 1, 14, 18, paper);
    for (let y = 5; y <= 14; y += 3) r(5, y, 8, 1, "#6192e1");
    for (let i = 0; i < 10; i++) {
      r(6 + i, 16 - i, 4, 3);
      r(7 + i, 16 - i, 2, 2, "#ffc233");
    }
    box(15, 6, 4, 4, "#ff8585");
  } else if (type === "paint") {
    ["#fd8087", "#ffc44b", "#6192ff", "#85e1a2"].forEach((color, i) => {
      box(1 + (i % 2) * 9, 1 + Math.floor(i / 2) * 9, 10, 10, color);
      r(2 + (i % 2) * 9, 2 + Math.floor(i / 2) * 9, 7, 1, paper);
    });
  } else {
    for (let i = 1; i < 19; i++) {
      const d = Math.round(Math.sqrt(81 - (i - 10) ** 2));
      r(10 - d, i, 2 * d + 1, 1);
      r(11 - d, i, 2 * d - 1, 1, "#454ed4");
    }
    r(9, 4, 3, 3, paper);
    r(8, 9, 4, 2, paper);
    r(9, 9, 3, 7, paper);
    r(7, 15, 7, 1, paper);
  }
  return canvas;
}
function action(label, onClick) {
  const button = document.createElement("button");
  button.setAttribute("aria-label", label);
  button.onclick = onClick;
  return button;
}
let order = [];
function bring(id, scroll = false) {
  order = order.filter((key) => key !== id);
  order.push(id);
  $(id).hidden = false;
  $("task-" + id).hidden = false;
  sync();
  if (scroll && compact.matches) $(id).scrollIntoView({ block: "center" });
}
function sync() {
  for (const [key] of apps) {
    const active = key === order.at(-1);
    $(key).classList.toggle("active", active);
    $(key).style.zIndex = order.indexOf(key) + 1;
    $("task-" + key).setAttribute("aria-pressed", String(active));
  }
}
function hide(id, close) {
  order = order.filter((key) => key !== id);
  $(id).hidden = true;
  $("task-" + id).hidden = close;
  sync();
}
function drag(win, bar) {
  let offset;
  bar.onpointerdown = (e) => {
    if (compact.matches || e.target.closest("button") || e.button !== 0) return;
    const rect = win.getBoundingClientRect();
    offset = [e.clientX - rect.left, e.clientY - rect.top];
    bar.setPointerCapture(e.pointerId);
  };
  bar.onpointermove = (e) => {
    if (!offset || !bar.hasPointerCapture(e.pointerId)) return;
    const bounds = win.parentElement.getBoundingClientRect();
    win.style.left =
      Math.max(0, Math.min(bounds.width - win.offsetWidth, e.clientX - offset[0] - bounds.left)) +
      "px";
    win.style.top =
      Math.max(0, Math.min(bounds.height - win.offsetHeight, e.clientY - offset[1] - bounds.top)) +
      "px";
  };
  bar.onlostpointercapture = () => {
    offset = null;
  };
}
function toggleMenu(open) {
  $("menu").hidden = !open;
  $("desk").setAttribute("aria-expanded", String(open));
}
for (const [id, label, title] of apps) {
  for (const area of ["shortcuts", "menu", "tasks"]) {
    const button = action(label, () => {
      toggleMenu(false);
      if (area === "tasks" && order.at(-1) === id && !compact.matches) hide(id, false);
      else bring(id, true);
    });
    const name = document.createElement("span");
    name.textContent = label;
    button.append(icon(id), name);
    if (area === "tasks") {
      button.id = "task-" + id;
      button.hidden = $(id).hidden;
    }
    $(area).append(button);
  }
  const win = $(id),
    bar = document.createElement("header");
  const heading = document.createElement("span");
  heading.textContent = title;
  const mini = action("Minimize " + label, () => hide(id, false));
  const close = action("Close " + label, () => hide(id, true));
  mini.textContent = "−";
  close.textContent = "×";
  bar.append(icon(id), heading, mini, close);
  win.prepend(bar);
  win.onpointerdown = () => bring(id);
  win.onfocusin = () => bring(id);
  drag(win, bar);
}
$("desk").prepend(icon("paint"));
$("desk").onclick = () => toggleMenu($("menu").hidden);
$("ok").onclick = () => hide("about", true);
document.addEventListener("pointerdown", (e) => {
  if (!e.target.closest("#menu,#desk")) toggleMenu(false);
});
document.onkeydown = (e) => {
  if (e.key === "Escape") toggleMenu(false);
};
window.addEventListener("resize", () =>
  apps.forEach(([id]) => {
    $(id).style.left = $(id).style.top = "";
  }),
);
function tick() {
  document.querySelector("time").textContent = new Date().toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
}
tick();
setInterval(tick, 15000);
const palette = {
  Lagoon: "#177f80",
  Marine: "#265694",
  Violet: "#625295",
  Rose: "#b35a80",
  Slate: "#434658",
  Forest: "#31654d",
};
for (const [label, color] of Object.entries(palette)) {
  const b = action(label, () => {
    document.body.style.setProperty("--wall", color);
    document
      .querySelectorAll(".swatches button")
      .forEach((el) => el.setAttribute("aria-pressed", String(el === b)));
  });
  b.style.setProperty("--swatch", color);
  b.setAttribute("aria-pressed", String(label === "Lagoon"));
  document.querySelector(".swatches").append(b);
}
const note = document.querySelector("textarea");
note.oninput = () => {
  $("chars").textContent = note.value.length + " chars";
  $("export").href = "data:text/plain;charset=utf-8," + encodeURIComponent(note.value);
};
note.oninput();
const names = ["Sunset", "Noon", "Midnight"];
let scene = 0;
function render(i) {
  scene = (i + names.length) % names.length;
  drawBay(scene);
  const name = names[scene];
  $("file").textContent = "Coastal line / " + name;
  $("page").textContent = scene + 1 + " of 3";
  const pic = document.querySelector(".viewer canvas");
  pic.setAttribute("aria-label", "Train crossing a coastal bay · " + name);
  $("save").download = name + ".png";
  $("save").href = pic.toDataURL();
}
$("next").onclick = () => render(scene + 1);
$("prev").onclick = () => render(scene - 1);
render(0);
["paint", "view", "note"].forEach((id) => bring(id));
