const $ = (id) => document.getElementById(id);
// Stable print detail across reloads. The reflection is strongest below the sun.
let seed = 73;
function random() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
for (let i = 0; i < 500; i++) {
  const x = 77 + random() * 426;
  const y = 291 + random() * 192;
  const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
  const length = 2 + random() * 32;
  line.setAttribute("d", "M" + x + " " + y + "l" + length + " -1h3l-" + length + " 2Z");
  line.setAttribute("fill", Math.abs(x - 272) < random() * 110 ? "#ffe3a3" : "#72291f");
  line.setAttribute("opacity", 0.3 + random() * 0.5);
  $("ripples").append(line);
}

const songs = [
  {
    name: "Golden Hour",
    bpm: 84,
    roots: [53, 50, 48, 55],
    melody: [76, 0, 72, 69, 0, 72, 0, 67, 69, 0, 72, 0, 76, 79, 76, 0],
  },
  {
    name: "Salt Air",
    bpm: 96,
    roots: [57, 53, 55, 48],
    melody: [69, 71, 72, 0, 76, 0, 72, 69, 67, 0, 64, 0, 69, 0, 0, 72],
  },
  {
    name: "Night Ferry",
    bpm: 72,
    roots: [50, 55, 52, 57],
    melody: [62, 0, 69, 65, 0, 0, 67, 0, 71, 0, 69, 0, 67, 64, 0, 0],
  },
];
const chords = {
  48: [60, 64, 67, 71],
  50: [60, 62, 65, 69],
  52: [59, 62, 64, 67],
  53: [60, 64, 65, 69],
  55: [59, 62, 65, 69],
  57: [60, 64, 67, 71],
};
const $seek = $("seek");
const rows = document.querySelector(".tracks");
let current = 0,
  context,
  source,
  gain,
  start = 0,
  offset = 0,
  repeat = false;
let lastVolume = 55;
const lengthOf = (song) => (64 * 60) / song.bpm;
const clock = (seconds) =>
  Math.floor(seconds / 60) + ":" + String(Math.floor(seconds) % 60).padStart(2, "0");
const time = () =>
  source ? Math.min(lengthOf(songs[current]), context.currentTime - start) : offset;

// Render a short original trio arrangement in memory. Seeking starts another
// source from the same buffer without changing pitch or drifting with the UI.
function synthesize(song) {
  const rate = 24000;
  const buffer = context.createBuffer(1, Math.ceil(lengthOf(song) * rate), rate);
  const samples = buffer.getChannelData(0);
  const beat = 60 / song.bpm;
  function key(note, when, span, volume, decay) {
    const omega = 2 * Math.PI * 440 * 2 ** ((note - 69) / 12);
    const begin = Math.round(when * rate);
    const count = Math.min(samples.length - begin, Math.round(span * rate));
    for (let i = 0; i < count; i++) {
      const t = i / rate;
      const envelope = Math.min(1, t * 84, (count - i) / 900) * Math.exp(-t * decay);
      samples[begin + i] +=
        volume * envelope * (Math.sin(omega * t) + 0.18 * Math.sin(2.003 * omega * t));
    }
  }
  for (let i = 0; i < 64; i++) {
    const root = song.roots[Math.floor(i / 4) % 4];
    const when = beat * i;
    if (i % 4 === 0 || i % 4 === 2) {
      const downbeat = i % 4 === 0;
      key(root - (downbeat ? 12 : 5), when, 1.8 * beat, 0.21, 2.8);
      chords[root].forEach((n, j) =>
        key(n, when + (downbeat ? 0 : 0.48 * beat) + j * 0.018, beat * 1.5, 0.062, 2.1),
      );
    }
    for (let j = 0; j < 2; j++) {
      const note = song.melody[(2 * i + j) % 16];
      const accent = when + j * beat * 0.56;
      if (note) key(note - (i >= 32 ? 12 : 0), accent, beat * 0.96, 0.13, 3.3);
      for (let k = 0; k < 1800; k++) {
        const index = Math.round(accent * rate) + k;
        if (index < samples.length) samples[index] += (random() - 0.5) * 0.07 * Math.exp(-k / 475);
      }
    }
  }
  return buffer;
}
function stop() {
  if (!source) return;
  source.onended = null;
  source.stop();
  source.disconnect();
  source = null;
}
function play() {
  try {
    if (!context) {
      context = new AudioContext();
      gain = context.createGain();
      gain.gain.value = Number($("volume").value) / 100;
      gain.connect(context.destination);
      volume();
    }
    context.resume().catch(failed);
    stop();
    const song = songs[current];
    song.audio ??= synthesize(song);
    if (offset >= lengthOf(song)) offset = 0;
    source = context.createBufferSource();
    source.buffer = song.audio;
    source.connect(gain);
    source.onended = () => select(repeat ? current : current + 1, true);
    start = context.currentTime - offset;
    source.start(0, offset);
    $("error").hidden = true;
    render();
  } catch {
    failed();
  }
}
function failed() {
  stop();
  $("error").hidden = false;
  render();
}
function toggle() {
  if (!source) return play();
  offset = time();
  stop();
  render();
}
function select(index, resume = !!source) {
  stop();
  current = (index + songs.length) % songs.length;
  offset = 0;
  if (resume) play();
  else render();
}
function volume() {
  const value = Number($("volume").value);
  if (value > 0) lastVolume = value;
  $("volume").style.setProperty("--value", value + "%");
  $("mute").setAttribute("aria-pressed", !value);
  $("mute").setAttribute("aria-label", value ? "Mute" : "Unmute");
  if (gain) gain.gain.setTargetAtTime(value / 100, context.currentTime, 0.012);
}
function position() {
  const seconds = time();
  $seek.value = seconds;
  $seek.style.setProperty("--value", (seconds / $seek.max) * 100 + "%");
  $seek.setAttribute("aria-valuetext", clock(seconds));
  $("elapsed").textContent = clock(seconds);
}
function render() {
  const song = songs[current];
  $("track").textContent = song.name;
  $("status").textContent = source ? "NOW PLAYING" : offset ? "PAUSED" : "ON THE TURNTABLE";
  $("duration").textContent = clock(lengthOf(song));
  $("play").setAttribute("aria-label", source ? "Pause" : "Play");
  $("symbol").setAttribute("d", source ? "M5 3H10V21H5ZM14 3H19V21H14Z" : "M6 3 21 12 6 21Z");
  document.body.classList.toggle("playing", !!source);
  Array.from(rows.children).forEach((button, i) =>
    button.setAttribute("aria-current", i === current),
  );
  $seek.max = lengthOf(song);
  position();
}
songs.forEach((song, i) => {
  const row = document.createElement("button");
  row.innerHTML =
    "<small>0" + (i + 1) + "</small>" + song.name + "<span>" + clock(lengthOf(song)) + "</span>";
  row.onclick = () => (i === current ? toggle() : select(i, true));
  rows.append(row);
});
$("play").onclick = toggle;
$("next").onclick = () => select(current + 1);
$("previous").onclick = () => select(current - 1);
$("repeat").onclick = () => {
  repeat = !repeat;
  $("repeat").setAttribute("aria-pressed", repeat);
};
$("mute").onclick = () => {
  $("volume").value = Number($("volume").value) ? 0 : lastVolume;
  volume();
};
$("volume").oninput = volume;
$seek.oninput = () => {
  offset = Number($seek.value);
  if (source) play();
  else render();
};
setInterval(() => {
  if (source) position();
}, 100);
volume();
render();
