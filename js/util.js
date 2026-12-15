export const $ = s => document.querySelector(s);
export const $$ = s => [...document.querySelectorAll(s)];

export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Bỏ dấu tiếng Việt để tìm kiếm không dấu
export const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

export const store = {
  get(k, d) {
    try { const v = localStorage.getItem('gold.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; }
  },
  set(k, v) {
    try { localStorage.setItem('gold.' + k, JSON.stringify(v)); } catch (e) { /* storage full or blocked */ }
  },
};

// Link Google Dịch, cắt bớt vì URL có giới hạn độ dài
export const gt = t => 'https://translate.google.com/?sl=en&tl=vi&op=translate&text=' + encodeURIComponent(t.slice(0, 4500));
