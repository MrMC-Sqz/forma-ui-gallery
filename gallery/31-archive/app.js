const $ = (id) => document.getElementById(id);
const records = [
  ['alps', 'Dolomites', '意大利 · 多洛米蒂山脉', 'Marek Piwnicki', '2048 × 1321', '暖色夕照落在起伏的山峰上'],
  ['coast', 'Vík', '冰岛 · 维克海岸', 'Job Savelsberg', '2048 × 1365', '海浪在黑色沙滩上留下一道白色浪线'],
  ['dunes', 'Great Dunes', '美国 · 科罗拉多沙丘', 'Simon Schwyter', '2048 × 1365', '晴空下交叠的沙丘'],
  ['moraine', 'Moraine Lake', '加拿大 · 梦莲湖', 'Andrew Svk', '1920 × 1280', '林木和雪山围绕的蓝绿色湖面'],
  ['oahu', 'Oʻahu', '美国 · 瓦胡岛', 'Austin Schmid', '1920 × 1280', '俯瞰深色山崖和碧绿的海湾'],
  ['flakstad', 'Flakstad', '挪威 · 弗拉克斯塔', 'Ben Wicks', '1920 × 1280', '夜空中的极光映在浅水上'],
].map(([id, name, place, artist, size, alt]) => ({
  id,
  name,
  place,
  artist,
  size,
  alt,
  src: '../23-lumen/' + id + '.webp',
}));
const byId = (id) => records.find((record) => record.id === id);
const pad = (n) => String(n).padStart(2, '0');

// Only the ID sets change. Restoring an item never changes the source order.
const bin = new Set(),
  removed = new Set();
const visible = (inBin) => records.filter((p) => !removed.has(p.id) && bin.has(p.id) === inBin);
let inBin = false,
  selected = records[0].id,
  lastMove = null,
  pending = null;
const thumbnails = new Map();
for (const p of records) {
  const button = document.createElement('button');
  button.setAttribute('aria-label', '查看 ' + p.name);
  button.id = 'thumb-' + p.id;
  const img = document.createElement('img');
  img.src = p.src;
  img.alt = '';
  button.append(img);
  button.onclick = () => {
    selected = p.id;
    render();
  };
  thumbnails.set(p.id, button);
  $('film').append(button);
}

function render(message = '') {
  const current = visible(inBin);
  const photo = current.find((item) => item.id === selected) || current[0];
  selected = photo?.id;
  $('total').textContent = pad(visible(false).length);
  $('bin').textContent = pad(bin.size);
  $('library').setAttribute('aria-pressed', !inBin);
  $('trash').setAttribute('aria-pressed', inBin);
  $('empty').hidden = !!photo;
  $('view').hidden = $('film').hidden = !photo;
  $('status').textContent = message || (inBin ? '回收站' : '作品集') + ' · ' + current.length + ' 张照片';
  if (!photo) {
    $('emptyTitle').textContent = inBin ? '回收站为空' : '作品集为空';
    const exhausted = removed.size === records.length;
    $('emptyHint').textContent = exhausted
      ? '本次演示中的照片均已移除。'
      : inBin
        ? '移入回收站的照片会出现在这里。'
        : '你可以在回收站中恢复照片。';
    $('other').textContent = exhausted ? '重置演示' : inBin ? '回到作品集' : '查看回收站';
    return;
  }
  const index = current.indexOf(photo);
  $('position').textContent = pad(index + 1);
  $('collection').textContent = pad(current.length);
  $('prev').disabled = $('next').disabled = current.length < 2;
  $('name').textContent = photo.name;
  $('place').textContent = photo.place;
  $('artist').textContent = photo.artist;
  $('dimensions').textContent = photo.size;
  $('photo').src = photo.src;
  $('photo').alt = photo.alt;
  $('move').hidden = inBin;
  $('restore').hidden = $('delete').hidden = !inBin;
  for (const p of records) {
    const button = thumbnails.get(p.id);
    button.hidden = !current.includes(p);
    button.setAttribute('aria-pressed', p.id === selected);
  }
}

function dismiss() {
  $('toast').hidden = true;
  lastMove = null;
}
function collection(next) {
  const changing = next !== inBin;
  dismiss();
  inBin = next;
  if (changing) selected = null;
  render();
}
function navigate(offset) {
  const current = visible(inBin);
  if (current.length < 2) return;
  const position = current.findIndex((p) => p.id === selected);
  selected = current[(position + offset + current.length) % current.length].id;
  render();
  if ($('film').contains(document.activeElement)) thumbnails.get(selected).focus();
}
function neighbor() {
  const current = visible(inBin);
  const index = current.findIndex((p) => p.id === selected);
  return (current[index + 1] || current[index - 1])?.id;
}
function returnFocus() {
  (selected ? $(inBin ? 'restore' : 'move') : $('other')).focus({ preventScroll: true });
}
$('library').onclick = () => collection(false);
$('trash').onclick = () => collection(true);
$('other').onclick = () => {
  if (removed.size === records.length) {
    removed.clear();
    collection(false);
  } else collection(!inBin);
  $(inBin ? 'trash' : 'library').focus();
};
$('prev').onclick = () => navigate(-1);
$('next').onclick = () => navigate(1);
document.addEventListener('keydown', (e) => {
  if ($('confirm').open || e.altKey) return;
  if (e.ctrlKey || e.metaKey) {
    if (lastMove && !e.shiftKey && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      $('undo').click();
    }
    return;
  }
  if (e.key === 'ArrowLeft') navigate(-1);
  if (e.key === 'ArrowRight') navigate(1);
  if (e.key === 'Escape' && lastMove) $('close').click();
});

// Moving is reversible without an interrupting dialog. Undo is associated
// with the original photo even if the user has since navigated elsewhere.
$('move').onclick = () => {
  if (inBin || !selected) return;
  lastMove = selected;
  selected = neighbor();
  bin.add(lastMove);
  render();
  $('toast').hidden = false;
  $('feedback').textContent = '已将「' + byId(lastMove).name + '」移至回收站';
  $('undo').focus({ preventScroll: true });
};
$('close').onclick = () => {
  dismiss();
  returnFocus();
};
function restore(id) {
  if (!bin.has(id)) return;
  dismiss();
  bin.delete(id);
  selected = id;
  inBin = false;
  render('已恢复「' + byId(id).name + '」');
  returnFocus();
}
$('undo').onclick = () => restore(lastMove);
$('restore').onclick = () => restore(selected);

// Only the explicit confirmation acts on this snapshot. Neither Escape nor
// the cancel button goes through the removal path.
$('delete').onclick = () => {
  if (!inBin || !bin.has(selected)) return;
  pending = selected;
  const photo = byId(pending);
  $('mini').src = photo.src;
  $('question').textContent = '永久删除「' + photo.name + '」？';
  $('confirm').showModal();
  $('cancel').focus({ preventScroll: true });
};
function cancelRemoval() {
  pending = null;
  $('confirm').close();
  $('delete').focus({ preventScroll: true });
}
$('cancel').onclick = cancelRemoval;
$('confirm').oncancel = (e) => {
  e.preventDefault();
  cancelRemoval();
};
$('destroy').onclick = () => {
  if (!pending || !bin.has(pending)) return;
  const previous = pending;
  pending = null;
  selected = neighbor();
  bin.delete(previous);
  removed.add(previous);
  $('confirm').close();
  render('已永久移除「' + byId(previous).name + '」');
  returnFocus();
};
render();
