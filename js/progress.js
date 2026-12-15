import { $, store } from './util.js';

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
      if (reading) store.set('scroll', Math.round(h.scrollTop));
    });
  }, { passive: true });
}
