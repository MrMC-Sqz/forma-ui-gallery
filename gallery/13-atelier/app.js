const $ = (q) => document.querySelector(q);
const stage = $(".stage");
const sequence = $(".sequence");
const reader = $("#reader");
const dialog = $("dialog");
const chapters = [...document.querySelectorAll(".chapter")];
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
let frame = 0;

// Independent ranges share one normalized position. No clock or scroll locking.
function phase(p, from, to) {
  const t = Math.min(1, Math.max(0, (p - from) / (to - from)));
  return t * t * (3 - 2 * t);
}
function render() {
  frame = 0;
  // Read first. The outer section never scales or translates.
  const box = sequence.getBoundingClientRect();
  const height = $("#walden").offsetHeight;
  const positions = chapters.map((node) => node.getBoundingClientRect());
  const maxScroll = document.documentElement.scrollHeight - innerHeight;
  const p = Math.max(0, Math.min(1, -box.top / Math.max(1, box.height - height)));
  const chapter = positions.filter((pos) => pos.top <= height * 0.5).length + 1;
  const exit = reduce.matches ? 0 : phase(p, 0, 0.28);
  const open = reduce.matches ? 0 : phase(p, 0.035, 0.81);
  const read = reduce.matches ? 1 : phase(p, 0.55, 0.9);

  stage.style.setProperty("--exit", exit);
  stage.style.setProperty("--open", open);
  stage.style.setProperty("--read", read);
  // Avoid offscreen tab stops when the cover is pinned.
  $(".rail").inert = exit > 0.9;
  $(".first").inert = read < 0.1;
  reader.hidden = p < 0.22;
  $("#reader span").textContent = "0" + chapter + " / 03";
  reader.style.setProperty("--amount", Math.max(0, Math.min(1, scrollY / Math.max(1, maxScroll))));
  chapters.forEach((node, i) => {
    const pos = positions[i];
    const center = (pos.top + pos.height / 2 - height / 2) / ((height + pos.height) / 2);
    const distance = reduce.matches ? 0 : Math.max(-1, Math.min(1, center)) * -6;
    node.style.setProperty("--shift", distance + "%");
  });
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(render);
}
window.addEventListener("scroll", schedule, { passive: true });
window.addEventListener("resize", schedule);
window.addEventListener("pageshow", schedule);
reduce.addEventListener("change", schedule);
document.fonts.ready.then(schedule);
render();

document.querySelectorAll("[data-open]").forEach((button) => {
  button.onclick = () => {
    const showIndex = button.dataset.open === "index";
    $("#studio").hidden = showIndex;
    $("#index").hidden = !showIndex;
    $("#dialog-title").textContent = showIndex ? "Index" : "Studio";
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    $("#close").focus();
  };
});
$("#close").onclick = () => dialog.close();
dialog.querySelectorAll("a").forEach((a) => (a.onclick = () => dialog.close()));
