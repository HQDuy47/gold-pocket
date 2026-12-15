import { $$, store } from './util.js';
import { closeAll } from './sheet.js';

const views = ['summary', 'read', 'charts', 'gloss', 'quiz'];

export { views };

export function show(v, noScroll) {
  if (!views.includes(v)) v = 'summary';
  // Hướng trượt theo vị trí tab: tab bên phải trượt vào từ phải, như app di động
  const prev = views.indexOf((document.querySelector('.view.on') || {}).id), next = views.indexOf(v);
  $$('.view').forEach(x => {
    x.classList.toggle('on', x.id === v);
    if (x.id === v && prev !== next) x.dataset.dir = prev < 0 ? '' : next > prev ? 'r' : 'l';
  });
  if (prev >= 0 && prev !== next && navigator.vibrate) navigator.vibrate(8);
  $$('nav.tabs button').forEach(b => b.dataset.v === v ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  store.set('view', v);
  if (!noScroll) window.scrollTo(0, v === 'read' ? store.get('scroll', 0) : 0);
}

// Hash: #s-<mục> nhảy tới mục trong tab Đọc, #f-<lưu đồ> nhảy tới thẻ lưu đồ, còn lại là tên tab
export function route() {
  closeAll();
  const h = location.hash.slice(1);
  if (h.startsWith('s-')) { show('read', true); jump(h.slice(2)); return; }
  if (h.startsWith('f-')) { show('charts', true); const el = document.getElementById(h); el && el.scrollIntoView(); return; }
  show(h || store.get('view', 'summary'));
}

export function jump(id, flashEl) {
  const el = flashEl || document.getElementById('h-' + id);
  if (!el) return;
  el.scrollIntoView({ block: 'start' });
  if (flashEl) {
    flashEl.classList.add('flash');
    setTimeout(() => flashEl.classList.remove('flash'), 2200);
  }
}

export function initTabs() {
  $$('nav.tabs button').forEach(b => b.onclick = () => { location.hash = b.dataset.v; });
  addEventListener('hashchange', route);
}
