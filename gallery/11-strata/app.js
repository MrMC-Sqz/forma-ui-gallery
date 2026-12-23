const $ = (selector) => document.querySelector(selector);
const cities = [
  { temp: [18, 20, 22, 24, 23, 21, 19], wind: 9, humidity: 56, shift: 0 },
  { temp: [23, 25, 27, 29, 30, 28, 26], wind: 6, humidity: 65, shift: 1 },
  { temp: [14, 16, 19, 20, 19, 18, 17], wind: 12, humidity: 60, shift: 2 },
];
// Repeatable terrain. Interpolate a few peaks and add detail at smaller scales.
let seed = 15;
function random() {
  return (seed = (seed * 16807) % 2147483647) / 2147483647;
}
function ridge(points, fill, opacity, bottom, forest = false) {
  let path = "",
    trees = "";
  for (let x = 0; x <= 1440; x += 3) {
    const u = (x / 1440) * (points.length - 1),
      i = Math.min(Math.floor(u), points.length - 2);
    let y = points[i] + (u - i) * (points[i + 1] - points[i]);
    y +=
      Math.sin(x * 0.022) * 5 + Math.sin(x * 0.064) * 3 + Math.sin(x * 0.15) * 1.5 + random() * 4;
    path += (x ? "L" : "M") + x + " " + y.toFixed(1);
    if (forest)
      trees +=
        "M" +
        x +
        " " +
        Math.round(y + 4) +
        "l3 -" +
        Math.round(6 + random() * 24) +
        " 3 " +
        30 +
        "Z";
  }
  return (
    '<path fill="' +
    fill +
    '" opacity="' +
    opacity +
    '" d="' +
    path +
    "V" +
    bottom +
    "H0Z " +
    trees +
    '"/>'
  );
}
$("#ridges").innerHTML = [
  ridge([350, 315, 389, 401, 386, 410, 364, 419, 376, 407, 392, 355, 302], "var(--far)", 0.33, 517),
  ridge([320, 400, 405, 350, 410, 458, 400, 439, 456, 423, 456, 375, 393], "var(--far)", 0.55, 517),
  ridge([437, 400, 419, 457, 419, 443, 493, 480, 468, 484, 432, 385, 295], "var(--far)", 0.85, 517),
  ridge(
    [290, 393, 465, 480, 495, 519, 529, 560, 559, 504, 480, 416, 361],
    "var(--near)",
    0.61,
    517,
  ),
].join("");
$("#ripples").innerHTML = Array.from({ length: 440 }, () => {
  const x = 1010 + (random() - 0.5) * 560 * random(),
    y = 517 + random() * 260;
  return (
    '<rect x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    random() * 55 +
    '" height="1.8" fill="var(--sun)" opacity="' +
    random() * 0.6 +
    '"/>'
  );
}).join("");
$("#shore").innerHTML = ridge(
  [404, 477, 527, 598, 648, 795, 847, 875, 786, 707, 611, 510, 422],
  "var(--near)",
  0.87,
  930,
  true,
);
const sun =
  '<circle cx="16" cy="16" r="7" fill="#ffe08b"/><path stroke="#ffdf7c" stroke-width="2" stroke-linecap="round" d="M16 2v3m0 22v3M2 16h3m22 0h3M6 6l2 2m16 16 2 2M6 26l2-2M24 8l2-2"/>';
const cloud = '<path d="M7 28a6 6 0 1 1 1-12 8 8 0 0 1 15 2 5 5 0 1 1 1 10Z" fill="#f5faff"/>';
const hours = ["06", "08", "10", "12", "14", "16", "18"];
let selected = 5,
  fahrenheit = false;
const degree = (c) => Math.round(fahrenheit ? 32 + (c * 9) / 5 : c) + "°";
function update() {
  const { temp, wind, humidity, shift } = cities[$("select").selectedIndex];
  const cloudy = (i) => [1, 2, 6].includes((i + shift) % 7);
  const current = temp[selected],
    high = Math.max(...temp),
    low = Math.min(...temp);
  document.body.dataset.phase =
    selected === 0 || selected === 6 ? "dawn" : selected < 5 ? "noon" : "evening";
  $("#orb").style.setProperty("--height", [380, 285, 210, 165, 202, 276, 382][selected] + "px");
  $("#temp").textContent = degree(current);
  $("#summary").innerHTML =
    (cloudy(selected) ? "晴间多云" : "晴朗") +
    "<span>最高 " +
    degree(high) +
    "　最低 " +
    degree(low) +
    "</span>";
  $("#time").textContent = hours[selected] + ":00";
  $("#hours").innerHTML = hours
    .map(
      (hour, i) =>
        '<button aria-label="' +
        hour +
        "时 " +
        (cloudy(i) ? "晴间多云" : "晴朗") +
        degree(temp[i]) +
        '" aria-pressed="' +
        (i === selected) +
        '">' +
        hour +
        ':00<svg viewBox="0 0 32 32">' +
        sun +
        (cloudy(i) ? cloud : "") +
        "</svg><strong>" +
        degree(temp[i]) +
        "</strong></button>",
    )
    .join("");
  const stats = {
    体感: degree(current + 1),
    湿度: humidity + high - current + "%",
    风速: wind + selected + " km/h",
    紫外线: [1, 2, 4, 6, 5, 3, 1][selected] + " 级",
  };
  $("dl").innerHTML = Object.entries(stats)
    .map(([k, v]) => "<div><dt>" + k + "</dt><dd>" + v + "</dd></div>")
    .join("");
  const pts = temp.map((v, i) => [
    ((i + 0.5) * 600) / 7,
    46 - (33 * (v - low)) / Math.max(1, high - low),
  ]);
  // Horizontal tangents keep every segment within its two observed temperatures.
  const line = pts
    .map(([x, y], i) => {
      if (!i) return "M" + x + " " + y;
      const [px, py] = pts[i - 1],
        mid = (x + px) / 2;
      return "C" + mid + " " + py + " " + mid + " " + y + " " + x + " " + y;
    })
    .join(" ");
  $("#chart").innerHTML =
    '<path d="' +
    line +
    '" fill="none" stroke="#ffe3a3" stroke-width="2"/>' +
    pts
      .map(
        ([x, y], i) =>
          '<circle cx="' +
          x +
          '" cy="' +
          y +
          '" r="' +
          (i === selected ? 5 : 3) +
          '" fill="white"/>',
      )
      .join("");
}
$("#hours").onclick = (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  selected = [...$("#hours").children].indexOf(btn);
  update();
  $("#hours").children[selected].focus({ preventScroll: true });
};
[...$("#unit").children].forEach(
  (btn, i) =>
    (btn.onclick = () => {
      fahrenheit = !!i;
      for (const other of $("#unit").children) other.setAttribute("aria-pressed", btn === other);
      update();
    }),
);
$("select").onchange = update;
update();
