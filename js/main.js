import { $, $$, esc } from './util.js';
import { state } from './state.js';
import { applyPrefs } from './prefs.js';
import { initOverlays, openDrawer, closeAll } from './sheet.js';
import { route, initTabs } from './router.js';
import { buildGloss, renderGl, initGlossaryView } from './glossary.js';
import { renderDoc, tocHTML, initReader } from './reader.js';
import { initSearch, goResult } from './search.js';
import { initSettings } from './settings.js';
import { initProgress } from './progress.js';
import { initChat } from './chat.js';
import { initQuiz } from './quiz.js';
import { initMotion } from './motion.js';
import { initCalc } from './calc.js';
import { initMarks } from './marks.js';
import { initApp, paintResume } from './app.js';

applyPrefs();
initOverlays();
initTabs();
initReader();
initSearch();
initSettings();
initGlossaryView();
initProgress();
initChat();
initQuiz();
initCalc();

initApp();
$('#bToc').onclick = openDrawer;

// Nút trong bottom sheet: [data-close] đóng, [data-go] mở một kết quả tìm kiếm
$('#sheet').addEventListener('click', e => {
  if (e.target.closest('[data-close]')) closeAll();
  const r = e.target.closest('[data-go]');
  if (r) { closeAll(); goResult(r.dataset.go); }
});

// Dải chip lối tắt tới từng thẻ lưu đồ
$('#chips').innerHTML = $$('#charts .card').map(c => '<a href="#' + c.id + '">' + esc(c.querySelector('h2').textContent) + '</a>').join('');

// Ẩn màn hình khởi động khi nội dung đã dựng xong; giữ tối thiểu 0,5 giây để không nháy
function bootDone() {
  const b = $('#boot');
  if (!b) return;
  setTimeout(() => { b.classList.add('done'); setTimeout(() => b.remove(), 500); }, Math.max(0, 500 - performance.now()));
}

const load = f => fetch('data/' + f).then(r => { if (!r.ok) throw new Error(f + ': HTTP ' + r.status); return r.json(); });

Promise.all(['ch3.json', 'ch3_vi.json', 'glossary.json'].map(load)).then(([b, v, g]) => {
  state.B = b; state.V = v; state.G = g;
  buildGloss();
  $('#ov').innerHTML = v.overview.map(x => '<li>' + esc(x) + '</li>').join('');
  $('#sToc').innerHTML = tocHTML();
  $('#dToc').innerHTML = tocHTML();
  renderDoc();
  renderGl();
  initMarks();
  paintResume();
  route();
  initMotion();
  bootDone();
}).catch(err => {
  $('#doc').innerHTML = '<p>Không tải được nội dung (' + esc(err.message) + '). Hãy tải lại trang.</p>';
  route();
  initMotion();
  bootDone();
});
