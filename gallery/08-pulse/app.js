const $ = (s) => document.querySelector(s),
  plot = $("#plot");
const clock = (t) => new Date(t).toTimeString().slice(0, 8);
const scale = 120;
let minutes = 15,
  now = Date.now(),
  start = now,
  paused = false,
  cursor = null,
  series = [];

// All panels and readouts use one deterministic simulated timebase.
function sample(ms) {
  const t = (ms - start) / 7500;
  const hash = (n) => Math.sin(n * 53.64) * Math.sin(n * 12.23 + 2);
  const noise = (seed) => {
    const a = Math.floor(seed),
      f = seed - a;
    return (1 - f) * hash(a) + f * hash(a + 1);
  };
  const utilization =
    72 +
    9 * Math.sin(t * 0.21) +
    5 * Math.cos(t * 0.48) +
    4 * Math.sin(t * 0.057) +
    8 * noise(t + 1);
  const memory = 32 + 7 * Math.cos(t * 0.295) + 6 * Math.sin(t * 0.121) + 4 * noise(t + 3);
  const power = 1.15 + 0.023 * utilization + noise(t) * 0.12;
  return {
    ms,
    utilization,
    memory,
    power,
    bandwidth: 328 + 100 * Math.cos(t * 0.13) + 62 * noise(t + 2),
    temperature: 37 + utilization * 0.33 + 3 * noise(t + 7),
  };
}
function chart(id, points, min, max, color, spark = false) {
  const path = points
    .map(
      (n, i) =>
        (i ? "L" : "M") +
        ((i * 1000) / (points.length - 1)).toFixed(2) +
        " " +
        ((220 * (max - n)) / (max - min)).toFixed(2),
    )
    .join(" ");
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
    <stop stop-color="${color}" stop-opacity="${spark ? 0.24 : 0.29}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/>
  </linearGradient></defs>
  <path d="${path} L1000 220H0Z" fill="url(#${id})"/>
  <path d="${path}" vector-effect="non-scaling-stroke" stroke="${color}" stroke-width="${spark ? 1.5 : 2}" fill="none" stroke-linejoin="round"/>`;
}
function svg(body) {
  return `<svg viewBox="0 0 1000 220" preserveAspectRatio="none" aria-hidden="true">${body}</svg>`;
}
const metrics = [
  ["Compute", "utilization", "%", "#b9ff46", 1],
  ["HBM usage", "memory", "%", "#53edc9", 1],
  ["Fabric I/O", "bandwidth", "GB/s", "#8cc2ff", 0],
  ["Mean temp", "temperature", "°C", "#ffd38b", 1],
];
function render() {
  series = Array.from({ length: scale + 1 }, (_, i) =>
    sample(now + ((i - scale) * minutes * 60000) / scale),
  );
  const latest = series.at(-1);
  $("time").textContent = clock(now);
  $("#overview").innerHTML = metrics
    .map(([label, field, unit, color, digits], i) => {
      const values = series.slice(-34).map((s) => s[field]);
      const spark = chart(
        "spark" + i,
        values,
        Math.min(...values) - 1,
        Math.max(...values) + 1,
        color,
        true,
      );
      return `<article><span>${label}</span><div class="value">${latest[field].toFixed(digits)}<small>${unit}</small></div>${svg(spark)}</article>`;
    })
    .join("");
  $("#trace").innerHTML = svg(
    metrics
      .slice(0, 2)
      .map(([, field, , color]) =>
        chart(
          field,
          series.map((s) => s[field]),
          0,
          100,
          color,
        ),
      )
      .join(""),
  );
  $("#axis").innerHTML = series
    .filter((_, i) => i % 15 === 0)
    .map((s) => `<span>${minutes === 5 ? clock(s.ms) : clock(s.ms).slice(0, 5)}</span>`)
    .join("");
  $("#watts").textContent = latest.power.toFixed(2);
  $("#remaining").textContent = Math.round((1 - latest.power / 4) * 100) + "% headroom";
  const count = Math.round((60 * latest.power) / 4);
  $("#readout").setAttribute("pathLength", "60");
  $("#readout").setAttribute("stroke-dasharray", ".73 .27 ".repeat(count) + "0 60");
  $("#loads").innerHTML = Array.from({ length: 8 }, (_, i) => {
    // Phase offsets sum to zero so that the unrounded mean matches the chart.
    const pct =
      latest.utilization +
      Math.min(8, 100 - latest.utilization) * Math.sin((i * Math.PI) / 4 + (now - start) / 28000);
    const bars = Array.from(
      { length: 24 },
      (_, n) => `<i class="${n < Math.round(pct * 0.24) ? (pct >= 75 ? "lit" : "mid") : ""}"></i>`,
    ).join("");
    return `<div><div class="device">NPU 0${i}<span>${Math.round(pct)}%</span></div><div class="segments" aria-hidden="true">${bars}</div></div>`;
  }).join("");
  inspect(cursor);
}
function inspect(index) {
  cursor = index;
  const output = $("output"),
    line = $("#cursor"),
    i = index ?? scale,
    item = series[i];
  plot.setAttribute("aria-valuenow", i);
  const value = `${clock(item.ms)} | Compute ${item.utilization.toFixed(1)}% | HBM ${item.memory.toFixed(1)}%`;
  plot.setAttribute("aria-valuetext", value);
  output.hidden = line.hidden = index === null;
  if (output.hidden) return;
  const pos = (i / scale) * plot.clientWidth;
  line.style.left = pos + "px";
  output.innerHTML = value.replaceAll(" | ", "<br>");
  output.style.left = Math.max(0, Math.min(pos + 9, plot.clientWidth - output.offsetWidth)) + "px";
}
function point(e) {
  const box = plot.getBoundingClientRect();
  inspect(Math.min(scale, Math.max(0, Math.round((scale * (e.clientX - box.left)) / box.width))));
}
plot.onpointermove = plot.onpointerdown = point;
plot.onpointerleave = (e) => {
  if (e.pointerType === "mouse") inspect(null);
};
plot.onblur = () => inspect(null);
plot.onkeydown = (e) => {
  if (e.key === "Escape") return inspect(null);
  const delta = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
  if (delta) {
    e.preventDefault();
    inspect(Math.max(0, Math.min(scale, (cursor ?? scale) + delta)));
  }
};
document.querySelectorAll("nav button").forEach(
  (b) =>
    (b.onclick = () => {
      minutes = +b.dataset.range;
      document
        .querySelectorAll("nav button")
        .forEach((x) => x.setAttribute("aria-pressed", x === b));
      render();
    }),
);
$("#pause").onclick = () => {
  paused = !paused;
  $("#feed").textContent = paused ? "PAUSED" : "SIMULATED";
  $("#feed").classList.toggle("stopped", paused);
  const button = $("#pause");
  button.title = paused ? "Resume simulation" : "Pause simulation";
  button.setAttribute("aria-label", button.title);
  button.textContent = paused ? "▶" : "Ⅱ";
  if (!paused) {
    now = Date.now();
    render();
  }
};
render();
window.addEventListener("resize", () => inspect(cursor));
setInterval(() => {
  if (!paused) {
    now = Date.now();
    render();
  }
}, 3000);
