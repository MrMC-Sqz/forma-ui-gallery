const $ = (s) => document.querySelector(s);
const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const calendars = ["Focus", "Meetings", "Personal", "Planning"];
const small = matchMedia("(max-width:660px)");
const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const ease = "cubic-bezier(.2,.82,.2,1)";
const paths = {
  menu: "M3 5h18M3 12h18M3 19h18",
  x: "M5 5l14 14M5 19L19 5",
  plus: "M12 3v18M3 12h18",
  check: "M4 12l5 5L20 6",
  back: "M8 4L3 9l5 5M4 9h10a6 5 0 0 1 0 10H9",
  drag: "M9 5v.1m6 0V5M9 12v.1m6 0V12M9 19v.1m6 0V19",
  calendar: "M4 5h16v15H4zM4 10h16M8 3v4m8-4v4",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l4 2",
  duration: "M6 3h12v2l-5 7 5 7v2H6v-2l5-7-5-7z",
  layers: "M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5",
  trash: "M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7M14 10v7",
};
function icon(name) {
  return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${name === "drag" ? 3 : 1.8}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
}
document.querySelectorAll("[data-icon]").forEach((n) => (n.innerHTML = icon(n.dataset.icon)));

const seq = (length, f) => Array.from({ length }, (_, i) => f(i)).join("");
const time = (n) => String(Math.floor(n)).padStart(2, "0") + (n % 1 ? ":30" : ":00");
const duration = (n) => (n % 1 ? Math.floor(n) + "h 30m" : n + "h");
const week = days.map((d, i) => `${d}, Sep ${14 + i}`);
const categories = calendars.map(() => true);
const hiddenDay = (d) => single && d !== day;
const agenda = () => small.matches && !single;
let day = 2,
  single = small.matches,
  drag = null,
  uid = 100;
let events = [
  ["Weekly planning", 0, 8.5, 1, 3],
  ["Design review", 0, 10, 1.5, 1, "EM AJ PK"],
  ["Walk in the park", 0, 12.5, 1, 2],
  ["Prototype sprint", 0, 14, 2.5, 0, "lines"],
  ["Deep work", 1, 8, 2, 0, "loops"],
  ["Research sync", 1, 10.5, 1, 1],
  ["Lunch with Noah", 1, 12, 1.5, 2],
  ["Roadmap draft", 1, 14.5, 1.5, 3],
  ["Morning yoga", 2, 8.5, 1, 2],
  ["Product critique", 2, 10, 1.5, 1, "PK MJ"],
  ["Library redesign", 2, 12.5, 2.5, 0, "rings"],
  ["Portfolio review", 2, 16, 1.5, 3],
  ["Inbox & notes", 3, 8, 1, 3],
  ["User interviews", 3, 9.5, 2, 1, "AJ EM"],
  ["Studio session", 3, 13, 2, 0],
  ["Tennis practice", 3, 15.5, 2, 2, "sun"],
  ["Wireframes", 4, 9, 2, 0],
  ["Team lunch", 4, 11.5, 1.5, 2, "MJ EM AJ"],
  ["Weekly recap", 4, 14, 1.5, 1, "PK MJ"],
  ["Plan next week", 4, 16, 1, 3],
].map(([name, d, at, len, c, art], id) => ({ name, d, at, len, c, art, id }));

// Calendar controls remain mounted so filtering doesn't drop keyboard focus.
$("#mini").innerHTML =
  [..."MTWTFSS"].map((d) => `<small>${d}</small>`).join("") +
  "<span></span>" +
  seq(30, (i) =>
    i >= 13 && i < 18
      ? `<button data-date="${i - 13}" aria-label="${week[i - 13]}">${i + 1}</button>`
      : `<span>${i + 1}</span>`,
  );
$("#days").innerHTML = days
  .map(
    (d, i) =>
      `<button data-date="${i}" aria-label="${week[i]}">${d.slice(0, 3)}<b>${i + 14}</b></button>`,
  )
  .join("");
$("#ticks").innerHTML = seq(11, (i) => `<span>${time(i + 8)}</span>`);
$("#filters").innerHTML = calendars
  .map((c, i) => `<button data-color="${i}"><i>${icon("check")}</i>${c}<span></span></button>`)
  .join("");
$("#breakdown").innerHTML = seq(4, (i) => `<i data-color="${i}"></i>`);
function sidebar(open) {
  $("#side").classList.toggle("open", open);
  $("#menu").setAttribute("aria-expanded", open);
}
$("#menu").onclick = () => sidebar(!$("#side").classList.contains("open"));
$("#dismiss").onclick = () => {
  sidebar(false);
  $("#menu").focus();
};
document.addEventListener("pointerdown", (e) => {
  if (!e.target.closest("aside,#menu")) sidebar(false);
});

function artwork(key) {
  if (!key) return "";
  if (key === "lines" || key === "loops") {
    const strokes =
      key === "lines"
        ? seq(11, (i) => `<path d="M${i * 5} 58l30 -46 6 13 14 35"/>`)
        : seq(
            9,
            (i) =>
              `<ellipse cx="${27 + i * 5}" cy="37" rx="18" ry="23" transform="rotate(${i * 6} ${27 + i * 5} 37)"/>`,
          );
    return `<svg class="art" viewBox="0 0 90 55" fill="none" stroke="currentColor" aria-hidden="true">${strokes}</svg>`;
  }
  if (key === "rings" || key === "sun") {
    const strokes =
      key === "rings"
        ? seq(
            12,
            (i) =>
              `<ellipse cx="52" cy="43" rx="38" ry="14" transform="rotate(${-64 + i * 9} 52 43)"/>`,
          )
        : seq(32, (i) => `<path d="M51 20V4" transform="rotate(${i * 11.25} 51 44)"/>`);
    return `<svg class="art" viewBox="0 0 90 55" fill="none" stroke="currentColor" aria-hidden="true">${strokes}</svg>`;
  }
  return (
    '<div class="who">' +
    key
      .split(" ")
      .map((x) => `<i>${x}</i>`)
      .join("") +
    "</div>"
  );
}
const block = (id) => $('#items [data-id="' + id + '"]');
function position(el, x) {
  el.dataset.color = x.c;
  el.style.setProperty("--x", (single ? 0 : x.d * 20) + "%");
  el.style.setProperty("--at", x.at - 8);
  el.style.setProperty("--length", x.len);
}
function card(x) {
  const el = document.createElement("button");
  el.className = "event";
  el.dataset.id = x.id;
  el.innerHTML = "<b></b><span></span>" + (x.len > 1 ? artwork(x.art) : "");
  el.querySelector("b").textContent = x.name;
  el.querySelector("span").textContent = time(x.at) + " – " + time(x.at + x.len);
  const detail = `${x.name}, ${week[x.d]}, ${time(x.at)} – ${time(x.at + x.len)}, ${calendars[x.c]}`;
  el.setAttribute("aria-label", detail);
  el.title = detail;
  position(el, x);
  el.addEventListener("pointerdown", (e) => beginDrag(e, x));
  el.onclick = (e) => {
    if (!el.skip || e.detail === 0) openEditor(x, el);
  };
  el.onkeydown = (e) => moveByKey(e, x);
  return el;
}
function motion(el, frames, ms = 260) {
  if (reduce.matches) return;
  return el.animate(frames, { duration: ms, easing: ease });
}
// Read positions even when a previous transition is still playing. Replacing
// those nodes drops their animation handles, and the next move starts in place.
function render(focus = null, animate = true) {
  const before = new Map();
  if (animate && !reduce.matches) {
    document
      .querySelectorAll(".event")
      .forEach((el) => before.set(el.dataset.id, el.getBoundingClientRect()));
  }
  $("main").classList.toggle("single", single);
  $("#day").setAttribute("aria-pressed", single);
  $("#week").setAttribute("aria-pressed", !single);
  $("#grid").style.setProperty("--offset", day * 20 + "%");
  document
    .querySelectorAll("[data-date]")
    .forEach((b) => b.setAttribute("aria-pressed", +b.dataset.date === day));
  const totals = calendars.map((_, i) => events.reduce((n, x) => n + (x.c === i ? x.len : 0), 0));
  const sum = totals.reduce((a, b) => a + b, 0);
  document.querySelectorAll("#filters button").forEach((b, i) => {
    b.setAttribute("aria-pressed", categories[i]);
    b.querySelector("span").textContent = duration(totals[i]);
    $("#breakdown").children[i].style.flex = totals[i];
  });
  $("#hours").textContent = duration(sum);
  $("#summary").textContent = events.length + " events · " + duration(50 - sum) + " open";
  $("#undo").disabled = !historyStack.length;
  $("footer span").textContent = agenda() ? "Tap an event to edit" : "Drag to move";
  const list = $("#items");
  list.replaceChildren();
  days.forEach((d, i) => {
    if (hiddenDay(i)) return;
    const slots = events.filter((x) => x.d === i && categories[x.c]).sort((a, b) => a.at - b.at);
    if (agenda())
      list.insertAdjacentHTML(
        "beforeend",
        `<h2 class="dateLabel">${week[i]}${slots.length ? "" : " · No visible events"}</h2>`,
      );
    slots.forEach((x) => list.append(card(x)));
  });
  if (animate && !reduce.matches)
    list.querySelectorAll(".event").forEach((el) => {
      const a = before.get(el.dataset.id),
        b = el.getBoundingClientRect();
      if (!a)
        return motion(
          el,
          [
            { opacity: 0, transform: "translateY(4px)" },
            { opacity: 1, transform: "none" },
          ],
          170,
        );
      const dx = a.left - b.left,
        dy = a.top - b.top;
      // Animate position and width separately so event text stays legible.
      if (dx || dy || a.width !== b.width || a.height !== b.height)
        motion(
          el,
          [
            {
              transform: `translate(${dx}px,${dy}px)`,
              width: a.width + "px",
              height: a.height + "px",
            },
            { transform: "none", width: b.width + "px", height: b.height + "px" },
          ],
          300,
        );
    });
  if (focus !== null) block(focus)?.focus({ preventScroll: true });
}
document.querySelectorAll("[data-date]").forEach(
  (b) =>
    (b.onclick = () => {
      day = +b.dataset.date;
      single = true;
      sidebar(false);
      render();
    }),
);
$("#week").onclick = () => {
  single = false;
  render();
};
$("#day").onclick = () => {
  single = true;
  render();
};
document.querySelectorAll("#filters button").forEach(
  (b, i) =>
    (b.onclick = () => {
      categories[i] = !categories[i];
      render();
    }),
);

const historyStack = [];
let timer;
function message(text, undo = false) {
  clearTimeout(timer);
  $("#toast span").textContent = text;
  $("#revert").hidden = !undo;
  $("#toast").hidden = false;
  timer = setTimeout(() => ($("#toast").hidden = true), undo ? 4500 : 2100);
}
function conflict(x) {
  if (x.d < 0 || x.d > 4 || x.at < 8 || x.at + x.len > 18)
    return "Keep events within the workweek, 08:00 – 18:00.";
  const hit = events.find(
    (y) => y.id !== x.id && x.d === y.d && x.at < y.at + y.len && x.at + x.len > y.at,
  );
  return hit ? "Overlaps " + hit.name + ". Choose another time." : "";
}
function update(x, remove = false) {
  const previous = events.find((y) => y.id === x.id);
  historyStack.push({ previous, id: x.id });
  events = events.filter((y) => y.id !== x.id);
  if (!remove) {
    events.push(x);
    categories[x.c] = true;
    day = x.d;
  }
  render(x.id);
  message(remove ? "Event deleted" : previous ? "Event updated" : "Event added", true);
}
function undo() {
  if (!historyStack.length || editor.open || drag) return;
  const { previous, id } = historyStack.pop();
  events = events.filter((y) => y.id !== id);
  if (previous) {
    events.push(previous);
    categories[previous.c] = true;
    day = previous.d;
  }
  render(id);
  message("Change undone");
}
$("#undo").onclick = $("#revert").onclick = undo;
function moveByKey(e, x) {
  const delta = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -0.5], ArrowDown: [0, 0.5] }[
    e.key
  ];
  if (!delta || !e.altKey || drag) return;
  e.preventDefault();
  const target = { ...x, d: x.d + delta[0], at: x.at + delta[1] };
  const error = conflict(target);
  if (error) message(error);
  else update(target);
}

// The preview never changes events. Only pointerup can commit a candidate.
function beginDrag(e, x) {
  if (agenda() || drag || e.button !== 0 || !e.isPrimary) return;
  const el = e.currentTarget;
  el.skip = false;
  el.getAnimations().forEach((a) => a.finish());
  el.setPointerCapture(e.pointerId);
  const grid = $("#grid").getBoundingClientRect(),
    unit = grid.height / 10;
  const marker = $("#marker");
  let target, error;
  const clean = (commit) => {
    el.onpointermove = el.onpointerup = el.onpointercancel = el.onlostpointercapture = null;
    drag = null;
    marker.hidden = true;
    $("#items").classList.remove("moving");
    if (!target) return;
    el.skip = true;
    el.classList.remove("lift", "invalid");
    if (commit && !error && (target.d !== x.d || target.at !== x.at)) update(target);
    else {
      if (commit && error) message(error);
      const from = el.style.transform;
      el.style.transform = "";
      el.querySelector("span").textContent = time(x.at) + " – " + time(x.at + x.len);
      motion(el, [{ transform: from }, { transform: "none" }], 195);
    }
  };
  drag = { cancel: () => clean(false) };
  el.onpointermove = (p) => {
    const dx = p.clientX - e.clientX,
      dy = p.clientY - e.clientY;
    if (!target && Math.hypot(dx, dy) < 5) return;
    const d = single ? x.d : Math.floor(((p.clientX - grid.left) * 5) / grid.width);
    target = { ...x, d, at: x.at + Math.round((2 * dy) / unit) / 2 };
    error = conflict(target);
    el.classList.add("lift");
    el.classList.toggle("invalid", !!error);
    $("#items").classList.add("moving");
    el.style.transform = `translate(${dx}px,${dy}px)`;
    el.querySelector("span").textContent = error
      ? "Unavailable"
      : time(target.at) + " – " + time(target.at + x.len);
    marker.hidden = !!error;
    position(marker, target);
  };
  el.onpointerup = () => clean(true);
  el.onpointercancel = el.onlostpointercapture = () => clean(false);
}
window.addEventListener("blur", () => drag?.cancel());
const editor = $("dialog"),
  shell = $(".surface"),
  form = $("form");
let editing,
  closing = false,
  source;
$("#weekday").innerHTML = week.map((s, i) => `<option value="${i}">${s}</option>`).join("");
$("#start").innerHTML = seq(19, (i) => `<option value="${8 + i / 2}">${time(8 + i / 2)}</option>`);
$("#duration").innerHTML = seq(
  5,
  (i) => `<option value="${1 + i / 2}">${duration(1 + i / 2)}</option>`,
);
$("#color").innerHTML = calendars.map((s, i) => `<option value="${i}">${s}</option>`).join("");

// Move only the surface from the source rectangle. The form itself fades
// without scaling the input glyphs. Canceling mid-flight reuses the live rect.
function pose(rect, base, color) {
  return {
    transform: `translate(${rect.x - base.x}px,${rect.y - base.y}px) scale(${rect.width / base.width},${rect.height / base.height})`,
    backgroundColor: color,
  };
}
function openEditor(x, el) {
  editing = x;
  source = el;
  closing = false;
  $("#toast").hidden = true;
  $("#mode").textContent = x ? "Edit event" : "New event";
  $("#remove").hidden = !x;
  const defaults = x || newSlot();
  if (!defaults) return message("No one-hour slot left this week.");
  $("#name").value = x?.name ?? "";
  $("#weekday").value = defaults.d;
  $("#start").value = defaults.at;
  $("#duration").value = defaults.len;
  $("#color").value = defaults.c;
  $("#error").textContent = "";
  editor.classList.remove("return");
  editor.showModal();
  const base = shell.getBoundingClientRect();
  const from = pose(el.getBoundingClientRect(), base, getComputedStyle(el).backgroundColor);
  el.classList.toggle("ghost", !!x);
  motion(shell, [from, { transform: "none", backgroundColor: "#fff" }], 315);
  motion(form, [{ opacity: 0 }, { opacity: 0, offset: 0.32 }, { opacity: 1 }], 270);
  $("#name").focus({ preventScroll: true });
}
function newSlot() {
  for (let offset = 0; offset < 5; offset++) {
    for (let at = 8; at <= 17; at += 0.5) {
      const x = { d: (day + offset) % 5, at, len: 1, c: 0 };
      if (!conflict(x)) return x;
    }
  }
}
function closeEditor(destination = source) {
  if (closing || !editor.open) return;
  closing = true;
  editor.classList.add("return");
  const here = shell.getBoundingClientRect(),
    color = getComputedStyle(shell).backgroundColor;
  const alpha = getComputedStyle(form).opacity;
  [shell, form].forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
  const base = shell.getBoundingClientRect();
  const end = destination ?? $("#create");
  if (end !== $("#create")) end.classList.add("ghost");
  const to = pose(end.getBoundingClientRect(), base, getComputedStyle(end).backgroundColor);
  const finish = () => {
    end.classList.remove("ghost");
    source.classList.remove("ghost");
    editor.close();
    end.focus({ preventScroll: true });
    form.style.opacity = "";
    closing = false;
  };
  if (reduce.matches) return finish();
  form.style.opacity = 0;
  motion(form, [{ opacity: alpha }, { opacity: 0 }], 110);
  const animation = motion(shell, [pose(here, base, color), to], 235);
  animation.onfinish = finish;
}
$("#create").onclick = () => openEditor(null, $("#create"));
$("#close").onclick = () => closeEditor();
editor.oncancel = (e) => {
  e.preventDefault();
  closeEditor();
};
editor.onclick = (e) => {
  if (e.target === editor) closeEditor();
};
$("#remove").onclick = () => {
  if (closing) return;
  update(editing, true);
  closeEditor($("#create"));
};
form.onsubmit = (e) => {
  e.preventDefault();
  if (closing) return;
  const x = {
    ...editing,
    id: editing?.id ?? uid,
    name: $("#name").value.trim(),
    d: +$("#weekday").value,
    at: +$("#start").value,
    len: +$("#duration").value,
    c: +$("#color").value,
  };
  const error = (!x.name && "Enter an event title.") || conflict(x);
  if (error) {
    $("#error").textContent = error;
    return;
  }
  if (!editing) uid++;
  update(x);
  const end = block(x.id);
  end.getAnimations().forEach((a) => a.finish());
  end.scrollIntoView({ block: "nearest" });
  closeEditor(end);
};
document.addEventListener("keydown", (e) => {
  if (editor.open) return;
  if (e.key === "Escape") {
    drag?.cancel();
    sidebar(false);
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
    e.preventDefault();
    undo();
  }
});
window.addEventListener("resize", () => {
  drag?.cancel();
  if (editor.open) {
    [shell, form].forEach((el) => el.getAnimations().forEach((a) => a.finish()));
    if (!closing) source.classList.remove("ghost");
  }
  render(null, false);
  if (editor.open && !closing && editing) {
    source = block(editing.id);
    source.classList.add("ghost");
  }
});
render(null, false);

requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add("ready")));
