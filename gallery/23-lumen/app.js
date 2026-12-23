const photos = [
  [
    "moraine",
    "Moraine Lake",
    "Alberta, Canada",
    "Andrew Svk",
    "Turquoise lake framed by pine trees and snow-covered peaks",
  ],
  [
    "flakstad",
    "Flakstad",
    "Lofoten, Norway",
    "Ben Wicks",
    "A purple aurora reflected in the shallows",
  ],
  [
    "dunes",
    "Great Dunes",
    "Colorado, USA",
    "Simon Schwyter",
    "Curving dune ridges under a clear sky",
  ],
  ["coast", "Vík", "South Iceland", "Job Savelsberg", "White surf on a volcanic beach"],
  [
    "alps",
    "Dolomites",
    "South Tyrol, Italy",
    "Marek Piwnicki",
    "Last rays of sunlight across jagged limestone peaks",
  ],
  [
    "kvaloya",
    "Kvaløya",
    "Tromsø, Norway",
    "Stefan Szankowski",
    "Green northern lights sweeping over a fjord",
  ],
  [
    "oahu",
    "Oʻahu",
    "Hawaii, USA",
    "Austin Schmid",
    "Aerial view of a turquoise bay on the volcanic coast",
  ],
  [
    "canoe",
    "Valley of Ten Peaks",
    "Alberta, Canada",
    "Jacob Postuma",
    "A canoe framed by mountains and driftwood",
  ],
  [
    "lofoten",
    "Lofoten",
    "Nordland, Norway",
    "Jake Hinds",
    "Green and violet aurora over snowy peaks",
  ],
];
const $ = (s) => document.querySelector(s);
const album = $("#album"),
  viewer = $("#viewer"),
  chromeUI = $("#chrome"),
  frame = $("#picture"),
  photo = $("#photo");
const strip = $("#strip"),
  grid = $("#grid"),
  reduced = matchMedia("(prefers-reduced-motion: reduce)");
const favorites = new Set();
let current = 0,
  filtered = false,
  busy = false,
  drag = null;
const tiles = [],
  thumbs = [];
const available = () => photos.map((_, i) => i).filter((i) => !filtered || favorites.has(i));
function refreshGrid() {
  const ids = available();
  $("#count").textContent = ids.length + (ids.length === 1 ? " photo" : " photos");
  $("#empty").hidden = !!ids.length;
  $("#all").setAttribute("aria-pressed", !filtered);
  $("#faves").setAttribute("aria-pressed", filtered);
  photos.forEach((_, i) => {
    tiles[i].hidden = thumbs[i].hidden = !ids.includes(i);
    tiles[i].querySelector("svg").style.display = favorites.has(i) ? "" : "none";
  });
}
for (const [i, [file, name]] of photos.entries()) {
  const tile = document.createElement("button");
  tile.innerHTML = '<img alt="" draggable="false" src="' + file + '.webp">';
  tile.setAttribute("aria-label", name);
  const thumb = tile.cloneNode(true);
  tile.insertAdjacentHTML("beforeend", '<svg aria-hidden="true"><use href="#love"/></svg>');
  tile.onclick = () => transition(i, true);
  thumb.onclick = () => change(i);
  grid.append(tile);
  strip.append(thumb);
  tiles.push(tile);
  thumbs.push(thumb);
}
function info(on) {
  $("#info").setAttribute("aria-expanded", on);
  $("#detail").hidden = !on;
  if (on && !reduced.matches)
    $("#detail").animate(
      [
        { transform: "translateY(-14px) scale(.94)", opacity: 0 },
        { transform: "none", opacity: 1 },
      ],
      { duration: 220, easing: "ease-out" },
    );
}
function toggleTools(hide) {
  info(false);
  chromeUI.inert = hide;
  chromeUI.classList.toggle("quiet", hide);
}
function update() {
  const [file, name, region, artist, description] = photos[current],
    ids = available();
  photo.src = file + ".webp";
  photo.alt = description;
  $("h2").textContent = name;
  $("#region").textContent = region;
  $("#artist").textContent = artist;
  $("#location").textContent = name + " · " + region;
  const img = tiles[current].querySelector("img");
  const size = () => {
    $("#size").textContent = img.naturalWidth + " × " + img.naturalHeight + " px · WebP";
  };
  if (img.complete) size();
  else
    img.addEventListener(
      "load",
      () => {
        if (tiles[current].contains(img)) size();
      },
      { once: true },
    );
  $("#open-file").href = photo.src;
  $("#position").textContent = ids.indexOf(current) + 1 + " of " + ids.length;
  $("#heart").setAttribute("aria-pressed", favorites.has(current));
  $("#prev").disabled = $("#next").disabled = ids.length < 2;
  thumbs.forEach((b, n) => b.setAttribute("aria-current", n === current));
  center();
}
function center() {
  const b = thumbs[current];
  strip.scrollLeft = b.offsetLeft + (b.offsetWidth - strip.clientWidth) / 2;
}
strip.ontransitionend = (e) => {
  if (e.propertyName === "width") center();
};
function neighbor(delta) {
  const ids = available();
  return ids[(ids.indexOf(current) + delta + ids.length) % ids.length];
}
function change(i, direction = Math.sign(i - current), startX = 0) {
  if (i === current || busy || drag) return;
  const old = photo.cloneNode();
  old.removeAttribute("id");
  old.setAttribute("aria-hidden", "true");
  photo.getAnimations().forEach((a) => a.cancel());
  current = i;
  update();
  if (reduced.matches) return;
  frame.querySelectorAll("img:not(#photo)").forEach((el) => el.remove());
  frame.prepend(old);
  const timing = { duration: 340, easing: "cubic-bezier(.22,.72,.2,1)" };
  old.animate(
    [
      { transform: "translateX(" + startX + "px)" },
      { transform: "translateX(" + -direction * 100 + "%)" },
    ],
    timing,
  ).onfinish = () => old.remove();
  photo.animate(
    [
      { transform: "translateX(" + (direction * innerWidth + startX) + "px)" },
      { transform: "none" },
    ],
    timing,
  );
}
// Animate the crop rectangle itself. The full-size image stays on the same focal point.
async function transition(i, opening) {
  if (busy || drag) return;
  busy = true;
  current = i;
  refreshGrid();
  const target = tiles[i];
  if (!opening) target.scrollIntoView({ block: "nearest", behavior: "instant" });
  const rect = target.getBoundingClientRect();
  const from = {
    inset:
      rect.top +
      "px " +
      (innerWidth - rect.right) +
      "px " +
      (innerHeight - rect.bottom) +
      "px " +
      rect.left +
      "px",
    borderRadius: getComputedStyle(target).borderRadius,
  };
  const to = { inset: "0px", borderRadius: "0px" };
  album.inert = true;
  viewer.hidden = false;
  toggleTools(false);
  update();
  frame.classList.remove("fit");
  $("#fit").setAttribute("aria-pressed", "false");
  $("#fit").title = "Fit entire photo";
  frame.querySelectorAll("img:not(#photo)").forEach((el) => el.remove());
  photo.getAnimations().forEach((a) => a.cancel());
  target.style.visibility = "hidden";
  if (!reduced.matches && frame.animate) {
    const timing = {
      duration: opening ? 480 : 410,
      easing: "cubic-bezier(.2,.76,.18,1)",
      fill: "both",
    };
    const motion = frame.animate(opening ? [from, to] : [to, from], timing);
    const controls = chromeUI.animate(
      opening
        ? [{ opacity: 0 }, { opacity: 0, offset: 0.45 }, { opacity: 1 }]
        : [{ opacity: 1 }, { opacity: 0, offset: 0.32 }, { opacity: 0 }],
      timing,
    );
    await motion.finished.catch(() => {});
    motion.cancel();
    controls.cancel();
  }
  viewer.hidden = !opening;
  album.inert = opening;
  target.style.visibility = "";
  busy = false;
  (opening ? $("#library") : target).focus({ preventScroll: true });
  center();
}
$("#library").onclick = () => transition(current, false);
$("#prev").onclick = () => change(neighbor(-1), -1);
$("#next").onclick = () => change(neighbor(1), 1);
$("#info").onclick = () => info($("#detail").hidden);
$("#fit").onclick = () => {
  const fitted = frame.classList.toggle("fit");
  $("#fit").setAttribute("aria-pressed", fitted);
  $("#fit").title = fitted ? "Fill viewer" : "Fit entire photo";
};
$("#heart").onclick = () => {
  if (busy) return;
  const next = neighbor(1);
  if (favorites.has(current)) favorites.delete(current);
  else favorites.add(current);
  if (!reduced.matches)
    $("#heart svg").animate(
      [{ transform: "scale(.78)" }, { transform: "scale(1.24)" }, { transform: "none" }],
      { duration: 300 },
    );
  if (filtered && !favorites.size) filtered = false;
  refreshGrid();
  if (filtered && !favorites.has(current)) change(next, 1);
  else update();
};
$("#all").onclick = () => {
  filtered = false;
  refreshGrid();
};
$("#faves").onclick = () => {
  filtered = true;
  refreshGrid();
};
frame.onpointerdown = (e) => {
  if (busy || drag || e.button !== 0) return;
  drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
  frame.setPointerCapture(e.pointerId);
};
frame.onpointermove = (e) => {
  if (!drag || e.pointerId !== drag.id || reduced.matches) return;
  const x = e.clientX - drag.x,
    y = e.clientY - drag.y;
  if (available().length < 2) return;
  if (Math.abs(x) > 8 && Math.abs(x) > Math.abs(y)) {
    const dir = x < 0 ? 1 : -1;
    if (drag.direction !== dir) {
      drag.direction = dir;
      frame.querySelectorAll("img:not(#photo)").forEach((el) => el.remove());
      photo.getAnimations().forEach((a) => a.cancel());
      const ghost = photo.cloneNode();
      ghost.removeAttribute("id");
      ghost.setAttribute("aria-hidden", "true");
      ghost.src = photos[neighbor(dir)][0] + ".webp";
      frame.prepend(ghost);
      drag.ghost = ghost;
    }
    drag.offset = x * 0.82;
    photo.style.transform = "translateX(" + drag.offset + "px)";
    drag.ghost.style.transform = "translateX(" + (dir * innerWidth + drag.offset) + "px)";
  }
};
frame.onpointerup = (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const x = e.clientX - drag.x,
    y = e.clientY - drag.y;
  const offset = drag.offset || 0;
  drag.ghost?.remove();
  drag = null;
  photo.style.transform = "";
  if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y)) {
    const dir = x < 0 ? 1 : -1;
    change(neighbor(dir), dir, offset);
  } else if (y > 70 && y > Math.abs(x)) transition(current, false);
  else if (Math.hypot(x, y) < 10) {
    if (!$("#detail").hidden) info(false);
    else toggleTools(!chromeUI.inert);
  }
};
frame.onlostpointercapture = () => {
  drag?.ghost?.remove();
  drag = null;
  photo.style.transform = "";
};
document.onkeydown = (e) => {
  if (viewer.hidden || busy || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === "Escape") {
    if (!$("#detail").hidden) info(false);
    else if (chromeUI.inert) toggleTools(false);
    else transition(current, false);
  }
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    const dir = e.key === "ArrowLeft" ? -1 : 1;
    change(neighbor(dir), dir);
  }
  if (e.key === "Tab" && chromeUI.inert) toggleTools(false);
};
document.querySelectorAll(".glass").forEach((el) => {
  el.onpointermove = (e) => {
    if (reduced.matches || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--x", e.clientX - r.left + "px");
    el.style.setProperty("--y", e.clientY - r.top + "px");
  };
});
window.addEventListener("resize", center);
refreshGrid();
update();
