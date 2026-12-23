const $ = (q) => document.querySelector(q);
const art = $("#art"),
  reduce = matchMedia("(prefers-reduced-motion: reduce)");
const studies = [
  {
    name: "Trefoil",
    note: "One continuous strand, crossing itself three times. A knot held together by light.",
    angles: [-0.24, -0.19, -0.08],
    accent: "#94a5ff",
    halo: "#253b9848",
    colors: [
      [7, 10, 34],
      [26, 40, 157],
      [53, 85, 255],
      [130, 178, 255],
      [236, 248, 255],
    ],
  },
  {
    name: "Möbius",
    note: "A half turn joins the ends of a ribbon. Follow either edge and arrive at the other.",
    angles: [-0.57, 0.86, 0.29],
    accent: "#ffad76",
    halo: "#9d391a4c",
    colors: [
      [30, 10, 12],
      [120, 24, 10],
      [248, 79, 19],
      [255, 161, 85],
      [255, 245, 195],
    ],
  },
  {
    name: "Bloom",
    note: "Five folds circle an empty center. A scalloped profile opens as the surface turns.",
    angles: [0.34, 0.15, -0.18],
    accent: "#ff9be6",
    halo: "#92216b45",
    colors: [
      [28, 8, 39],
      [91, 25, 138],
      [218, 48, 190],
      [255, 144, 219],
      [255, 239, 255],
    ],
  },
];
const meshes = studies.map((_, i) => model(i));
const draw = renderer(art, 304);
let index = 0,
  angles,
  playing = !reduce.matches,
  dotted = true;
let drag = null,
  raf = 0,
  last = 0;
function repaint() {
  draw(meshes[index], ...angles, studies[index].colors, dotted);
}
function refresh() {
  if (raf) cancelAnimationFrame(raf);
  raf = last = 0;
  if (playing && !drag && !document.hidden && !$("dialog").open) raf = requestAnimationFrame(step);
}
function step(time) {
  if (!last) last = time;
  if (time - last >= 1000 / 30 - 0.6) {
    const dt = Math.min(0.07, (time - last) / 1000);
    last = time;
    angles[0] += dt * 0.17;
    angles[2] += dt * 0.065;
    repaint();
  }
  raf = requestAnimationFrame(step);
}
function playback(enabled) {
  playing = enabled;
  const label = playing ? "Pause rotation" : "Play rotation";
  $("#play").setAttribute("aria-label", label);
  $("#play").title = label;
  $("#play").innerHTML =
    '<svg aria-hidden="true" viewBox="0 0 22 22"><path d="' +
    (playing ? "M5 3h4v16H5zm8 0h4v16h-4z" : "M5 2l15 9-15 9z") +
    '"/></svg>';
  refresh();
}
function reset() {
  angles = [...studies[index].angles];
  repaint();
  refresh();
}
function choose(i) {
  index = i;
  const item = studies[i];
  document.body.style.setProperty("--accent", item.accent);
  document.body.style.setProperty("--halo", item.halo);
  $("#number").textContent = "0" + (i + 1);
  $("h1").textContent = item.name;
  $("#note").textContent = item.note;
  art.setAttribute("aria-label", item.name + " sculpture. Drag or use arrow keys to rotate.");
  [...$("nav").children].forEach((btn, n) => btn.setAttribute("aria-pressed", String(n === i)));
  reset();
}
studies.forEach((item, i) => {
  const button = document.createElement("button");
  const thumb = document.createElement("canvas");
  thumb.setAttribute("aria-hidden", "true");
  renderer(thumb, 96)(meshes[i], ...item.angles, item.colors, false);
  button.append(thumb, item.name);
  button.onclick = () => choose(i);
  $("nav").append(button);
});
function finish(on) {
  dotted = on;
  $("#dots").setAttribute("aria-pressed", String(on));
  $("#smooth").setAttribute("aria-pressed", String(!on));
  art.classList.toggle("smooth", !on);
  repaint();
}
art.onpointerdown = (e) => {
  if (drag || e.button !== 0) return;
  art.setPointerCapture(e.pointerId);
  drag = {
    x: e.clientX,
    y: e.clientY,
    id: e.pointerId,
    yaw: angles[0],
    pitch: angles[1],
    scale: 4 / art.clientWidth,
  };
  // Manual rotation locks the view, so Save PNG always captures the chosen angle.
  playback(false);
};
art.onpointermove = (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  angles[0] = drag.yaw + (e.clientX - drag.x) * drag.scale;
  angles[1] = drag.pitch - (e.clientY - drag.y) * drag.scale;
  repaint();
};
art.onlostpointercapture = () => {
  drag = null;
  refresh();
};
art.onkeydown = (e) => {
  const move = {
    ArrowLeft: [-0.13, 0],
    ArrowRight: [0.13, 0],
    ArrowDown: [0, -0.13],
    ArrowUp: [0, 0.13],
  }[e.key];
  if (move) {
    e.preventDefault();
    playback(false);
    angles[0] += move[0];
    angles[1] += move[1];
    repaint();
  }
};
$("#play").onclick = () => playback(!playing);
$("#dots").onclick = () => finish(true);
$("#smooth").onclick = () => finish(false);
$("#reset").onclick = reset;
$("#about").onclick = () => {
  $("dialog").showModal();
  refresh();
};
$("#close").onclick = () => $("dialog").close();
$("dialog").onclose = refresh;
$("#save").onclick = () => {
  const output = document.createElement("canvas");
  output.width = output.height = 1216;
  const ctx = output.getContext("2d");
  ctx.imageSmoothingEnabled = !dotted;
  ctx.drawImage(art, 0, 0, 1216, 1216);
  const file = document.createElement("a");
  file.download =
    "phaseform-" + studies[index].name + "-" + (dotted ? "dither" : "smooth") + ".png";
  file.href = output.toDataURL("image/png");
  file.click();
};
const compact = matchMedia("(max-width:590px)");
function placeReset() {
  $(compact.matches ? ".controls" : "footer").append($("#reset"));
}
compact.addEventListener("change", placeReset);
reduce.addEventListener("change", () => {
  if (reduce.matches) playback(false);
});
document.addEventListener("visibilitychange", refresh);
placeReset();
choose(0);
playback(playing);
