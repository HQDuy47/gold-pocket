import { $, $$ } from './util.js';
import { closeAll } from './sheet.js';

export const buzz = p => { if (navigator.vibrate) navigator.vibrate(p); };

// Kéo một bảng theo ngón tay; thả quá ngưỡng (hoặc vuốt nhanh) thì đóng, không thì bật về
function draggable(el, axis, canStart, sign) {
  let x0 = 0, y0 = 0, t0 = 0, d = 0, on = false, locked = false;
  el.addEventListener('touchstart', e => {
    if (!el.classList.contains('on') || !canStart(e)) return;
    const t = e.touches[0];
    x0 = t.clientX; y0 = t.clientY; t0 = Date.now(); d = 0; on = true; locked = false;
  }, { passive: true });
  el.addEventListener('touchmove', e => {
    if (!on) return;
    const t = e.touches[0], dx = t.clientX - x0, dy = t.clientY - y0;
    const main = axis === 'y' ? dy : dx, cross = axis === 'y' ? dx : dy;
    if (!locked) {
      if (Math.abs(main) < 8 && Math.abs(cross) < 8) return;
      // chỉ nhận khi kéo đúng hướng đóng; kéo hướng khác để trình duyệt cuộn bình thường
      if (Math.abs(cross) > Math.abs(main) || main * sign <= 0) { on = false; return; }
      locked = true;
      el.style.transition = 'none';
    }
    d = Math.max(0, main * sign);
    el.style.transform = axis === 'y' ? 'translateY(' + d + 'px)' : 'translateX(' + (-d) + 'px)';
    if (e.cancelable) e.preventDefault();
  }, { passive: false });
  el.addEventListener('touchend', () => {
    if (!on) return;
    on = false;
    el.style.transition = '';
    el.style.transform = '';
    if (!locked) return;
    const fast = d / Math.max(1, Date.now() - t0) > 0.6;
    if (d > 90 || fast) { closeAll(); buzz(6); }
  });
}

// Vuốt ngang trên nội dung để sang tab bên cạnh
function tabSwipe() {
  let x0 = 0, y0 = 0, t0 = 0, ok = false;
  const scrollsX = el => {
    for (; el && el !== document.body; el = el.parentElement) {
      if (el.scrollWidth > el.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return true;
    }
    return false;
  };
  const main = $('main');
  main.addEventListener('touchstart', e => {
    const t = e.touches[0];
    ok = e.touches.length === 1 && !$('#scrim').classList.contains('on') &&
      !e.target.closest('input,textarea,table,.chips,.qz-opts') && !scrollsX(e.target);
    x0 = t.clientX; y0 = t.clientY; t0 = Date.now();
  }, { passive: true });
  main.addEventListener('touchend', e => {
    if (!ok) return;
    const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0;
    if (Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * 0.6 || Date.now() - t0 > 600) return;
    if (getSelection().toString()) return;
    const tabs = $('nav.tabs button').map(b => b.dataset.v);
    const cur = tabs.indexOf(($('.view.on') || {}).id), next = cur + (dx < 0 ? 1 : -1);
    if (cur >= 0 && next >= 0 && next < tabs.length) location.hash = tabs[next];
  }, { passive: true });
}

// Thẻ và danh sách hiện dần khi cuộn tới; chỉ gắn khi có IntersectionObserver nên không có JS vẫn thấy đủ
function reveal() {
  if (!('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('js');
  const io = new IntersectionObserver(entries => {
    let k = 0;
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.style.transitionDelay = Math.min(k++, 6) * 60 + 'ms';
      e.target.classList.add('rv-in');
      io.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
  $$('#charts .card, #ov li, #sToc li, #gl li, .qz-start').forEach(el => { el.classList.add('rv'); io.observe(el); });
}

export function initMotion() {
  draggable($('#sheet'), 'y', e => !!e.target.closest('.grab') || ($('#sheet').scrollTop <= 0 && !e.target.closest('textarea')), 1);
  draggable($('#chat'), 'y', e => !!e.target.closest('.grab,.chat-top') || (!!e.target.closest('.chat-log') && $('#chatLog').scrollTop <= 0), 1);
  draggable($('#drawer'), 'x', () => true, -1);
  tabSwipe();
  reveal();
  $$('#dToc li').forEach((li, k) => li.style.setProperty('--k', Math.min(k, 14)));
  // rung nhẹ khi chạm nút chính
  document.addEventListener('click', e => { if (e.target.closest('.btn, nav.tabs button, .chat-try button')) buzz(5); });
}
