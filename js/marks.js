import { $, $$, esc, store } from './util.js';
import { state } from './state.js';
import { openSheet, closeAll } from './sheet.js';

// Đánh dấu và ghi chú theo mục, lưu trên máy: { idMục: { b: true, n: 'ghi chú' } }
let M = store.get('marks', {});

const head = id => state.B.find(b => b.t === 'h' && b.id === id);
const secTitle = id => state.V.titles[id] || (head(id) || {}).x || id;
const link = id => location.origin + location.pathname + '#s-' + id;

export function shareText(id) {
  const sm = state.V.sum[id] || [], h = head(id);
  return secTitle(id) + '\n' + sm.map(x => '- ' + x).join('\n') + (sm.length ? '\n' : '') + '(GOLD 2026, Chương 3, tr. ' + (h ? h.pg : '') + ')';
}

function save() {
  for (const k in M) if (!M[k].b && !M[k].n) delete M[k];
  store.set('marks', M);
  paint();
}

let tt;
export function toast(msg) {
  let t = $('#toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(tt);
  tt = setTimeout(() => t.classList.remove('on'), 2200);
}

export function paint() {
  $$('.sec-acts').forEach(a => {
    const m = M[a.dataset.sec] || {}, b = a.querySelector('[data-act=mark]'), n = a.nextElementSibling;
    b.setAttribute('aria-pressed', m.b ? 'true' : 'false');
    b.querySelector('span').textContent = m.b ? 'Đã đánh dấu' : 'Đánh dấu';
    a.querySelector('[data-act=note] span').textContent = m.n ? 'Sửa ghi chú' : 'Ghi chú';
    n.hidden = !m.n;
    n.textContent = m.n || '';
  });
  // danh sách trong ngăn mục lục, theo thứ tự mục trong chương
  const ids = state.B.filter(b => b.t === 'h' && M[b.id]).map(b => b.id), box = $('#dMarks');
  box.hidden = !ids.length;
  box.innerHTML = ids.length ? '<h3>Đã lưu</h3><ul class="toclist">' + ids.map(id =>
    '<li><a href="#s-' + id + '"><span>' + esc(secTitle(id)) + (M[id].n ? '<em>' + esc(M[id].n) + '</em>' : '') + '</span><small>' +
    (M[id].b ? 'đánh dấu' : 'ghi chú') + '</small></a></li>').join('') + '</ul>' : '';
}

function note(id) {
  const m = M[id] || {};
  openSheet('<p class="cap">Ghi chú cho mục: ' + esc(secTitle(id)) + '</p>' +
    '<textarea class="inp note-ta" id="noteTa" rows="5" maxlength="2000" aria-label="Ghi chú">' + esc(m.n || '') + '</textarea>' +
    '<p class="cap">Ghi chú chỉ lưu trên máy này.</p>' +
    '<div class="acts"><button class="btn" id="noteSave">Lưu</button>' +
    (m.n ? '<button class="btn o" id="noteDel">Xoá ghi chú</button>' : '') + '<button class="btn o" data-close>Huỷ</button></div>');
  const ta = $('#noteTa');
  ta.focus({ preventScroll: true });
  $('#noteSave').onclick = () => {
    const v = ta.value.trim();
    M[id] = { ...m, n: v }; save(); closeAll(); toast(v ? 'Đã lưu ghi chú' : 'Đã xoá ghi chú');
  };
  if (m.n) $('#noteDel').onclick = () => { M[id] = { ...m, n: '' }; save(); closeAll(); toast('Đã xoá ghi chú'); };
}

async function share(id) {
  const text = shareText(id), url = link(id);
  if (navigator.share) {
    try { await navigator.share({ title: secTitle(id), text, url }); } catch (_) { /* người dùng huỷ */ }
    return;
  }
  try { await navigator.clipboard.writeText(text + '\n' + url); toast('Đã chép tóm tắt mục và link'); }
  catch (_) { toast('Không chép được trên trình duyệt này'); }
}

export function initMarks() {
  $('#doc').addEventListener('click', e => {
    const b = e.target.closest('.sec-acts button');
    if (!b) return;
    const id = b.parentElement.dataset.sec, act = b.dataset.act;
    if (act === 'mark') {
      const m = M[id] || {};
      M[id] = { ...m, b: !m.b };
      save();
      toast(M[id] && M[id].b ? 'Đã đánh dấu mục' : 'Đã bỏ đánh dấu');
    } else if (act === 'note') note(id);
    else if (act === 'share') share(id);
  });
  paint();
}
