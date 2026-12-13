// 共用小工具。所有模組都掛在 window.DK 底下（不用打包工具，直接用 <script> 載入）。
window.DK = window.DK || {};
(function (DK) {
  DK.rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  DK.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  DK.shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  DK.uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
  DK.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  DK.$ = (sel, root = document) => root.querySelector(sel);
  DK.$$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  DK.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  DK.now = () => Date.now();
  DK.DAY = 24 * 60 * 60 * 1000;
  // 產生不重複的錯誤選項
  DK.distractors = (answer, makeOne, count = 3) => {
    const set = new Set([String(answer)]);
    let guard = 0;
    while (set.size < count + 1 && guard++ < 200) {
      const v = makeOne();
      if (v !== undefined && v !== null) set.add(String(v));
    }
    return DK.shuffle(Array.from(set));
  };
})(window.DK);
