import { $, $$, esc, gt } from './util.js';

export function openSheet(html) {
  $('#sheetBody').innerHTML = html;
  $('#sheet').classList.add('on');
  $('#scrim').classList.add('on');
}

export function openDrawer() {
  $('#drawer').classList.add('on');
  $('#scrim').classList.add('on');
}

export function closeAll() {
  $('#sheet').classList.remove('on');
  $('#drawer').classList.remove('on');
  $('#chat').classList.remove('on');
  $('#scrim').classList.remove('on');
  $$('.tx.sel').forEach(x => x.classList.remove('sel'));
}

export function termHTML(e) {
  return '<h3>' + esc(e.k) + '</h3><div class="v">' + esc(e.v) + '</div>' +
    (e.n ? '<p class="nt">' + esc(e.n) + '</p>' : '') +
    '<div class="acts"><a class="btn o" href="' + gt(e.k) + '" target="_blank" rel="noopener">Google Dịch</a>' +
    '<button class="btn o" data-close>Đóng</button></div>';
}

export function initOverlays() {
  $('#scrim').onclick = closeAll;
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });
  $('#drawer').addEventListener('click', e => { if (e.target.closest('a')) closeAll(); });
}
