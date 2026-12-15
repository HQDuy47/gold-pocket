import { $, esc, norm } from './util.js';
import { state } from './state.js';
import { openSheet } from './sheet.js';
import { show, jump } from './router.js';
import { renderGl } from './glossary.js';

let RES = [];

function doSearch(raw) {
  const { B, V, G } = state;
  const q = norm(raw.trim());
  const box = $('#sr');
  if (q.length < 2) { box.innerHTML = ''; return; }
  RES = [];
  let html = '';
  // Trích đoạn quanh chỗ khớp; norm() giữ nguyên độ dài nên chỉ số dùng chung được
  const hl = t => {
    const i = norm(t).indexOf(q);
    if (i < 0) return esc(t.slice(0, 140));
    const s = Math.max(0, i - 50);
    return (s ? '…' : '') + esc(t.slice(s, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length, i + q.length + 90)) + '…';
  };
  const item = (r, inner) => { RES.push(r); return '<li><button data-go="' + (RES.length - 1) + '">' + inner + '</button></li>'; };

  const gr = G.filter(g => norm(g[0] + ' ' + g[1] + ' ' + (g[3] || []).join(' ')).includes(q)).slice(0, 6);
  if (gr.length) html += '<li class="gh">Thuật ngữ</li>' + gr.map(g => item({ t: 'g', g }, '<b>' + esc(g[0]) + '</b>: ' + esc(g[1]))).join('');

  const vr = [];
  for (const id in V.sum) V.sum[id].forEach(x => { if (norm(x).includes(q)) vr.push([id, x]); });
  if (vr.length) html += '<li class="gh">Tóm tắt tiếng Việt (' + vr.length + ')</li>' + vr.slice(0, 12).map(([id, x]) => item({ t: 's', id }, hl(x) + '<small>' + esc(V.titles[id] || '') + '</small>')).join('');

  const er = [];
  let sec = '';
  B.forEach((b, i) => { if (b.t === 'h') sec = b.id; if ((b.t === 'p' || b.t === 'li') && norm(b.x).includes(q)) er.push([i, sec]); });
  if (er.length) html += '<li class="gh">Toàn văn tiếng Anh (' + er.length + ')</li>' + er.slice(0, 30).map(([i, s]) => item({ t: 'p', i }, hl(B[i].x) + '<small>' + esc(V.titles[s] || '') + '</small>')).join('');

  box.innerHTML = html || '<li class="gh">Không tìm thấy kết quả.</li>';
}

export function goResult(k) {
  const r = RES[+k];
  if (!r) return;
  if (r.t === 'g') { location.hash = 'gloss'; $('#gq').value = r.g[0]; renderGl(); return; }
  if (r.t === 's') { location.hash = 's-' + r.id; return; }
  history.replaceState(null, '', '#read');
  show('read', true);
  jump(null, document.querySelector('.tx[data-i="' + r.i + '"]'));
}

export function initSearch() {
  $('#bSearch').onclick = () => {
    openSheet('<input class="inp" id="sq" type="search" placeholder="Tìm trong chương (Anh hoặc Việt, không dấu)" autocomplete="off"><ul class="res" id="sr"><li class="gh">Ví dụ: azithromycin, oxy, đợt cấp, eosinophil, vắc xin</li></ul>');
    const q = $('#sq');
    setTimeout(() => q.focus(), 250); // chờ sheet trượt lên xong
    q.oninput = () => doSearch(q.value);
  };
}
