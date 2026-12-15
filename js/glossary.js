import { $, esc, norm } from './util.js';
import { state } from './state.js';

let gIdx = {};
let gRe = null;

// Lập chỉ mục thuật ngữ và một regex khớp từ dài nhất trước
export function buildGloss() {
  gIdx = {};
  state.G.forEach(([k, v, n, al]) => {
    // Từ viết tắt / viết hoa (ICS, LABA, FEV1) thì khớp phân biệt hoa thường
    const cs = /[A-Z0-9]/.test(k) && k === k.toUpperCase() || /^[A-Z]/.test(k) && /[A-Z].*[A-Z]/.test(k);
    const e = { k, v, n: n || '', cs };
    [k, ...(al || [])].forEach(t => { gIdx[cs ? t : t.toLowerCase()] = e; if (!cs) gIdx[t] = e; });
  });
  const terms = Object.keys(gIdx)
    .filter((t, i, a) => a.indexOf(t) === i)
    .sort((a, b) => b.length - a.length)
    .map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  gRe = new RegExp('(?<![A-Za-z0-9-])(?:' + terms.join('|') + ')(?![A-Za-z0-9])', 'gi');
}

// Gạch chân lần xuất hiện đầu tiên của mỗi thuật ngữ trong một mục (seen theo mục)
function gl(s, seen) {
  if (!gRe) return esc(s);
  let out = '', last = 0, mm;
  gRe.lastIndex = 0;
  while ((mm = gRe.exec(s))) {
    const m = mm[0], e = gIdx[m] || gIdx[m.toLowerCase()];
    if (!e || (e.cs && !gIdx[m])) continue;
    out += esc(s.slice(last, mm.index));
    if (seen.has(e.k) || e.k === 'COPD') out += esc(m);
    else { seen.add(e.k); out += '<span class="g" data-g="' + esc(e.k) + '">' + esc(m) + '</span>'; }
    last = mm.index + m.length;
  }
  return out + esc(s.slice(last));
}

// Số trích dẫn "(12)" hay "(3-5, 8)" thành <sup>; bỏ qua (1), (2) vì thường là đánh số liệt kê
const REF = /\((\d{1,3}(?:\s*[-,]\s*\d{1,3})*)\)/g;
export function linkify(t, seen) {
  let out = '', last = 0;
  const parts = [];
  t.replace(REF, (m, g, i) => { const n = parseInt(g); if (/[-,]/.test(g) || n >= 3) parts.push([i, m.length, g]); return m; });
  for (const [i, len, g] of parts) {
    out += gl(t.slice(last, i), seen) + '<sup class="r">' + esc(g.replace(/\s/g, '')) + '</sup>';
    last = i + len;
  }
  return out + gl(t.slice(last), seen);
}

export function renderGl() {
  const q = norm($('#gq').value.trim());
  const list = state.G
    .filter(g => !q || norm(g[0] + ' ' + g[1] + ' ' + (g[2] || '') + ' ' + (g[3] || []).join(' ')).includes(q))
    .sort((a, b) => a[0].localeCompare(b[0], 'en', { sensitivity: 'base' }));
  $('#gcnt').textContent = list.length + ' thuật ngữ';
  $('#gl').innerHTML = list.map(g => '<li><b>' + esc(g[0]) + '</b><span class="v">' + esc(g[1]) + '</span>' + (g[2] ? '<small>' + esc(g[2]) + '</small>' : '') + '</li>').join('');
}

export function initGlossaryView() {
  $('#gq').oninput = renderGl;
}
