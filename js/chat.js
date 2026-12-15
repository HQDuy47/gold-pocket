import { $, esc, norm } from './util.js';
import { state } from './state.js';
import { closeAll } from './sheet.js';

// Markdown tối thiểu: **đậm**, gạch đầu dòng, đoạn văn; [s-id] thành link tới mục
export function md(text) {
  const title = id => {
    const h = state.B && state.B.find(b => b.t === 'h' && b.id === id);
    return h ? (state.V.titles[id] || h.x) : null;
  };
  const inline = s => esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\[s-([a-z0-9-]+)\]/g, (m, id) => { const t = title(id); return t ? '<a class="cite" href="#s-' + id + '">' + esc(t) + '</a>' : ''; });
  let html = '', list = false;
  for (const line of text.split('\n')) {
    const li = line.match(/^\s*[-*•]\s+(.*)/);
    if (li) { if (!list) { html += '<ul>'; list = true; } html += '<li>' + inline(li[1]) + '</li>'; continue; }
    if (list) { html += '</ul>'; list = false; }
    if (line.trim()) html += '<p>' + inline(line) + '</p>';
  }
  return html + (list ? '</ul>' : '');
}

// Từ quá phổ biến, không giúp phân biệt câu hỏi
const STOP = new Set('khi nao the sao gi la co khong duoc cho cua va voi nhu nhung cac mot thi bao lau nao benh nhan nguoi copd dung dieu tri thuoc'.split(' '));
const words = s => norm(s).split(/[^a-z0-9+]+/).filter(w => (w.length > 1 || /^[abe]$/.test(w)) && !STOP.has(w));

// Điểm = số từ của câu hỏi có trong câu mẫu + từ khóa; câu mẫu khớp đúng thứ tự được cộng thêm
export function rank(q, faq) {
  const qw = words(q), nq = norm(q.trim());
  if (!qw.length) return [];
  return faq.map((f, i) => {
    const hay = ' ' + words(f.q + ' ' + f.k).join(' ') + ' ';
    let s = qw.filter(w => hay.includes(' ' + w + ' ') || (w.length > 3 && hay.includes(w))).length / qw.length;
    if (norm(f.q).includes(nq)) s += 1;
    return { i, s };
  }).filter(r => r.s >= 0.5).sort((a, b) => b.s - a.s);
}

// Không có câu soạn sẵn: lấy các ý trong tóm tắt tiếng Việt chứa nhiều từ của câu hỏi nhất
function related(q) {
  const qw = words(q), V = state.V;
  if (!qw.length || !V) return [];
  const out = [];
  for (const id in V.sum) V.sum[id].forEach(x => {
    const n = ' ' + words(x).join(' ') + ' ', s = qw.filter(w => n.includes(' ' + w + ' ')).length;
    if (s >= Math.max(1, qw.length * 0.6)) out.push({ s, id, x });
  });
  return out.sort((a, b) => b.s - a.s).slice(0, 3);
}

const chips = idx => '<div class="chat-try">' + idx.map(i => '<button data-q="' + i + '">' + esc(state.F[i].q) + '</button>').join('') + '</div>';

function add(cls, html) {
  const el = document.createElement('div');
  el.className = 'msg ' + cls;
  el.innerHTML = html;
  $('#chatLog').append(el);
  el.scrollIntoView({ block: 'end' });
}

// Bấm một câu mẫu: gợi ý tiếp hai câu cùng chủ đề nhất theo từ khóa
function answer(i) {
  add('q', esc(state.F[i].q));
  answerBody(i, rank(state.F[i].k, state.F).map(r => r.i).filter(j => j !== i).slice(0, 2));
}

function ask(q) {
  if (!q.trim() || !state.F) return;
  const r = rank(q, state.F);
  if (r.length && (r.length === 1 || r[0].s > r[1].s)) { add('q', esc(q)); return answerBody(r[0].i, r.slice(1, 3).map(x => x.i)); }
  add('q', esc(q));
  if (r.length) return add('a', '<p>Ý bạn là câu nào?</p>' + chips(r.slice(0, 4).map(x => x.i)));
  const rel = related(q);
  if (rel.length) return add('a', '<p>Chưa có câu trả lời soạn sẵn. Các ý liên quan trong chương:</p>' + md(rel.map(x => '- ' + x.x + ' [s-' + x.id + ']').join('\n')));
  add('a', '<p>Chưa tìm thấy nội dung phù hợp. Thử dùng từ khóa khác, hoặc chọn một câu bên dưới.</p>' + chips(state.F.map((f, i) => i)));
}

function answerBody(i, next) {
  add('a', md(state.F[i].a) + (next.length ? chips(next) : ''));
}

export function initChat() {
  const box = $('#chat'), q = $('#chatQ');
  fetch('data/faq.json').then(r => r.json()).then(f => {
    state.F = f;
    $('#chatTry').outerHTML = '<div id="chatTry">' + chips(f.map((x, i) => i)) + '</div>';
  }).catch(() => { $('#chatTry').innerHTML = '<p class="msg err">Không tải được danh sách câu hỏi.</p>'; });
  $('#bChat').onclick = () => { box.classList.add('on'); $('#scrim').classList.add('on'); };
  box.addEventListener('click', e => {
    if (e.target.closest('[data-close]')) closeAll();
    if (e.target.closest('.cite')) closeAll();
    const t = e.target.closest('[data-q]');
    if (t) answer(+t.dataset.q);
  });
  $('#chatForm').onsubmit = e => { e.preventDefault(); const v = q.value; q.value = ''; ask(v); };
}
