const $ = (selector) => document.querySelector(selector);
const stage = $("#stage"),
  story = $("#story"),
  canvas = $("canvas"),
  sections = [...document.querySelectorAll("section")];
const reduce = matchMedia("(prefers-reduced-motion:reduce)");
let prefersStatic = reduce.matches;
let studio,
  live = false,
  failed = false,
  frame = 0,
  auto = 0,
  travel = 0,
  start = 0,
  width,
  height,
  state,
  prev = -1;
const rail = $("#rail"),
  panel = $("#panel"),
  play = $("#play"),
  inspect = $("#inspect"),
  scrub = $("#scrub");
chapters.forEach(({ name }, i) => {
  for (const el of [rail, $("#markers")]) {
    const button = document.createElement("button");
    button.setAttribute("aria-label", "跳到" + name);
    const span = document.createElement("span");
    span.textContent = name;
    button.append(span);
    if (el.id === "markers") button.style.left = chapters[i].at * 100 + "%";
    button.onclick = () => jump(i);
    el.append(button);
  }
});
function setPanel(open) {
  panel.hidden = !open;
  inspect.setAttribute("aria-expanded", open);
  if (open) {
    readout();
    scrub.focus({ preventScroll: true });
  } else if (live) inspect.focus({ preventScroll: true });
}
const tracks = [
  (s) => s.yaw / 380,
  (s) => s.separation.reduce((a, b) => a + b, 0) / 4,
  (s, last) => Math.log1p(s.zoom) / Math.log1p(last.zoom),
  (s) => Math.max(...s.caption.map((c) => c.opacity)),
];
function plot() {
  const samples = Array.from({ length: 201 }, (_, i) => frameAt(i / 200, width / height));
  document.querySelectorAll(".values span").forEach((el, k) => {
    const points = samples
      .map((s, i) => i + "," + (40 - 36 * tracks[k](s, samples[samples.length - 1])).toFixed(2))
      .join(" ");
    el.querySelector("svg")?.remove();
    el.insertAdjacentHTML(
      "beforeend",
      '<svg aria-hidden="true" viewBox="0 0 200 44" preserveAspectRatio="none"><polyline points="' +
        points +
        '"/><line y2="44"/></svg>',
    );
  });
}
function readout() {
  const s = state;
  for (const line of document.querySelectorAll(".values line"))
    line.setAttribute("transform", "translate(" + s.p * 200 + ",0)");
  scrub.value = Math.round(s.p * 1000);
  $("#progress").textContent = (s.p * 100).toFixed(1) + "%";
  scrub.setAttribute("aria-valuetext", $("#progress").textContent);
  $("#yaw").textContent = s.yaw.toFixed(1) + "°";
  $("#zoom").textContent = s.zoom.toFixed(2) + "×";
  $("#gap").textContent = Math.round(s.separation.reduce((a, b) => a + b, 0) * 25) + "%";
  $("#alpha").textContent = Math.round(100 * Math.max(...s.caption.map((c) => c.opacity))) + "%";
}
function measure() {
  if (!live) return;
  const rect = story.getBoundingClientRect();
  start = rect.top + scrollY;
  height = stage.clientHeight;
  width = stage.clientWidth;
  travel = Math.max(1, rect.height - height);
  studio.resize();
  plot();
  prev = -1;
  render();
}
function render() {
  if (!live) return;
  const p = clamp((scrollY - start) / travel);
  if (p === prev) return;
  prev = p;
  const s = (state = frameAt(p, width / height));
  if (s.modelOpacity > 0) studio.draw(s);
  canvas.style.opacity = s.modelOpacity;
  $("#sky").style.opacity = 1 - 0.55 * s.focus;
  const picture = $("#picture");
  stage.style.setProperty("--shade", s.shade);
  stage.style.setProperty("--top-shadow", ease(0.53, 0.63, p) * (1 - ease(0.91, 0.96, p)));
  picture.style.opacity = ease(0.819, 0.872, p);
  picture.style.clipPath = "circle(" + (height / s.span) * 0.445 + "px at 50% 50%)";
  $("#shading").style.opacity = s.flood;
  sections.forEach((el, i) => {
    const { opacity, offset } = s.caption[i];
    el.style.opacity = opacity;
    el.style.transform = "translateY(" + offset + "px)";
    el.inert = opacity < 0.25;
  });
  for (const el of [rail, $("#markers")]) {
    [...el.children].forEach((b, i) => b.setAttribute("aria-current", s.index === i));
  }
  $("#down").hidden = p > 0.047;
  if (!panel.hidden) readout();
  if (p >= 1 && auto) stop();
}
function request() {
  if (!frame && live)
    frame = requestAnimationFrame(() => {
      frame = 0;
      render();
    });
}
function go(p) {
  window.scrollTo({ top: start + travel * clamp(p), behavior: "instant" });
  render();
}
function jump(i) {
  stop();
  if (live) go(chapters[i].at);
  else if (i === 0) window.scrollTo({ top: 0, behavior: "instant" });
}
function stop() {
  if (!auto) return;
  cancelAnimationFrame(auto);
  auto = 0;
  play.querySelector("span").textContent = "播放";
  play.querySelector("path").setAttribute("d", "M5 3 17 10 5 17Z");
}
function begin() {
  if (auto) {
    stop();
    return;
  }
  const from = state.p >= 0.999 ? 0 : state.p;
  const began = performance.now();
  play.querySelector("span").textContent = "暂停";
  play.querySelector("path").setAttribute("d", "M5 3H9V17H5ZM12 3H16V17H12Z");
  function tick(t) {
    const next = from + Math.max(0, t - began) / 18500;
    go(next);
    if (next < 1 && auto) auto = requestAnimationFrame(tick);
    else stop();
  }
  auto = requestAnimationFrame(tick);
}
let initialized = false;
function mode() {
  const oldIndex = !initialized
    ? 0
    : live
      ? state?.index
      : sections.findIndex((el) => el.getBoundingClientRect().bottom > innerHeight * 0.48);
  initialized = true;
  stop();
  live = !prefersStatic && !failed;
  document.documentElement.classList.toggle("run", live);
  if (live && !studio) {
    try {
      if (canvas.getContext("webgl2", { alpha: true, antialias: true }))
        studio = buildCamera(canvas);
    } catch (err) {
      console.warn("静态图文模式", err);
    }
    if (!studio) {
      failed = true;
      live = false;
      document.documentElement.classList.remove("run");
    }
  }
  $("#actions").hidden = rail.hidden = $("#down").hidden = $("#plain").hidden = !live;
  $("#enable").hidden = live || failed;
  if (live) {
    measure();
    if (oldIndex > 0 && oldIndex < sections.length) jump(oldIndex);
  } else {
    setPanel(false);
    for (const el of sections) {
      el.removeAttribute("style");
      el.inert = false;
    }
    if (oldIndex > 0) sections[oldIndex].scrollIntoView({ block: "center", behavior: "instant" });
  }
}
play.onclick = begin;
$("#down").onclick = () => jump(1);
$("#top").onclick = $("#again").onclick = () => {
  jump(0);
  $(".brand").focus({ preventScroll: true });
};
$(".brand").onclick = (e) => {
  e.preventDefault();
  jump(0);
};
inspect.onclick = () => setPanel(panel.hidden);
$("#close").onclick = () => setPanel(false);
scrub.oninput = () => {
  stop();
  go(Number(scrub.value) / 1000);
};
addEventListener("scroll", request, { passive: true });
addEventListener("wheel", stop, { passive: true });
addEventListener(
  "touchstart",
  (e) => {
    if (!play.contains(e.target)) stop();
  },
  { passive: true },
);
addEventListener(
  "pointerdown",
  (e) => {
    if (!play.contains(e.target)) stop();
  },
  { passive: true },
);
addEventListener("keydown", (e) => {
  if (!live || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === "Escape" && !panel.hidden) setPanel(false);
  if (e.target === play && (e.key === " " || e.key === "Enter")) return;
  if (
    ["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " ", "Escape", "Tab"].includes(
      e.key,
    )
  )
    stop();
  if (e.target !== scrub && ["ArrowLeft", "ArrowRight"].includes(e.key)) {
    e.preventDefault();
    jump(
      Math.min(chapters.length - 1, Math.max(0, state.index + (e.key === "ArrowRight" ? 1 : -1))),
    );
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
});
$("#enable").onclick = () => {
  prefersStatic = false;
  mode();
  jump(0);
};
$("#plain").onclick = () => {
  prefersStatic = true;
  mode();
  jump(0);
};
reduce.addEventListener("change", () => {
  prefersStatic = reduce.matches;
  mode();
});
window.addEventListener("lostmodel", () => {
  failed = true;
  mode();
});
new ResizeObserver(measure).observe(stage);
mode();
