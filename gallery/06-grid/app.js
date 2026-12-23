const $ = (id) => document.getElementById(id);
const shows = [
  {
    title: "Shape\nof Sound",
    date: "14.03 — 02.07.2027",
    color: "#fa3f21",
    room: "Hall A",
    description:
      "How do you print a sound? A study of rhythm, repetition and movement in Swiss concert posters.",
    detail:
      "Three rooms trace the path from hand-cut stencils to digital print. At the listening station, compare each poster with a recording from its opening night.",
    art: "Black rings fan out diagonally across a vermilion field.",
  },
  {
    title: "Type\nin Transit",
    date: "26.04 — 19.08.2027",
    color: "#819bf8",
    room: "Hall B",
    description:
      "From platform clocks to street signs, a look at the letters that move people through the city.",
    detail:
      "Follow a line from the first pencil sketches to a full-scale platform sign. A test wall lets visitors compare letterforms from a distance.",
    art: "A series of dark diagonal stripes turns a corner on a blue background.",
  },
  {
    title: "A Few\nDegrees",
    date: "05.05 — 21.09.2027",
    color: "#f9c735",
    room: "Studio 3",
    description:
      "A collection of kinetic studies on the distance between perfect alignment and visible motion.",
    detail:
      "Trace the geometry of optical toys, spinning disks and early motion tests. The final room brings the same forms to life with three overhead projectors.",
    art: "A stack of rotating black squares on a yellow background.",
  },
];
let current = 0;
// Poster geometry is drawn in a fixed coordinate space and scales as one piece.
function poster(index) {
  const repeat = (n, shape) => Array.from({ length: n }, (_, i) => shape(i)).join("");
  if (index === 0)
    return repeat(28, (i) => {
      const x = 99 + i * 15.4,
        y = 498 - i * 14.8;
      return `<circle cx="${x}" cy="${y}" r="${107 + 4.5 * i}" stroke="#131311" stroke-width="11" fill="var(--accent)"/>`;
    });
  if (index === 1)
    return repeat(
      11,
      (i) => `<path d="M-20 ${-340 + i * 66}l320 320 320-320v32l-320 320-320-320z"/>`,
    );
  return repeat(
    22,
    (i) =>
      `<rect x="${i * 13}" y="${i * 13}" width="${600 - i * 26}" height="${600 - i * 26}" transform="rotate(${i * 7} 300 300)" stroke="#131311" stroke-width="14" fill="var(--accent)"/>`,
  );
}
function select(i) {
  current = (i + shows.length) % shows.length;
  const show = shows[current];
  document.body.style.setProperty("--accent", show.color);
  $("index").textContent = "0" + (current + 1) + " / 03";
  ["title", "date", "description"].forEach((key) => {
    $(key).textContent = show[key];
  });
  $("poster").innerHTML = poster(current);
  $("poster").setAttribute("aria-label", show.art);
  [...$("swatches").children].forEach((button, n) =>
    button.setAttribute("aria-pressed", String(n === current)),
  );
}
shows.forEach((show, i) => {
  const button = document.createElement("button");
  button.setAttribute("aria-label", show.title.replace("\n", " "));
  button.style.setProperty("--color", show.color);
  button.onclick = () => select(i);
  $("swatches").append(button);
});
$("next").onclick = () => select(current + 1);
$("prev").onclick = () => select(current - 1);
function display(title, content) {
  $("modal-title").textContent = title;
  $("info").innerHTML = content;
  document.querySelector("dialog").showModal();
}
$("programme").onclick = () => {
  display(
    "Exhibitions",
    shows.map((s) => `<button><b>${s.title} ↗</b>${s.date} · ${s.room}</button>`).join(""),
  );
  [...$("info").children].forEach((b, i) => {
    b.onclick = () => {
      select(i);
      $("close").click();
    };
  });
};
$("visit").onclick = () =>
  display(
    "Visit",
    "<p>Formraum · Museum of Design<br>Zürich, CH</p><p>Tue–Sun 10:00–18:00<br>Thu 10:00–20:00<br>Closed Mondays</p><p>All galleries are step-free. Admission is free on Thursdays after 17:00.</p><small>Fictional museum · Sample programme</small>",
  );
$("more").onclick = () => {
  const s = shows[current];
  display(
    s.title,
    `<strong>${s.date} · ${s.room}</strong><p>${s.detail}</p><p>CHF 12 · Under 18 free</p>`,
  );
};
$("close").onclick = () => document.querySelector("dialog").close();
document.onkeydown = (event) => {
  if (document.querySelector("dialog").open || event.altKey || event.ctrlKey || event.metaKey)
    return;
  if (event.key === "ArrowLeft") select(current - 1);
  if (event.key === "ArrowRight") select(current + 1);
};
select(0);
