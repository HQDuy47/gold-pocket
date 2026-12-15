import { $, esc, store } from './util.js';
import { state } from './state.js';
import { buzz } from './motion.js';

const ROUND = 10;
let Q = [], deck = [], n = 0, score = 0, streak = 0, best = 0, wrong = [], picked = false;
// Câu từng trả lời sai: { chỉ số câu trong quiz.json: số lần sai }; trả lời đúng thì bỏ khỏi danh sách
// shortcut: khoá theo vị trí câu trong quiz.json, nếu sắp xếp lại file thì danh sách cũ lệch câu; khi đó đổi sang id riêng cho từng câu
let miss = {};
const AGAIN = 5; // tối đa số câu hỏi lại trong một lượt

// Fisher-Yates; đáp án đúng luôn là o[0] trong dữ liệu, nên phải xáo khi hiển thị
export function shuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

const title = id => (state.V && state.V.titles[id]) || id;
const cite = id => '<a class="cite" href="#s-' + id + '">' + esc(title(id)) + '</a>';

function start() {
  const again = shuffle(Object.keys(miss).map(Number).filter(i => Q[i])).slice(0, AGAIN);
  const rest = shuffle(Q.map((_, i) => i).filter(i => !again.includes(i))).slice(0, ROUND - again.length);
  deck = shuffle([...again, ...rest]).map(i => ({ ...Q[i], idx: i, again: again.includes(i), opts: shuffle(Q[i].o.map((t, k) => ({ t, ok: k === 0 }))) }));
  n = 0; score = 0; streak = 0; wrong = [];
  ask();
}

const barHTML = () => '<span>Câu ' + (n + 1) + '/' + deck.length + '</span><span class="qz-pts">' + score + ' điểm</span>' +
  (streak > 1 ? '<span class="qz-streak">Đúng liền ' + streak + ' câu</span>' : '');

function ask() {
  const c = deck[n];
  picked = false;
  $('#qz').innerHTML =
    '<div class="qz-bar">' + barHTML() + '</div>' +
    '<div class="qz-prog"><i style="transform:scaleX(' + (n / deck.length) + ')"></i></div>' +
    (c.again ? '<p class="qz-again">Câu bạn từng trả lời sai</p>' : '') +
    '<h2 class="qz-q">' + esc(c.q) + '</h2>' +
    '<ol class="qz-opts">' + c.opts.map((o, i) => '<li style="--d:' + (i + 1) + '"><button data-i="' + i + '"><kbd>' + (i + 1) + '</kbd><span>' + esc(o.t) + '</span></button></li>').join('') + '</ol>' +
    '<div class="qz-fb" id="qzFb" aria-live="polite"></div>';
  $('#qz').scrollIntoView({ block: 'start', behavior: 'smooth' });
}

function pick(i) {
  if (picked) return;
  picked = true;
  const c = deck[n], ok = c.opts[i].ok;
  if (ok) { score++; streak++; buzz(12); delete miss[c.idx]; } else { streak = 0; wrong.push(c); buzz([30, 50, 30]); miss[c.idx] = (miss[c.idx] || 0) + 1; }
  store.set('quizMiss', miss);
  document.querySelectorAll('.qz-opts button').forEach((b, j) => {
    b.setAttribute('aria-disabled', 'true');
    if (c.opts[j].ok) b.classList.add('ok');
    else if (j === i) b.classList.add('no');
  });
  $('.qz-bar').innerHTML = barHTML();
  if (ok) $('.qz-pts').classList.add('bump');
  $('.qz-prog i').style.transform = 'scaleX(' + ((n + 1) / deck.length) + ')';
  const last = n === deck.length - 1;
  $('#qzFb').innerHTML = '<p class="qz-verdict ' + (ok ? 'ok' : 'no') + '">' + (ok ? 'Chính xác.' : 'Chưa đúng.') + '</p>' +
    '<p>' + esc(c.e) + ' ' + cite(c.s) + '</p>' +
    '<button class="btn" data-next>' + (last ? 'Xem kết quả' : 'Câu tiếp') + '</button>';
  $('#qzFb [data-next]').focus({ preventScroll: true });
  // Đưa phần giải thích và nút Câu tiếp vào tầm nhìn; scroll-margin chừa chỗ cho thanh tab dưới
  $('#qzFb').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

function finish() {
  const pct = score / deck.length, nb = score > best;
  if (nb) { best = score; store.set('quizBest', best); }
  const msg = pct === 1 ? 'Tuyệt đối. Bạn nắm chương 3 rất chắc.' : pct >= .7 ? 'Tốt lắm. Xem lại vài câu sai bên dưới.' : pct >= .4 ? 'Khá rồi. Đọc lại các mục được gợi ý rồi thử lần nữa.' : 'Cần ôn thêm. Bấm vào tên mục để đọc lại.';
  $('#qz').innerHTML =
    '<div class="qz-end"><p class="qz-score"><b>' + score + '</b>/' + deck.length + '</p><p>' + msg + '</p>' +
    '<p class="cap">' + (nb ? 'Kỷ lục mới!' : 'Kỷ lục của bạn: ' + best + '/' + ROUND) + '</p>' +
    (nMiss() ? '<p class="cap">Còn ' + nMiss() + ' câu cần ôn lại; lượt sau sẽ hỏi lại.</p>' : '') +
    '<button class="btn" data-start>Chơi lại</button></div>' +
    (wrong.length ? '<h3 class="qz-h">Các câu trả lời sai</h3><ul class="qz-rev">' + wrong.map(c =>
      '<li><p>' + esc(c.q) + '</p><p class="qz-ans">Đáp án: <b>' + esc(c.o[0]) + '</b></p><p>' + cite(c.s) + '</p></li>').join('') + '</ul>' : '');
  $('#qz').scrollIntoView({ block: 'start', behavior: 'smooth' });
  // Điểm đếm từ 0 lên trong khoảng 1 giây
  const el = $('.qz-score b'), t0 = performance.now();
  if (!score) return;
  const tick = t => { const p = Math.min(1, (t - t0) / 1000); el.textContent = Math.round(score * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(tick); };
  el.textContent = 0;
  requestAnimationFrame(tick);
}

const nMiss = () => Object.keys(miss).filter(i => Q[i]).length;

function intro() {
  $('#qz').innerHTML = '<div class="qz-start"><p>' + ROUND + ' câu trắc nghiệm ngẫu nhiên từ ' + Q.length + ' câu về dự phòng và điều trị COPD. Mỗi câu có giải thích và link tới mục gốc.</p>' +
    (best ? '<p class="cap">Kỷ lục của bạn: ' + best + '/' + ROUND + '</p>' : '') +
    (nMiss() ? '<p class="qz-again">Có ' + nMiss() + ' câu bạn từng trả lời sai. Lượt này sẽ hỏi lại ' + Math.min(nMiss(), AGAIN) + ' câu trong số đó.</p>' : '') +
    '<button class="btn" data-start>Bắt đầu</button></div>';
}

export function initQuiz() {
  best = store.get('quizBest', 0);
  miss = store.get('quizMiss', {});
  const box = $('#qz');
  fetch('data/quiz.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(q => { Q = q; intro(); })
    .catch(() => { box.innerHTML = '<p>Không tải được câu hỏi. Hãy tải lại trang.</p>'; });
  box.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.start !== undefined) start();
    else if (b.dataset.next !== undefined) { n++; n < deck.length ? ask() : finish(); }
    else if (b.dataset.i !== undefined) pick(+b.dataset.i);
  });
  // Phím 1 đến 4 để chọn, Enter để sang câu tiếp
  addEventListener('keydown', e => {
    if (!$('#quiz').classList.contains('on') || e.target.closest('input,textarea')) return;
    const k = +e.key;
    if (k >= 1 && k <= 4 && !picked && deck[n]) { e.preventDefault(); pick(k - 1); }
  });
}
