const $ = (s) => document.querySelector(s);
const topics = [...document.querySelectorAll("main section")];
const icons = [
  "M12 2L4 14h7l-1 8 10-13h-9z",
  "M4 6h16v14H4zM8 6V3h8v3M9 12h6M9 16h4",
  "M4 19V9m8 10V4m8 15v-7",
  "M3 5h18v14H3zM7 10l2 2-2 2m5 0h4",
  "M2 4h20l-8 9v6l-4 2v-8z",
  "M4 6h16M4 12h16M4 18h16M9 4v4m6 2v4M9 16v4",
  "M2 19h20M3 15l6-6 4 3 7-8M16 4h4v4",
  "M3 8h18v8H3zM7 8v4m5-4v3m5-3v4",
  "M3 4h5l4 2 4-2h5v14h-5l-4 2-4-2H3zM12 6v14",
  "M12 2l10 18H2zM12 9v4m0 3v.5",
];
let group;
for (const [i, section] of topics.entries()) {
  const name = section.querySelector("h1,h2").textContent;
  const symbol = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[i]}"/></svg>`;
  if (section.dataset.group !== group) {
    group = section.dataset.group;
    $("#chapters").insertAdjacentHTML("beforeend", `<h3>${group}</h3>`);
  }
  $("#chapters").insertAdjacentHTML("beforeend", `<a href="#${section.id}">${symbol}${name}</a>`);
  $("#toc").insertAdjacentHTML("beforeend", `<a href="#${section.id}">${name}</a>`);
}
function highlight() {
  const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
  const focus = atEnd
    ? topics.at(-1)
    : (topics.filter((section) => section.getBoundingClientRect().top <= 110).at(-1) ?? topics[0]);
  document.querySelectorAll("nav a").forEach((a) => {
    if (a.hash === "#" + focus.id) a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  });
}
window.addEventListener("scroll", highlight, { passive: true });
window.addEventListener("resize", highlight);
highlight();

function toggleMenu(open) {
  $("#chapters").classList.toggle("open", open);
  $("#menu").setAttribute("aria-expanded", open);
}
$("#menu").onclick = () => toggleMenu(!$("#chapters").classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!e.target.closest("#menu")) toggleMenu(false);
});
$("#theme").onclick = () => {
  const dark = document.documentElement.classList.toggle("dark");
  $("#theme").setAttribute("aria-pressed", dark);
};

const snippets = [
  ["const times = [18, 34, 22, 27, 24];", "times = [18, 34, 22, 27, 24]"],
  [
    "const sorted = [...times].sort((a, b) => a - b);\nconst median = sorted[Math.floor(sorted.length / 2)];",
    "ordered = sorted(times)\nmedian = ordered[len(ordered) // 2]",
  ],
  ['console.log(median + " ms");', 'print(median, "ms")'],
  [
    "const clean = times.filter(x => Number.isFinite(x) && x >= 0);",
    "from math import isfinite\nclean = [x for x in times if isinstance(x, (int, float))\n         and not isinstance(x, bool) and isfinite(x) and x >= 0]",
  ],
  [
    "const n = sorted.length;\nconst center = n ? (sorted[Math.floor((n-1)/2)] +\n  sorted[Math.floor(n/2)]) / 2 : null;",
    "from statistics import median as center\nvalue = center(ordered) if ordered else None",
  ],
];
function syntax(line) {
  return line
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replace(
      /"[^"]*"|\b(?:const|from|import|as|and|not|in|for|if|else|null|None|\d+)\b/g,
      (word) => {
        const style = word.startsWith('"') ? "string" : /\d/.test(word) ? "number" : "keyword";
        return `<span class="${style}">${word}</span>`;
      },
    );
}
function select(language) {
  for (const block of document.querySelectorAll(".code")) {
    block.innerHTML = `<div class="tabs">
      <button aria-pressed="${language === 0}">JavaScript</button>
      <button aria-pressed="${language === 1}">Python</button>
      <button class="copy" aria-label="Copy code" title="Copy code">
        <svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M5 16H4V3h12v2"/></svg>
      </button>
      </div><pre>${syntax(snippets[block.dataset.snippet][language])}</pre>`;
    const buttons = block.querySelectorAll("button");
    for (const i of [0, 1])
      buttons[i].onclick = () => {
        const y = block.getBoundingClientRect().top;
        select(i);
        window.scrollBy(0, block.getBoundingClientRect().top - y);
        block.querySelectorAll("button")[i].focus({ preventScroll: true });
      };
    buttons[2].onclick = async () => {
      const btn = buttons[2],
        pre = block.querySelector("pre");
      if (btn.dataset.busy) return;
      btn.dataset.busy = 1;
      const mark = btn.innerHTML;
      try {
        await navigator.clipboard.writeText(pre.textContent);
        btn.textContent = "Copied";
      } catch {
        const range = document.createRange();
        range.selectNodeContents(pre);
        const selection = getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        btn.textContent = "Selected";
      }
      setTimeout(() => {
        btn.innerHTML = mark;
        delete btn.dataset.busy;
      }, 1500);
    };
  }
}
select(0);

function search() {
  const q = $("input").value.trim().toLowerCase();
  $("#results").innerHTML =
    topics
      .filter((s) => s.textContent.toLowerCase().includes(q))
      .map((s) => `<a href="#${s.id}">${s.querySelector("h1,h2").textContent}</a>`)
      .join("") || "No matching topics";
}
$("#search").onclick = () => {
  $("input").value = "";
  search();
  $("dialog").showModal();
};
$("input").oninput = search;
$("input").onkeydown = (e) => {
  if (e.key === "Enter") $("#results a")?.click();
};
$("#close").onclick = () => $("dialog").close();
$("#results").onclick = (e) => {
  if (e.target.closest("a")) $("dialog").close();
};
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    $("#search").click();
  }
  if (e.key === "Escape") toggleMenu(false);
});
