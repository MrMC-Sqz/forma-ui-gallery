const $ = (id) => document.getElementById(id);
const page = document.body;
const steps = [...document.querySelectorAll('li')];
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
let attempt = 0;

function display(state, action, message, stage = 0) {
  const waiting = state === 'running';
  page.dataset.state = state;
  $('config').disabled = waiting;
  $('deploy').type = waiting ? 'button' : 'submit';
  $('deploy').setAttribute('aria-disabled', String(waiting));
  $('deploy').setAttribute('aria-busy', String(waiting));
  $('action').textContent = action;
  $('notice').textContent = message;
  const active = { idle: 'ready', running: 'active', failed: 'error' };
  steps.forEach((item, i) => {
    item.dataset.step = i < stage ? 'done' : i === stage ? active[state] : 'pending';
  });
}
function idle() {
  display('idle', '开始部署', '所有操作仅在浏览器内模拟。');
}
function clearError() {
  $('project').removeAttribute('aria-invalid');
  $('validation').hidden = true;
}
$('config').addEventListener('input', (event) => {
  if (event.target.id === 'project') clearError();
  idle();
});
$('fault').onclick = () => {
  const checked = $('fault').getAttribute('aria-checked') === 'true';
  $('fault').setAttribute('aria-checked', !checked);
  idle();
};

function invalidProject() {
  const value = $('project').value.trim();
  if (!value || !/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,31}$/.test(value)) {
    $('validation').textContent = '用字母或数字开头，可包含短横线和下划线。';
    $('validation').hidden = false;
    $('project').setAttribute('aria-invalid', 'true');
    $('project').focus();
    return true;
  }
  return false;
}

// The form is the only entry to the asynchronous operation, including Enter.
// Keep the primary button focusable while its submit behavior is suspended.
$('publish').onsubmit = async (event) => {
  event.preventDefault();
  if (page.dataset.state === 'running') return;
  if (page.dataset.state === 'success') {
    $('details').showModal();
    return;
  }
  if (invalidProject()) return;
  clearError();
  const data = new FormData($('publish'));
  const fail = $('fault').getAttribute('aria-checked') === 'true';
  const job = 'RLY-' + String(++attempt).padStart(4, '0');
  $('deploy').focus({ preventScroll: true });

  function phase(index, progress, text) {
    $('deploy').style.setProperty('--progress', progress);
    display('running', text, job + ' · ' + text, index);
  }
  phase(0, 0.18, '正在校验代码');
  await wait(340);
  phase(1, 0.48, '正在构建应用');
  await wait(480);
  if (fail) {
    $('fault').setAttribute('aria-checked', 'false');
    display('failed', '重试部署', '构建超时。配置已保留，可直接重试。', 1);
    return;
  }
  phase(2, 0.86, '正在发布版本');
  await wait(470);
  $('job').textContent = job;
  $('projectOut').textContent = data.get('project').trim();
  $('branchOut').textContent = data.get('branch');
  $('envOut').textContent = data.get('env');
  display('success', '查看部署结果', job + ' · 部署成功，修改配置可再次部署。', 3);
};
$('help').onclick = () => $('about').showModal();
document.querySelectorAll('.dismiss').forEach((button) => {
  button.onclick = () => button.closest('dialog').close();
});
idle();
