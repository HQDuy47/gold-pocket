import { $ } from './util.js';

// Xếp nhóm GOLD A/B/E theo thẻ "Phân nhóm GOLD ABE" và thuốc khởi đầu theo Hình 3.8
export function abe({ ex, hosp, mmrc, cat }) {
  if (ex === 2 || hosp === 1) return 'E';
  if (ex == null || hosp == null) return null;
  if (mmrc == null && cat == null) return null;
  return (mmrc != null && mmrc >= 2) || (cat != null && cat >= 10) ? 'B' : 'A';
}

const RX = {
  A: '<b>Một thuốc giãn phế quản</b>, ngắn hoặc dài; ưu tiên tác dụng dài nếu có điều kiện, trừ khi chỉ khó thở rất thỉnh thoảng.',
  B: '<b>LABA + LAMA.</b> Nếu không phù hợp: LABA hoặc LAMA đơn. Tìm và điều trị bệnh đồng mắc.',
};
const WHY = {
  A: '0 đến 1 đợt cấp vừa, không nhập viện; triệu chứng ít (mMRC 0 đến 1, CAAT™ dưới 10).',
  B: '0 đến 1 đợt cấp vừa, không nhập viện; triệu chứng nhiều (mMRC từ 2 hoặc CAAT™ từ 10).',
  E: 'Từ 2 đợt cấp vừa, hoặc ít nhất 1 đợt cấp phải nhập viện trong năm qua, bất kể triệu chứng.',
};

const num = v => (v === '' || v == null ? null : +v);

function read(f) {
  const d = new FormData(f);
  return { ex: num(d.get('ex')), hosp: num(d.get('hosp')), mmrc: num(d.get('mmrc')), cat: num(d.get('cat')), eos: num(d.get('eos')) };
}

function rxE(eos) {
  if (eos != null && eos >= 300) return '<b>LABA + LAMA + ICS</b>, vì bạch cầu ái toan máu từ 300/µL. Không khuyến khích LABA + ICS.';
  if (eos != null) return '<b>LABA + LAMA.</b> Bạch cầu ái toan máu dưới 300/µL nên chưa thêm ICS. Không khuyến khích LABA + ICS.';
  return '<b>LABA + LAMA.</b> Cân nhắc LABA + LAMA + ICS nếu bạch cầu ái toan máu từ 300/µL. Không khuyến khích LABA + ICS.';
}

export function render(x) {
  const g = abe(x);
  if (!g) {
    const need = x.ex == null || x.hosp == null ? 'Chọn số đợt cấp vừa và có nhập viện hay không.' : 'Thêm điểm mMRC hoặc CAAT™ để biết nhóm A hay B.';
    return '<p class="calc-wait">' + need + '</p>';
  }
  return '<p class="calc-g">Nhóm ' + g + '</p><p class="calc-why">' + WHY[g] + '</p>' +
    '<p class="calc-rx">' + (g === 'E' ? rxE(x.eos) : RX[g]) + '</p>' +
    '<p class="cap">Mọi nhóm: kê thuốc giãn phế quản tác dụng ngắn để cắt cơn. Có hen kèm theo: điều trị như hen, bắt buộc có ICS.</p>' +
    '<p><a class="cite" href="#s-initial">Đọc mục điều trị khởi đầu</a></p>';
}

export function initCalc() {
  const f = $('#calc'), out = $('#calcOut');
  if (!f) return;
  const upd = () => { out.innerHTML = render(read(f)); };
  f.addEventListener('input', upd);
  f.addEventListener('change', upd);
  f.addEventListener('reset', () => setTimeout(upd));
  f.addEventListener('submit', e => e.preventDefault());
  upd();
}
