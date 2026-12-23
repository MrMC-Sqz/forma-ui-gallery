const scenes = [
  [
    "Dolomites",
    "South Tyrol, Italy",
    "Marek Piwnicki",
    "Just before dusk the limestone turns the colour of a struck match. In the meadow below, a bell shakes and stops. Farther along the ridge the dark has already arrived. For a minute there are two evenings on the same mountain.",
  ],
  [
    "Vík",
    "Southern Iceland",
    "Job Savelsberg",
    "From the headland, the beach looks like the edge of a sheet of paper. A wave paints a line in white. By the time it reaches the far edge of the bay, another hand has drawn over it.",
  ],
  [
    "Great Dunes",
    "Colorado, USA",
    "Simon Schwyter",
    "We followed the ridge because it looked the shortest way across. From the crest, a second ridge rose from the first. Our tracks were already filling with sand when the last person reached the top.",
  ],
];
const $ = (selector) => document.querySelector(selector);
const photos = [...document.querySelectorAll(".scenes img")];
const tabs = [...document.querySelectorAll("nav button")];
const modal = $("dialog");
let current = 0;
function select(index) {
  current = (index + scenes.length) % scenes.length;
  const [title, region] = scenes[current];
  $("h1").textContent = title;
  $("h1").classList.toggle("long", title.length > 10);
  $("#region").textContent = region;
  $(".count b").textContent = String(current + 1).padStart(2, "0");
  $(".count").style.setProperty("--progress", ((current + 1) * 100) / scenes.length + "%");
  photos.forEach((photo, i) => {
    photo.classList.toggle("active", i === current);
    photo.setAttribute("aria-hidden", i !== current);
    tabs[i].setAttribute("aria-current", i === current);
  });
}
tabs.forEach((tab, i) => (tab.onclick = () => select(i)));
$("#next").onclick = () => select(current + 1);
$("#prev").onclick = () => select(current - 1);
document.addEventListener("keydown", (event) => {
  if (modal.open || event.metaKey || event.altKey) return;
  if (event.key === "ArrowRight") select(current + 1);
  if (event.key === "ArrowLeft") select(current - 1);
});
let start;
$("main").onpointerdown = (e) => {
  start = e.isPrimary ? [e.clientX, e.clientY] : null;
};
$("main").onpointerup = (e) => {
  if (!start || !e.isPrimary) return;
  const dx = e.clientX - start[0],
    dy = e.clientY - start[1];
  if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.4)) select(current - Math.sign(dx));
  start = null;
};
$("#read").onclick = () => {
  const [title, , author, note] = scenes[current];
  $("h2").textContent = title;
  $("section").innerHTML =
    "<p>" + note + "</p><small>PHOTOGRAPH BY " + author.toUpperCase() + "</small>";
  modal.showModal();
};
$("#index").onclick = () => {
  $("h2").textContent = "Landscapes";
  $("section").replaceChildren(
    ...scenes.map(([title], i) => {
      const btn = document.createElement("button");
      btn.className = "row";
      btn.innerHTML =
        '<img alt="" src="' +
        photos[i].getAttribute("src") +
        '">' +
        title +
        "<em>0" +
        (i + 1) +
        "</em>";
      btn.onclick = () => {
        select(i);
        modal.close();
      };
      return btn;
    }),
  );
  modal.showModal();
};
select(0);
