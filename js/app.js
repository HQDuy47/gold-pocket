import { $, esc, store } from './util.js';
import { state } from './state.js';
import { openSheet } from './sheet.js';

// Những thứ làm trang chạy như một app: đọc tiếp, cài lên màn hình chính, báo có bản mới

const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const ios = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

// ---------- Đọc tiếp ----------
export function paintResume() {
  const el = $('#resume'), id = store.get('lastSec', null);
  if (!el || !state.B) return;
  const h = id && state.B.find(b => b.t === 'h' && b.id === id);
  el.hidden = !h;
  if (!h) return;
  // #read đưa về đúng vị trí cuộn đã lưu, không chỉ đầu mục
  el.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1zM12 6v14"/></svg>' +
    '<span><b>Đọc tiếp</b>' + esc(state.V.titles[id] || h.x) + '</span><small>tr. ' + h.pg + '</small>';
}

// ---------- Cài app ----------
let deferred = null;

const canInstall = () => !standalone() && (deferred || ios());

export function installHTML() {
  return canInstall() ? '<h3>Ứng dụng</h3><div class="row">Cài lên màn hình chính, đọc được cả khi mất mạng <button class="btn o" data-install>Cài app</button></div>' : '';
}

function paintInstall() {
  const b = $('#bInstall');
  if (b) b.hidden = !canInstall();
}

async function install() {
  if (deferred) {
    deferred.prompt();
    await deferred.userChoice.catch(() => {});
    deferred = null;
    paintInstall();
    return;
  }
  openSheet('<h3>Cài app trên iPhone, iPad</h3><ol class="steps-ios">' +
    '<li>Mở trang này bằng <b>Safari</b>.</li>' +
    '<li>Chạm nút <b>Chia sẻ</b> (hình vuông có mũi tên đi lên) ở thanh dưới.</li>' +
    '<li>Chọn <b>Thêm vào MH chính</b>, rồi chạm <b>Thêm</b>.</li></ol>' +
    '<p class="cap">Sau khi cài, mở app từ biểu tượng GOLD 2026 trên màn hình chính; app đọc được cả khi mất mạng.</p>' +
    '<div class="acts"><button class="btn o" data-close>Đã hiểu</button></div>');
}

// ---------- Báo có bản mới ----------
function showUpdate() {
  if ($('#upd')) return;
  const d = document.createElement('div');
  d.id = 'upd';
  d.className = 'upd';
  d.setAttribute('role', 'status');
  d.innerHTML = '<span>Đã có bản mới của sổ tay.</span><button class="btn">Tải lại</button>';
  d.querySelector('button').onclick = () => location.reload();
  document.body.append(d);
  requestAnimationFrame(() => d.classList.add('on'));
}

function initSW() {
  if (!('serviceWorker' in navigator) || !isSecureContext) return;
  let had = !!navigator.serviceWorker.controller;
  // service worker mới chiếm quyền sau một lần deploy: lần đầu cài thì im lặng, các lần sau mới báo
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) showUpdate(); had = true; });
  navigator.serviceWorker.register('sw.js').then(reg => {
    // mở lại app từ nền thì kiểm tra bản mới
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
  }).catch(() => {});
}

// ---------- Lên đầu trang ----------
function initTop() {
  const b = $('#toTop');
  if (!b) return;
  let tk = 0;
  const upd = () => { tk = 0; b.hidden = scrollY < innerHeight * 1.5; };
  addEventListener('scroll', () => { if (!tk) tk = requestAnimationFrame(upd); }, { passive: true });
  addEventListener('hashchange', () => requestAnimationFrame(upd));
  b.onclick = () => { scrollTo({ top: 0, behavior: 'smooth' }); if (navigator.vibrate) navigator.vibrate(5); };
  upd();
}

export function initApp() {
  initTop();
  initSW();
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; paintInstall(); });
  addEventListener('appinstalled', () => { deferred = null; paintInstall(); });
  const b = $('#bInstall');
  if (b) b.dataset.install = '';
  document.addEventListener('click', e => { if (e.target.closest('[data-install]')) install(); });
  addEventListener('hashchange', paintResume);
  paintInstall();
}
