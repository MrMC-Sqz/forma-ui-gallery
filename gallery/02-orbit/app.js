const $ = (selector) => document.querySelector(selector);
const paths = {
  cube: "M3 6l7-4 7 4v8l-7 4-7-4zM3 6l7 4 7-4M10 10v8",
  add: "M10 3v14M3 10h14",
  menu: "M2 4h16M2 10h16M2 16h16",
  board: "M3 3h14v14H3zM8 3v14m4-14v14",
  list: "M3 5h14M3 10h14M3 15h14",
  mine: "M3 17a7 6 0 0114 0M13.5 6a3.5 3.5 0 11-7 0 3.5 3.5 0 017 0",
  local: "M3 4h14v10H3zM8 17h4",
  urgent: "M4 17V3h12l-2 4 2 4H4",
  search: "M14 14l4 4M15 9a6 6 0 11-12 0 6 6 0 0112 0",
  all: "M10 2l8 4-8 4-8-4zM2 10l8 4 8-4M2 14l8 4 8-4",
  cycle: "M17 8a7 7 0 10-1 6M13 8h4V4",
  todo: "M18 10a8 8 0 11-16 0 8 8 0 0116 0",
  doing: "M18 10a8 8 0 11-16 0 8 8 0 0116 0M10 5a5 5 0 010 10z",
  done: "M18 10a8 8 0 11-16 0 8 8 0 0116 0M6 10l3 3 5-6",
};
function icon(name, color = "currentColor") {
  return `<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true" stroke="${color}" fill="none" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
}
document.querySelectorAll("[data-icon]").forEach((i) => (i.innerHTML = icon(i.dataset.icon)));
for (let n = 0; n < 54; n++) {
  const t = n / 53;
  $("#wave").insertAdjacentHTML(
    "beforeend",
    `<path fill="none" stroke="url(#tint)" stroke-opacity="${0.3 + t * 0.35}" stroke-width=".85" d="M0 ${196 - 48 * t} C 210 ${208 - 225 * t}, 390 ${105 + 215 * t}, 552 ${42 + 53 * t} S 718 ${114 + 84 * t}, 848 ${14 + 35 * t}"/>`,
  );
}

const stages = ["Todo", "In progress", "Done"],
  levels = ["Low", "Medium", "High"];
const team = ["Maya Lin", "Noah Kim", "Elena Park"],
  hues = ["#9987fa", "#ffa76b", "#77d2b7"];
const tags = ["Feature", "Design", "Bug", "Infrastructure"],
  colors = ["#9690fa", "#f1a6ea", "#fc787c", "#6bbff7"];
const issues = [
  [142, "Add usage chart to billing page", 0, 0, 0, 1],
  [139, "Polish command menu shortcuts", 0, 1, 1, 0],
  [133, "Fix stale session after sign out", 0, 2, 2, 2],
  [131, "Prepare sandbox fixtures", 0, 0, 3, 1],
  [141, "Redesign the API key manager", 1, 2, 1, 2],
  [140, "Stream build logs over SSE", 1, 0, 3, 1],
  [135, "Introduce workspace templates", 1, 1, 0, 1],
  [138, "Resolve webhook retry loop", 2, 1, 2, 2],
  [137, "Add keyboard focus indicators", 2, 2, 1, 0],
  [129, "Ship preview environments", 2, 0, 0, 2],
].map(([id, title, status, who, tag, priority]) => ({ id, title, status, who, tag, priority }));

const avatar = (i) =>
  `<span title="${team[i]}" class="avatar" style="--user:${hues[i]}">${team[i]
    .split(" ")
    .map((s) => s[0])
    .join("")}</span>`;
const dot = (i) => `<span class="dot" style="--label:${colors[i]}"></span>`;
const filters = [
  ["All issues", icon("all"), () => true],
  ["My issues", icon("mine"), (x) => x.who === 0],
  ["High priority", icon("urgent"), (x) => x.priority === 2],
  ...tags.map((name, i) => [name, dot(i), (x) => x.tag === i]),
  ...team.map((name, i) => [name, avatar(i), (x) => x.who === i]),
];
let active = 0,
  edited;
function card(x) {
  const bars = [0, 1, 2]
    .map(
      (i) =>
        `<rect x="${i * 5}" y="${9 - i * 4}" width="3" height="${4 + i * 4}" rx="1" fill="${i > x.priority ? "#4c4b60" : x.priority === 2 ? "#ffaf78" : "#bbbccc"}"/>`,
    )
    .join("");
  const escaped = x.title.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
  return `<button data-id="${x.id}" class="card">
    <span class="meta">PLT-${x.id}<svg width="14" height="14" role="img" aria-label="${levels[x.priority]} priority"><title>${levels[x.priority]} priority</title>${bars}</svg></span>
    <b>${escaped}</b>
    <span class="bottom"><span class="tag">${dot(x.tag)}${tags[x.tag]}</span>${avatar(x.who)}</span>
  </button>`;
}
function paint() {
  const query = $("#query").value.trim().toLowerCase();
  const visible = issues
    .filter(filters[active][2])
    .filter((x) =>
      `PLT-${x.id} ${x.title} ${team[x.who]} ${tags[x.tag]}`.toLowerCase().includes(query),
    );
  $("#heading").textContent = filters[active][0];
  $("#total").textContent = visible.length;
  $("#reset").hidden = !query && !active;
  $("progress").value = issues.filter((x) => x.status === 2).length / issues.length;
  $("#progress").textContent = Math.round($("progress").value * 100) + "% complete";
  const nav = filters.map(
    ([name, mark, filter], i) =>
      `<button data-filter="${i}" aria-pressed="${i === active}">${mark}${name}<span>${issues.filter(filter).length}</span></button>`,
  );
  $("#views").innerHTML = nav.slice(0, 3).join("");
  $("#labels").innerHTML = nav.slice(3, 7).join("");
  $("#members").innerHTML = nav.slice(7).join("");
  $("#board").innerHTML = stages
    .map((stage, i) => {
      const set = visible.filter((x) => x.status === i);
      return `<section><div class="head">${icon(["todo", "doing", "done"][i], ["#acaec4", "#f4ca70", "#a398ff"][i])} ${stage} <small>${set.length}</small><button data-add="${i}" aria-label="Create in ${stage}">${icon("add")}</button></div>${set.map(card).join("") || '<div class="empty">No matching issues</div>'}</section>`;
    })
    .join("");
}
function menu(open) {
  $("aside").classList.toggle("open", open);
  $("#menu").setAttribute("aria-expanded", open);
}
function filter(i) {
  active = i;
  $("#query").value = "";
  menu(false);
  paint();
}
document.addEventListener("pointerdown", (e) => {
  if (!e.target.closest("aside,#menu")) menu(false);
});
$("#query").oninput = paint;
$("#menu").onclick = () => menu(!$("aside").classList.contains("open"));
$("aside").onclick = (e) => {
  const b = e.target.closest("[data-filter]");
  if (b) filter(+b.dataset.filter);
};
$("#reset").onclick = () => filter(0);
$(".switch").onclick = (e) => {
  const button = e.target.closest("button");
  if (!button) return;
  $("#board").classList.toggle("list", button.dataset.mode === "list");
  document
    .querySelectorAll("[data-mode]")
    .forEach((b) => b.setAttribute("aria-pressed", b === button));
};

function edit(stage = 0, x) {
  edited = x;
  $("#dialog-title").textContent = x ? "Edit PLT-" + x.id : "New issue";
  $("#title").value = x?.title ?? "";
  [stages, team, tags, levels].forEach((values, i) => {
    const el = document.querySelectorAll("select")[i];
    el.innerHTML = values.map((v, j) => `<option value="${j}">${v}</option>`).join("");
    el.value = [x?.status ?? stage, x?.who ?? 0, x?.tag ?? 0, x?.priority ?? 1][i];
  });
  $("dialog").showModal();
}
$("#board").onclick = (e) => {
  const b = e.target.closest("button");
  if (b?.dataset.id)
    edit(
      0,
      issues.find((x) => x.id === +b.dataset.id),
    );
  if (b?.dataset.add) edit(+b.dataset.add);
};
$("#create").onclick = () => edit();
$("#cancel").onclick = () => $("dialog").close();
$("form").onsubmit = (e) => {
  e.preventDefault();
  const issue = edited ?? { id: Math.max(...issues.map((x) => x.id)) + 1 };
  Object.assign(issue, {
    title: $("#title").value.trim(),
    status: +$("#status").value,
    who: +$("#assignee").value,
    tag: +$("#tag").value,
    priority: +$("#priority").value,
  });
  if (!edited) issues.unshift(issue);
  $("dialog").close();
  filter(0);
  const saved = $('#board [data-id="' + issue.id + '"]');
  saved.focus({ preventScroll: true });
  saved.scrollIntoView({ block: "nearest" });
};
document.addEventListener("keydown", (e) => {
  if ($("dialog").open || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === "Escape") menu(false);
  if (e.key === "/" && e.target !== $("#query")) {
    e.preventDefault();
    $("#query").focus();
  }
});
paint();
