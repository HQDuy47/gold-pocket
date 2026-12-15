import { store } from './util.js';

export const prefs = Object.assign({ fs: 17, sum: true, ref: false, g: true }, store.get('prefs', {}));

export function applyPrefs() {
  document.documentElement.style.setProperty('--fs', prefs.fs + 'px');
  document.body.classList.toggle('nosum', !prefs.sum);
  document.body.classList.toggle('noref', !prefs.ref);
  document.body.classList.toggle('nog', !prefs.g);
  store.set('prefs', prefs);
}
