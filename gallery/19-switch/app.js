// Four native buttons share one model with their scene layers.
const $ = (id) => document.getElementById(id);
const controls = ['night', 'lamp', 'shade', 'fan'];
const room = { night: false, lamp: false, shade: false, fan: true };
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let timers = [];

function paint() {
  for (const key of controls) {
    $(key).setAttribute('aria-checked', room[key]);
    document.body.classList.toggle(key, room[key]);
  }
  const count = controls.slice(1).filter((key) => room[key]).length;
  $('summary').textContent =
    (room.night ? 'Nightfall' : 'Daylight') + '  ·  ' + count + ' device' + (count === 1 ? '' : 's') + ' on';
  if (!timers.length) $('routineLabel').textContent = room.night ? 'Start the day' : 'Wind down';
}

function cancelRoutine() {
  timers.forEach(clearTimeout);
  timers = [];
  $('routine').setAttribute('aria-busy', 'false');
}
for (const key of controls) {
  $(key).onclick = () => {
    cancelRoutine();
    room[key] = !room[key];
    paint();
  };
}

// A second press or any manual edit supersedes all uncommitted steps.
function routine() {
  cancelRoutine();
  const night = !room.night;
  const schedule = [
    [0, 'night', night],
    [160, 'lamp', night],
    [290, 'fan', !night],
    [370, 'shade', night],
  ];
  if (reduce.matches) {
    for (const [, key, next] of schedule) room[key] = next;
    paint();
    return;
  }
  $('routine').setAttribute('aria-busy', 'true');
  $('routineLabel').textContent = night ? 'Winding down…' : 'Opening up…';
  for (const [delay, key, next] of schedule)
    timers.push(
      setTimeout(() => {
        room[key] = next;
        paint();
      }, delay),
    );
  timers.push(
    setTimeout(() => {
      cancelRoutine();
      paint();
    }, 1190),
  );
}
$('routine').onclick = routine;
paint();
