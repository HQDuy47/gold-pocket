import { $, $$, store } from './util.js';

let current = null;

// Đánh dấu mục đang đọc trong mục lục (cột trái trên desktop, ngăn kéo trên điện thoại)
function markSection() {
  let id = null;
  for (const h of $$('#doc h2[id], #doc h3[id]')) {
    if (h.getBoundingClientRect().top > 120) break;
    id = h.id.slice(2);
  }
  if (id === current) return;
  current = id;
  if (id) store.set('lastSec', id);
  $$('#dToc a[aria-current]').forEach(a => a.removeAttribute('aria-current'));
  const a = id && $('#dToc a[href="#s-' + id + '"]');
  if (!a) return;
  a.setAttribute('aria-current', 'location');
  // giữ mục đang đọc trong tầm nhìn của cột mục lục
  const box = $('#drawer'), r = a.getBoundingClientRect(), b = box.getBoundingClientRect();
  if (r.top < b.top + 60 || r.bottom > b.bottom - 20) box.scrollTop += r.top - b.top - b.height / 3;
}

// Thanh tiến độ đọc và nhớ vị trí cuộn, chỉ khi đang ở tab Đọc
export function initProgress() {
  let tk = 0;
  addEventListener('scroll', () => {
    if (tk) return;
    tk = requestAnimationFrame(() => {
      tk = 0;
      const h = document.documentElement;
      const reading = $('#read').classList.contains('on');
      const p = h.scrollTop / (h.scrollHeight - h.clientHeight || 1);
      $('#prog').style.width = (reading ? p * 100 : 0) + '%';
      if (reading) { store.set('scroll', Math.round(h.scrollTop)); markSection(); }
    });
  }, { passive: true });
}
