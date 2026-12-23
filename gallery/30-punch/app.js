const $ = (s) => document.querySelector(s);
const machine = $("#machine"),
  press = $("#print"),
  choices = $("#choices"),
  message = $("#message");
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const ink = "#142f29";

// All three characters share the same drawing space on the keys and paper.
const points = Array.from({ length: 28 }, (_, i) => {
  const r = i % 2 ? 52 : 70,
    a = (i * Math.PI) / 14;
  return [75 + Math.sin(a) * r, 75 - Math.cos(a) * r].map((n) => n.toFixed(1)).join(",");
}).join(" ");
const eyes =
  '<g fill="#fffdf5"><ellipse cx="61" cy="65" rx="13" ry="19"/><ellipse cx="88" cy="65" rx="13" ry="19"/></g><g stroke="none"><ellipse cx="65" cy="68" rx="7.5" ry="13"/><ellipse cx="92" cy="68" rx="7.5" ry="13"/></g>';
const cheeks =
  '<g stroke="none" fill="#fb6649"><ellipse cx="39" cy="84" rx="10" ry="6"/><ellipse cx="111" cy="84" rx="10" ry="6"/></g>';
const designs = [
  {
    name: "小太阳",
    words: ["今天有晴！", "闪闪发光", "元气满格"],
    art:
      '<polygon fill="#ffce35" points="' +
      points +
      '"/>' +
      eyes +
      cheeks +
      '<path d="M48 91Q74 106 102 91Q77 132 48 91Z"/><path fill="#fc7351" stroke="none" d="M63 101q12-5 24 0-12 9-24 0Z"/><path d="m45 94 5-7m49 0 5 7" fill="none"/>',
  },
  {
    name: "开心花",
    words: ["开心花开", "好运朵朵", "自在生长"],
    art: '<path fill="#ff95b9" d="M75 27C86-15 135 11 111 40 147 17 162 76 124 76 166 87 133 133 109 111 127 148 72 160 74 124 61 162 16 135 39 110 2 132-10 73 26 74-13 62 19 17 41 40 21 4 78-9 75 27Z"/><circle cx="75" cy="75" r="42" fill="#fff9da"/><ellipse cx="58" cy="69" rx="5" ry="12"/><path d="M79 70q11-16 20-2M55 85q20 28 40-1" fill="none" stroke-width="5"/><g fill="#ff8c74" stroke="none"><circle cx="45" cy="81" r="6"/><circle cx="104" cy="81" r="6"/></g>',
  },
  {
    name: "蓝猫",
    words: ["自在摸鱼", "松弛一点", "喵不可言"],
    art:
      '<path fill="#80c4ff" d="M17 67Q10 23 24 11 34 9 60 35Q75 32 92 35 117 9 126 11 140 20 134 68C162 165-12 165 17 67Z"/><path fill="#ffb0b0" stroke="none" d="m26 47 1-21 15 14m66 0 14-14 1 21"/><g transform="translate(0 8)">' +
      eyes +
      '</g><path d="M68 95h14l-7 7Z"/><path d="M52 106q11 12 23-4 11 15 23 4M4 88l30 4M7 108l27-5m81-11 30-5m-29 16 26 6" fill="none"/>',
  },
];
function character(id) {
  return (
    '<g stroke="' +
    ink +
    '" fill="' +
    ink +
    '" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">' +
    designs[id].art +
    "</g>"
  );
}
const edge = "l-5 -6 -5 6 ".repeat(30);
const spark = '<path d="M0-21Q1-2 15 0 2 1 0 21-2 2-15 0-1-2 0-21Z"/>';
const serial = (n) => String(n).padStart(3, "0");
function paper({ id, n, line }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="304" viewBox="0 0 300 304" role="img" aria-label="第${n}张，${line}">
 <path d="M0 0H300V304${edge}Z" fill="#fffcf1"/>
 <g fill="${ink}" font-family="Courier New,monospace" font-weight="bold" font-size="14" letter-spacing="1">
 <text x="22" y="34">PUNCH CLUB</text><text x="278" y="34" text-anchor="end">NO. ${serial(n)}</text>
 <path d="M21 48H279M21 254H279" stroke="${ink}" stroke-dasharray="5 4" stroke-width="1.4"/>
 <g transform="translate(75 54) rotate(-8 75 75)">${character(id)}</g>
 <g transform="translate(48 106)">${spark}</g><g transform="translate(246 155) scale(.85)">${spark}</g>
 <g fill="#f55433"><g transform="translate(60 165) scale(.56)">${spark}</g><g transform="translate(237 89) scale(.7)">${spark}</g></g>
 <text x="150" y="237" text-anchor="middle" font-size="29" font-family="PingFang SC,Microsoft YaHei,sans-serif" letter-spacing="2">${line}</text>
 <text x="150" y="281" text-anchor="middle" font-size="12" letter-spacing="3">HAVE A GOOD DAY</text>
 </g></svg>`;
}
let selected = 0,
  busy = false;
const historyList = [];
const runs = [0, 0, 0];
function issue(id) {
  const design = designs[id];
  const record = {
    id,
    n: historyList.length + 1,
    line: design.words[runs[id]++ % design.words.length],
  };
  historyList.push(record);
  $("#ticket").innerHTML = paper(record);
  $("#count").textContent = String(record.n).padStart(2, "0");
  $("#counter").textContent = serial(record.n);
}
designs.forEach(({ name }, id) => {
  const button = document.createElement("button");
  button.setAttribute("aria-label", name);
  button.setAttribute("aria-pressed", id === selected);
  button.innerHTML =
    '<span><svg viewBox="0 0 150 150" aria-hidden="true">' + character(id) + "</svg></span>";
  button.onclick = () => {
    if (busy || held !== null) return;
    choices.children[selected].setAttribute("aria-pressed", "false");
    selected = id;
    button.setAttribute("aria-pressed", "true");
    message.textContent = "已选" + name;
    clack(540);
  };
  choices.append(button);
});
issue(0);

let context,
  sound = false;
function clack(hz, delay = 0) {
  if (!sound) return;
  const oscillator = context.createOscillator(),
    gain = context.createGain(),
    t = context.currentTime + delay;
  oscillator.type = "triangle";
  oscillator.frequency.setValueAtTime(hz, t);
  oscillator.frequency.exponentialRampToValueAtTime(72, t + 0.047);
  gain.gain.setValueAtTime(0.12, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.078);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(t);
  oscillator.stop(t + 0.08);
}
$("#audio").onclick = async () => {
  try {
    context ??= new AudioContext();
    if (context.state === "suspended") await context.resume();
    sound = !sound;
    $("#audio").setAttribute("aria-pressed", sound);
    $("#audio span").textContent = sound ? "音效开" : "音效关";
    clack(740);
  } catch {
    $("#audio span").textContent = "音效不可用";
    $("#audio").disabled = true;
  }
};

async function feed() {
  if (busy) return;
  busy = true;
  machine.classList.add("busy");
  press.setAttribute("aria-disabled", "true");
  choices.querySelectorAll("button").forEach((b) => (b.disabled = true));
  message.textContent = "正在出纸";
  const ticket = $("#ticket"),
    previous = ticket.cloneNode(true);
  previous.removeAttribute("id");
  previous.className = "used";
  previous.setAttribute("aria-hidden", "true");
  issue(selected);
  clack(630);
  if (!reduce.matches && ticket.animate) {
    ticket.after(previous);
    const drop = previous.animate(
      [
        { transform: "translateY(0)", opacity: 1 },
        { transform: "translateY(38%) rotate(7deg)", opacity: 0 },
      ],
      { duration: 265, easing: "ease-in", fill: "forwards" },
    );
    const roll = ticket.animate(
      [-101, -67, -66, -32, -31, 0].map((v, i) => ({
        transform: "translateY(" + v + "%)",
        offset: [0, 0.27, 0.35, 0.61, 0.68, 1][i],
        easing: "ease-in-out",
      })),
      { delay: 185, duration: 720, fill: "both" },
    );
    for (const t of [0.2, 0.27, 0.45, 0.52, 0.7, 0.77]) clack(230, t);
    await Promise.allSettled([roll.finished, drop.finished]);
    previous.remove();
    roll.cancel();
  }
  machine.classList.remove("busy");
  press.setAttribute("aria-disabled", "false");
  choices.querySelectorAll("button").forEach((b) => (b.disabled = false));
  busy = false;
  message.textContent = "打印完成";
}

// Hold the hit target still. Moving the keycap never changes hit testing.
let held = null;
function pressure(on) {
  if (on === machine.classList.contains("pressed")) return;
  if (on) clack(330);
  machine.classList.toggle("pressed", on);
  message.textContent = on ? "松开打印" : "松开取消";
}
function inside(event) {
  const r = press.getBoundingClientRect();
  return (
    Math.hypot(
      (event.clientX - r.left - r.width / 2) / press.offsetWidth,
      (event.clientY - r.top - r.height / 2) / press.offsetHeight,
    ) <= 0.5
  );
}
function end(commit = false) {
  if (held === null) return;
  const pointer = held;
  held = null;
  if (typeof pointer === "number" && press.hasPointerCapture(pointer))
    press.releasePointerCapture(pointer);
  machine.classList.remove("pressed");
  if (commit) {
    if (!reduce.matches) {
      machine.classList.add("latched");
      setTimeout(() => machine.classList.remove("latched"), 75);
    }
    feed();
  } else message.textContent = "已取消";
}
press.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0 || busy || held !== null) return;
  held = e.pointerId;
  press.setPointerCapture(held);
  pressure(true);
};
press.onpointermove = (e) => {
  if (held === e.pointerId) pressure(inside(e));
};
press.onpointerup = (e) => {
  if (held === e.pointerId) end(inside(e));
};
press.onpointercancel = press.onlostpointercapture = (e) => {
  if (held === e.pointerId) end();
};
press.onkeydown = (e) => {
  if (e.key !== " " && e.key !== "Enter") return;
  e.preventDefault();
  if (busy || held !== null || e.repeat) return;
  held = e.key;
  pressure(true);
};
press.onkeyup = (e) => {
  if (e.key === held) {
    e.preventDefault();
    end(true);
  }
};
press.onblur = () => end();
window.addEventListener("blur", () => end());
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") end();
});
// Assistive technology can send a click without pointer or keyboard events.
press.onclick = (e) => {
  if (!e.pointerType && e.detail === 0 && held === null && !busy) feed();
};

async function save(record) {
  try {
    const img = new Image();
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(paper(record));
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 912;
    canvas.getContext("2d").drawImage(img, 0, 0, 900, 912);
    const a = document.createElement("a");
    a.download = "Punch-" + serial(record.n) + ".png";
    a.href = canvas.toDataURL();
    a.click();
    $("#notice").textContent = "已请求保存第 " + record.n + " 张贴纸。";
  } catch {
    $("#notice").textContent = "当前浏览器无法导出，请换浏览器再试。";
  }
}
const dialog = $("dialog");
$("#book").onclick = () => {
  $("#notice").textContent = "";
  $("#collection").replaceChildren(
    ...historyList
      .slice()
      .reverse()
      .map((record) => {
        const b = document.createElement("button");
        b.innerHTML = paper(record);
        b.setAttribute("aria-label", "保存第" + record.n + "张，" + record.line);
        b.onclick = () => save(record);
        return b;
      }),
  );
  dialog.showModal();
  dialog.scrollTop = 0;
};
$("#close").onclick = () => dialog.close();
