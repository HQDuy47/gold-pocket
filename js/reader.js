import { $, $$, esc, gt } from './util.js';
import { state } from './state.js';
import { prefs } from './prefs.js';
import { linkify } from './glossary.js';
import { openSheet, termHTML } from './sheet.js';

// id mục trong chương → [id thẻ lưu đồ, nhãn link]
const FIG = {
  initial: ['f-initial', 'Điều trị khởi đầu'],
  followup: ['f-follow', 'Điều trị theo dõi'],
  'laba-ics': ['f-laba-ics', 'Đang dùng LABA+ICS'],
  inhalers: ['f-inhaler', 'Chọn dụng cụ hít'],
  oxygen: ['f-ltot', 'Chỉ định LTOT'],
  ventilation: ['f-niv', 'Hỗ trợ thông khí'],
  rehab: ['f-rehab', 'Phục hồi chức năng'],
  vaccines: ['f-vax', 'Tiêm chủng'],
  smoking: ['f-smoke', 'Cai thuốc lá'],
  climate: ['f-climate', 'Nhiệt độ'],
  mortality: ['f-mort', 'Giảm tử vong'],
  interventional: ['f-interv', 'Can thiệp'],
  transplant: ['f-tx', 'Ghép phổi'],
  pharma: ['f-abe', 'Phân nhóm ABE'],
};

const sumHTML = (sm, label, open) =>
  '<details class="sumbox"' + (open ? ' open' : '') + '><summary>' + label + '</summary><ul>' + sm.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul></details>';

// Khối: h (tiêu đề), pg (số trang), sub (tiêu đề phụ), li (mục danh sách, d=2 là cấp 2), còn lại là đoạn văn
export function renderDoc() {
  const { B, V } = state;
  let h = '', seen = new Set(), inList = false, secId = '';
  const close = () => { if (inList) { h += '</ul>'; inList = false; } };
  B.forEach((b, i) => {
    if (b.t !== 'li') close();
    if (b.t === 'h') {
      seen = new Set();
      secId = b.id;
      const vt = V.titles[b.id] || '', tag = 'h' + b.l, sm = V.sum[b.id];
      h += '<' + tag + ' id="h-' + b.id + '">' + esc(b.x) + (vt ? '<span class="vt">' + esc(vt) + '</span>' : '') + '</' + tag + '>';
      h += '<div class="sec-acts" data-sec="' + b.id + '"><button class="sa" data-act="mark" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg><span>Đánh dấu</span></button><button class="sa" data-act="note"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/></svg><span>Ghi chú</span></button><button class="sa" data-act="share"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 14v6h14v-6"/></svg><span>Chia sẻ</span></button></div><p class="mynote" hidden></p>';
      if (sm) h += sumHTML(sm, 'Tóm tắt tiếng Việt', true);
      const fig = FIG[b.id];
      if (fig) h += '<a class="figref" href="#' + fig[0] + '">Xem lưu đồ: ' + esc(fig[1]) + '</a>';
    } else if (b.t === 'pg') {
      h += '<div class="pg">Trang ' + b.n + '</div>';
    } else if (b.t === 'sub') {
      h += '<p class="sub">' + esc(b.x) + '</p>';
    } else if (b.t === 'li') {
      if (!inList) { h += '<ul class="lst">'; inList = true; }
      h += '<li class="tx' + (b.d === 2 ? ' d2' : '') + '" data-i="' + i + '" data-s="' + secId + '">' + linkify(b.x, seen) + '</li>';
    } else {
      h += '<p class="tx" data-i="' + i + '" data-s="' + secId + '">' + linkify(b.x, seen) + '</p>';
    }
  });
  close();
  $('#doc').innerHTML = h + '<p class="note">Hết chương 3. Các chương khác sẽ được bổ sung dần.</p>';
}

export function tocHTML() {
  const { B, V } = state;
  return B.filter(b => b.t === 'h' && b.l <= 3)
    .map(b => '<li><a class="l' + b.l + '" href="#s-' + b.id + '"><span>' + esc(V.titles[b.id] || b.x) + '</span><small>tr. ' + b.pg + '</small></a></li>')
    .join('');
}

// Chạm thuật ngữ: mở nghĩa. Chạm đoạn văn: chọn đoạn, mở tóm tắt mục, dịch, sao chép
export function initReader() {
  $('#doc').addEventListener('click', e => {
    const { B, V, G } = state;
    const g = e.target.closest('.g');
    if (g && prefs.g) {
      const t = G.find(x => x[0] === g.dataset.g);
      if (t) openSheet(termHTML({ k: t[0], v: t[1], n: t[2] }));
      return;
    }
    if (window.getSelection && String(window.getSelection()).length > 1) return; // đang bôi đen chữ
    const p = e.target.closest('.tx');
    if (!p) return;
    const b = B[+p.dataset.i], sec = p.dataset.s;
    $$('.tx.sel').forEach(x => x.classList.remove('sel'));
    p.classList.add('sel');
    const sm = V.sum[sec];
    openSheet('<p class="cap">Đoạn đã chọn · ' + esc(V.titles[sec] || '') + '</p>' +
      (sm ? sumHTML(sm, 'Tóm tắt tiếng Việt của mục này', false) : '') +
      '<div class="acts"><a class="btn" href="' + gt(b.x) + '" target="_blank" rel="noopener">Dịch đoạn này (Google Dịch)</a>' +
      '<button class="btn o" id="cpy">Sao chép</button><button class="btn o" data-close>Đóng</button></div>');
    $('#scrim').classList.remove('on'); // để đoạn đang chọn vẫn nhìn rõ
    $('#cpy').onclick = async ev => {
      try { await navigator.clipboard.writeText(b.x); ev.target.textContent = 'Đã chép'; } catch (_) { ev.target.textContent = 'Không chép được'; }
    };
  });
}
