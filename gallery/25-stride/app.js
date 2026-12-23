const $ = (id) => document.getElementById(id);
const dialog = document.querySelector('dialog');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const names = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const measures = [
  {
    title: 'Steps',
    unit: '',
    min: 2000,
    max: 25000,
    step: 1000,
    goal: 10000,
    colors: ['#123818', '#39db65', '#c5ff2f'],
  },
  {
    title: 'Active time',
    unit: ' min',
    min: 10,
    max: 120,
    step: 5,
    goal: 45,
    colors: ['#410e23', '#fa225f', '#ff6341'],
  },
  {
    title: 'Floors climbed',
    unit: ' floors',
    min: 3,
    max: 30,
    step: 1,
    goal: 12,
    colors: ['#092a44', '#0b9efb', '#4ff7fb'],
  },
];
const data = [
  [7340, 31, 8],
  [4250, 16, 4],
  [12560, 54, 14],
  [6380, 23, 7],
  [10240, 41, 10],
  [8642, 36, 14],
  [5148, 25, 6],
];
const pretty = (n) => n.toLocaleString('en-US');
const defaults = measures.map((m) => m.goal);
let goals = [...defaults],
  draft,
  selected = 5;
const fractions = (targets) => data[selected].map((value, i) => value / targets[i]);
const date = (day) => names[day] + ', Sep ' + (7 + day);

// Render three independent, continuous gradients. The shadow belongs to
// the leading end only. A completed ring retains a distinguishable overlap.
function draw(canvas, progress) {
  const ctx = canvas.getContext('2d');
  const scale = canvas.width / 528;
  const start = -Math.PI / 2,
    turn = 2 * Math.PI;
  ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.width / 2);
  ctx.clearRect(-264, -264, 528, 528);
  progress.forEach((amount, i) => {
    const [track, base, tip] = measures[i].colors;
    const r = 226 - 60 * i;
    const width = 54;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.strokeStyle = track;
    ctx.arc(0, 0, r, 0, turn);
    ctx.stroke();
    if (amount <= 0) return;
    const filled = Math.min(1, amount);
    const end = start + turn * filled;
    const gradient = ctx.createConicGradient(start, 0, 0);
    gradient.addColorStop(0, base);
    gradient.addColorStop(Math.min(0.998, filled), tip);
    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.arc(0, -r, width / 2, 0, turn);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, r, start, end);
    ctx.strokeStyle = gradient;
    ctx.stroke();
    // Keep the cap shadow off the arc behind it.
    ctx.save();
    ctx.rotate(end);
    ctx.beginPath();
    ctx.rect(r - width / 2, 0, width, width * 1.4);
    ctx.clip();
    ctx.fillStyle = tip;
    ctx.shadowColor = '#000b';
    ctx.shadowOffsetY = scale * 8 * Math.cos(end);
    ctx.shadowOffsetX = -scale * 8 * Math.sin(end);
    ctx.shadowBlur = scale * 12;
    ctx.beginPath();
    ctx.arc(r, 0, width / 2, 0, turn);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = tip;
    ctx.beginPath();
    ctx.arc(r * Math.cos(end), r * Math.sin(end), width / 2, 0, turn);
    ctx.fill();
    ctx.save();
    ctx.translate(0, -r);
    ctx.strokeStyle = '#091009';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (amount >= 1) {
      ctx.moveTo(-10, 0);
      ctx.lineTo(-3, 7);
      ctx.lineTo(11, -7);
    } else {
      ctx.moveTo(-5, -9);
      ctx.lineTo(5, 0);
      ctx.lineTo(-5, 9);
    }
    ctx.stroke();
    ctx.restore();
  });
}

// Interrupt an animation at the currently displayed value, not its old goal.
function painter(canvas) {
  let shown, frame;
  return (targets, label) => {
    cancelAnimationFrame(frame);
    canvas.setAttribute('aria-label', label);
    const goal = fractions(targets);
    if (!shown) {
      shown = goal;
      draw(canvas, shown);
      return;
    }
    const initial = shown.slice();
    const start = performance.now();
    function step(now) {
      const t = reduce.matches ? 1 : Math.max(0, Math.min(1, (now - start) / 470));
      const eased = 1 - (1 - t) ** 3;
      shown = goal.map((p, i) => initial[i] + (p - initial[i]) * eased);
      draw(canvas, shown);
      if (t < 1) frame = requestAnimationFrame(step);
    }
    step(start);
  };
}
const mainRings = painter($('rings')),
  preview = painter($('preview'));
const descriptions = (targets) =>
  measures
    .map((m, i) => m.title + ': ' + pretty(data[selected][i]) + ' of ' + pretty(targets[i]) + m.unit)
    .join(', ');
const maxima = measures.map((_, i) => Math.max(...data.map((row) => row[i])));
const days = data.map((row, day) => {
  const button = document.createElement('button');
  button.id = 'day' + day;
  button.setAttribute(
    'aria-label',
    date(day) + ', ' + pretty(row[0]) + ' steps, ' + row[1] + ' active minutes, ' + row[2] + ' floors',
  );
  row.forEach((number, i) => {
    const bar = document.createElement('span');
    bar.className = 'bar';
    bar.style.setProperty('--height', (100 * number) / maxima[i] + '%');
    bar.innerHTML = '<i></i>';
    button.append(bar);
  });
  const letter = document.createElement('b');
  letter.textContent = names[day][0];
  button.append(letter);
  button.onclick = () => select(day);
  $('week').append(button);
  return button;
});

function select(day) {
  selected = Math.max(0, Math.min(6, day));
  $('day').textContent = date(selected);
  days.forEach((button, i) => button.setAttribute('aria-pressed', i === selected));
  $('previous').disabled = selected === 0;
  $('next').disabled = selected === 6;
  data[selected].forEach((value, i) => {
    $('current' + i).textContent = pretty(value);
    $('target' + i).textContent = pretty(goals[i]);
  });
  const completed = fractions(goals).filter((n) => n >= 1).length;
  $('summary').textContent = completed + ' of 3 goals met';
  mainRings(goals, date(selected) + '. ' + descriptions(goals));
}
$('previous').onclick = () => select(selected - 1);
$('next').onclick = () => select(selected + 1);
document.addEventListener('keydown', (e) => {
  if (dialog.open || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  e.preventDefault();
  select(selected + (e.key === 'ArrowRight' ? 1 : -1));
  if (e.target.closest('#week')) days[selected].focus();
});

// Horizontal scrubbing is relative to the day where the gesture began.
// The vertical axis remains available for native page scrolling.
const display = document.querySelector('.display');
let gesture;
display.onpointerdown = (e) => {
  if (e.button !== 0 || !e.isPrimary) return;
  display.setPointerCapture(e.pointerId);
  gesture = { id: e.pointerId, x: e.clientX, day: selected };
};
display.onpointermove = (e) => {
  if (gesture?.id !== e.pointerId) return;
  const unit = Math.max(70, display.clientWidth / 5);
  const next = Math.max(0, Math.min(6, gesture.day + Math.round((gesture.x - e.clientX) / unit)));
  if (next !== selected) select(next);
};
display.onpointerup =
  display.onpointercancel =
  display.onlostpointercapture =
    () => {
      gesture = null;
    };

// Drafts preview immediately. Only submitting the form commits them.
function paintDraft() {
  measures.forEach((m, i) => {
    $('goal' + i).value = pretty(draft[i]) + m.unit;
    $('minus' + i).disabled = draft[i] <= m.min;
    $('plus' + i).disabled = draft[i] >= m.max;
  });
  $('caption').textContent =
    date(selected) + ' · ' + fractions(draft).filter((f) => f >= 1).length + ' of 3 goals met';
  preview(draft, descriptions(draft));
}
measures.forEach((m, i) => {
  const setting = document.createElement('div');
  setting.className = 'setting';
  setting.innerHTML =
    '<div><span>' + m.title + '</span><output id="goal' + i + '"></output></div><div class="stepper"></div>';
  const stepper = setting.querySelector('.stepper');
  for (const delta of [-1, 1]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.id = (delta < 0 ? 'minus' : 'plus') + i;
    button.textContent = delta < 0 ? '−' : '+';
    button.setAttribute('aria-label', (delta < 0 ? 'Decrease ' : 'Increase ') + m.title);
    button.onclick = () => {
      draft[i] = Math.min(m.max, Math.max(m.min, draft[i] + delta * m.step));
      paintDraft();
    };
    stepper.append(button);
  }
  $('settings').append(setting);
});
$('edit').onclick = () => {
  draft = [...goals];
  dialog.showModal();
  paintDraft();
};
$('restore').onclick = () => {
  draft = [...defaults];
  paintDraft();
};
$('cancel').onclick = () => dialog.close();
$('goals').onsubmit = (e) => {
  e.preventDefault();
  goals = [...draft];
  dialog.close();
  select(selected);
};
select(selected);
