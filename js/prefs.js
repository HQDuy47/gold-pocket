import { store } from './util.js';

export const prefs = Object.assign({ fs: 17, sum: true, ref: false, g: true, theme: 'auto' }, store.get('prefs', {}));

export function applyPrefs() {
  document.documentElement.style.setProperty('--fs', prefs.fs + 'px');
  document.body.classList.toggle('nosum', !prefs.sum);
  document.body.classList.toggle('noref', !prefs.ref);
  document.body.classList.toggle('nog', !prefs.g);
  if (prefs.theme === 'auto') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = prefs.theme;
  // màu thanh trạng thái Android theo giao diện đã chọn
  document.querySelectorAll('meta[name=theme-color]').forEach(m => {
    if (!m.dataset.c) m.dataset.c = m.content;
    m.content = prefs.theme === 'auto' ? m.dataset.c : prefs.theme === 'dark' ? '#18120f' : '#fbf4e9';
  });
  store.set('prefs', prefs);
}
