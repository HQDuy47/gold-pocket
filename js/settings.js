import { $, $$ } from './util.js';
import { prefs, applyPrefs } from './prefs.js';
import { openSheet } from './sheet.js';

const toggle = (id, label, on) => '<label class="row">' + label + ' <input type="checkbox" id="' + id + '" ' + (on ? 'checked' : '') + '></label>';

export function initSettings() {
  $('#bSet').onclick = () => {
    openSheet('<h3>Hiển thị</h3>' +
      '<div class="row">Cỡ chữ <span class="fsz"><button data-f="-1" aria-label="Nhỏ hơn">A−</button><button data-f="1" aria-label="Lớn hơn">A+</button></span></div>' +
      toggle('oSum', 'Hiện tóm tắt tiếng Việt', prefs.sum) +
      toggle('oG', 'Gạch chân thuật ngữ để tra', prefs.g) +
      toggle('oRef', 'Hiện số trích dẫn tài liệu', prefs.ref) +
      '<div class="acts"><button class="btn o" data-close>Xong</button></div>');
    $$('.fsz button').forEach(b => b.onclick = () => { prefs.fs = Math.min(24, Math.max(14, prefs.fs + +b.dataset.f)); applyPrefs(); });
    $('#oSum').onchange = e => { prefs.sum = e.target.checked; applyPrefs(); };
    $('#oG').onchange = e => { prefs.g = e.target.checked; applyPrefs(); };
    $('#oRef').onchange = e => { prefs.ref = e.target.checked; applyPrefs(); };
  };
}
