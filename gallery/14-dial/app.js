const $ = (id) => document.getElementById(id);
const dialog = document.querySelector('dialog');
const feedback = document.querySelector('.feedback');
const keyboard = document.querySelector('.keyboard');
const loops = [
  { label: 'A / DRIFT', notes: [48, 55, 60, 63, 55, 58, 67, 63], on: '10110110' },
  { label: 'B / EMBER', notes: [45, 52, 60, 57, 64, 52, 67, 64], on: '11011101' },
  { label: 'C / ECHO', notes: [50, 57, 62, 65, 60, 64, 57, 53], on: '10011011' },
];
const initial = { tempo: 108, tone: 62 };
const values = { ...initial };
let index = 0,
  playing = false;
let muted = loops.map((loop) => Array.from(loop.on, (n) => n === '0'));
const keys = [],
  marks = [];

function edit(step) {
  muted[index][step] = !muted[index][step];
  paintKeys();
}
for (let i = 0; i < 8; i++) {
  const button = document.createElement('button');
  button.className = 'key step';
  button.innerHTML = '<span class="cap"><i></i><b>' + (i + 1) + '</b></span><span class="legend"></span>';
  button.onclick = () => edit(i);
  keys.push(button);
  keyboard.append(button);
  const mark = document.createElement('i');
  marks.push(mark);
  $('map').append(mark);
}
function paintKeys() {
  const loop = loops[index];
  $('bank').textContent = loop.label;
  keys.forEach((button, i) => {
    const note = loop.notes[i];
    const name =
      ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'][note % 12] +
      (Math.floor(note / 12) - 1);
    button.querySelector('.legend').textContent = name;
    button.setAttribute('aria-pressed', !muted[index][i]);
    button.setAttribute('aria-label', 'Step ' + (i + 1) + ', ' + name);
    marks[i].classList.toggle('on', !muted[index][i]);
  });
}

// The LCD and the oscillator share one set of harmonic amplitudes.
function harmonics() {
  const t = values.tone / 100;
  return [0, 1, 0.66 * t, 0.44 * t, 0.24 * t * t, 0.3 * t * t, 0, 0.19 * t * t];
}
function plot() {
  const shape = harmonics();
  let path = '';
  for (let x = 0; x <= 292; x++) {
    const phase = (x / 292) * Math.PI * 6;
    const sample = shape.reduce((sum, a, n) => sum + a * Math.sin(n * phase), 0);
    path += (x ? 'L' : 'M') + x + ' ' + (35 - 17 * sample).toFixed(2);
  }
  $('wave').setAttribute('d', path);
}
function setValue(id, next) {
  const dial = $(id);
  const min = Number(dial.getAttribute('aria-valuemin'));
  const max = Number(dial.getAttribute('aria-valuemax'));
  const value = (values[id] = Math.max(min, Math.min(max, Math.round(next))));
  dial.style.setProperty('--angle', -135 + (270 * (value - min)) / (max - min) + 'deg');
  dial.setAttribute('aria-valuenow', value);
  dial.setAttribute('aria-valuetext', value + (id === 'tempo' ? ' bpm' : ' percent'));
  if (id === 'tempo') $('speed').textContent = value;
  else {
    $('timbre').textContent = String(value).padStart(2, '0');
    plot();
    waveform = null;
  }
}

// Pointer capture keeps a vertical drag active off the face of the knob.
// Accumulate fractional values so crossing a key modifier never causes a jump.
function attachDial(id) {
  const dial = $(id);
  let pointer = null,
    x,
    y,
    raw,
    dragged;
  const min = +dial.getAttribute('aria-valuemin'),
    max = +dial.getAttribute('aria-valuemax');
  dial.onpointerdown = (e) => {
    if (pointer !== null || !e.isPrimary || e.button !== 0) return;
    dial.focus({ preventScroll: true });
    pointer = e.pointerId;
    x = e.clientX;
    y = e.clientY;
    raw = values[id];
    dragged = false;
    dial.setPointerCapture(pointer);
    dial.classList.add('moving');
  };
  dial.onpointermove = (e) => {
    if (pointer !== e.pointerId) return;
    const dx = e.clientX - x,
      dy = y - e.clientY;
    if (!dragged && Math.hypot(dx, dy) < 3) return;
    dragged = true;
    const delta = Math.abs(dy) >= Math.abs(dx) ? dy : dx;
    raw = Math.min(max, Math.max(min, raw + (delta * (max - min)) / (e.shiftKey ? 640 : 160)));
    setValue(id, raw);
    x = e.clientX;
    y = e.clientY;
  };
  function finish(e) {
    if (e.pointerId !== pointer) return;
    if (e.type === 'pointerup' && !dragged) {
      const bounds = dial.getBoundingClientRect();
      setValue(id, raw + (e.clientX < bounds.left + bounds.width / 2 ? -1 : 1));
    }
    pointer = null;
    dial.classList.remove('moving');
  }
  dial.onpointerup = dial.onpointercancel = dial.onlostpointercapture = finish;
  dial.onkeydown = (e) => {
    const delta = {
      ArrowLeft: -1,
      ArrowDown: -1,
      ArrowRight: 1,
      ArrowUp: 1,
      PageDown: -10,
      PageUp: 10,
      Home: min - values[id],
      End: max - values[id],
    };
    if (!Object.hasOwn(delta, e.key)) return;
    e.preventDefault();
    setValue(id, values[id] + delta[e.key]);
  };
}

// Schedule notes against audio time, then illuminate keys at their onset.
let audio,
  bus,
  waveform,
  tickTimer,
  sequence = 0,
  nextTime = 0,
  session = 0;
const lights = new Set();
function light(step) {
  keys.forEach((button, i) => {
    button.classList.toggle('live', i === step);
    marks[i].classList.toggle('live', i === step);
  });
}
function noteAt(midi, when, duration) {
  if (!waveform) {
    const imaginary = Float32Array.from(harmonics());
    waveform = audio.createPeriodicWave(new Float32Array(imaginary.length), imaginary);
  }
  const osc = audio.createOscillator();
  const envelope = audio.createGain();
  osc.setPeriodicWave(waveform);
  osc.frequency.value = 440 * 2 ** ((midi - 69) / 12);
  envelope.gain.setValueAtTime(0, when);
  envelope.gain.linearRampToValueAtTime(0.13, when + 0.012);
  envelope.gain.exponentialRampToValueAtTime(0.0001, when + duration);
  osc.connect(envelope).connect(bus);
  osc.start(when);
  osc.stop(when + duration + 0.01);
}
function schedule() {
  if (!playing) return;
  const now = audio.currentTime;
  if (nextTime < now - 0.1) nextTime = now;
  while (nextTime < now + 0.065) {
    const step = sequence;
    const duration = 30 / values.tempo;
    if (!muted[index][step]) noteAt(loops[index].notes[step], nextTime, duration * 0.98);
    const id = setTimeout(
      () => {
        lights.delete(id);
        light(step);
      },
      Math.max(0, nextTime - now) * 1000,
    );
    lights.add(id);
    sequence = (sequence + 1) % 8;
    nextTime += duration;
  }
}
function paintTransport() {
  $('state').textContent = playing ? 'PLAY' : 'STOP';
  $('play').setAttribute('aria-label', playing ? 'Stop' : 'Play');
  $('play').setAttribute('aria-pressed', playing);
  $('play').querySelector('.legend').textContent = playing ? 'Stop' : 'Play';
  $('playIcon').setAttribute('d', playing ? 'M6 4H26V24H6Z' : 'M7 3 27 14 7 25Z');
}
function stop() {
  session++;
  playing = false;
  clearInterval(tickTimer);
  lights.forEach(clearTimeout);
  lights.clear();
  if (bus) {
    const old = bus;
    old.gain.setTargetAtTime(0, audio.currentTime, 0.006);
    setTimeout(() => old.disconnect(), 45);
    bus = null;
  }
  light(-1);
  paintTransport();
}
async function toggle() {
  if (playing) return stop();
  const token = ++session;
  playing = true;
  paintTransport();
  feedback.textContent = '';
  try {
    audio ??= new AudioContext();
    await audio.resume();
    if (token !== session) return;
    bus = audio.createGain();
    bus.connect(audio.destination);
    sequence = 0;
    nextTime = audio.currentTime + 0.02;
    schedule();
    tickTimer = setInterval(schedule, 23);
  } catch {
    if (token === session) {
      stop();
      feedback.textContent = 'Could not start audio. Check your browser settings.';
    }
  }
}
function reset() {
  stop();
  index = 0;
  muted = loops.map((loop) => Array.from(loop.on, (n) => n === '0'));
  for (const id of Object.keys(initial)) setValue(id, initial[id]);
  paintKeys();
}
$('play').onclick = toggle;
$('pattern').onclick = () => {
  index = (index + 1) % loops.length;
  paintKeys();
};
$('guide').onclick = () => dialog.showModal();
$('close').onclick = () => dialog.close();
$('reset').onclick = () => {
  reset();
  feedback.textContent = 'Original patterns restored.';
};
document.addEventListener('pointerdown', () => {
  feedback.textContent = '';
});
document.addEventListener('keydown', (e) => {
  if (dialog.open || e.altKey || e.ctrlKey || e.metaKey) return;
  feedback.textContent = '';
  let button;
  if (/^[1-8]$/.test(e.key)) button = keys[+e.key - 1];
  if (e.key.toLowerCase() === 'p') button = $('pattern');
  if (e.code === 'Space' && !(e.target instanceof HTMLButtonElement)) button = $('play');
  if (!button) return;
  e.preventDefault();
  if (e.repeat) return;
  button.click();
  button.classList.add('held');
  setTimeout(() => button.classList.remove('held'), 115);
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && playing) stop();
});
window.addEventListener('pagehide', stop);
for (const id of Object.keys(initial)) attachDial(id);
reset();
