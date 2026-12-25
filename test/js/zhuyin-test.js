// 測試版：一年級題目加注音（字的右邊直直的注音，聲調在旁邊，輕聲的點在上面，和課本一樣）
// 讀音表在 test/js/zhuyin-g1-data.js（由 qbank-tools/zhuyin-build.js 用教育部字典產生，不要手改）。
// 只看題目自己的年級：主題代號 zh1a_ / lf1a_ / g1a- / zh1b_ / lf1b_ / g1b- 開頭才加，二年級以上的題目不加。
// 不加注音的地方：
//   1. 「看詞選注音」「注音」單元：考的字詞（題目和解說裡「」中間的字）、圖示區的字
//   2. 國語「語詞」選字題（「（　）歌」的空格要填哪一個字？）的選項
//   3. 「部首」題的選項
//   4. 數學「N 的國字怎麼寫？」的選項
//   選項不加注音的題目，答錯時顯示的正確答案、解說裡「」中間就是答案的那段也不加。
// 數字、算式、符號、表情符號本來就不加。唸題目照舊（不受注音影響）。
// 家長專區每個小孩一個開關「一年級題目顯示注音」（c.settings.zhuyin，沒設過 = 開）。
(function (DK) {
  const HZ = /[\u3400-\u9fff\uf900-\ufaff]/;
  const G1 = /^(?:zh1a_|lf1a_|zh1b_|lf1b_|g1a-|g1b-)/;
  const data = () => DK.ZY_DATA || { c: {}, w: {}, n: 1 };
  const E = (s) => DK.esc(String(s == null ? '' : s));

  // 一段文字每個字的讀音：先找詞（最長的先），找不到用字的預設讀音
  const read = (text) => {
    const D = data(), chars = [...String(text || '')], out = new Array(chars.length).fill(null);
    for (let i = 0; i < chars.length;) {
      if (!HZ.test(chars[i])) { i++; continue; }
      let used = 0;
      for (let n = Math.min(D.n, chars.length - i); n >= 2 && !used; n--) {
        const w = D.w[chars.slice(i, i + n).join('')];
        if (w) { w.split(' ').forEach((z, k) => (out[i + k] = z)); used = n; }
      }
      if (!used) { out[i] = D.c[chars[i]] || null; used = 1; }
      i += used;
    }
    return chars.map((ch, i) => ({ ch, zy: out[i] }));
  };

  // 一個字的注音：˙ 在最上面，聲調（ˊˇˋ）放在最後一個符號的右邊
  const zyHtml = (z) => {
    let s = z, dot = false, tone = '';
    if (s[0] === '˙') { dot = true; s = s.slice(1); }
    if (/[ˊˇˋ]$/.test(s)) { tone = s.slice(-1); s = s.slice(0, -1); }
    const sym = [...s];
    return `<span class="zy-b${tone ? ' zy-tn' : ''}">${dot ? '<span class="zy-q">˙</span>' : ''}${sym.map((c, i) => `<span class="zy-s">${c}${i === sym.length - 1 && tone ? `<span class="zy-t">${tone}</span>` : ''}</span>`).join('')}</span>`;
  };
  const one = ({ ch, zy }) => (zy ? `<span class="zy-c"><span class="zy-h">${E(ch)}</span>${zyHtml(zy)}</span>` : E(ch));
  const html = (text) => read(text).map(one).join('');
  // 「（　）覺」這種空格題：先把答案放進空格找讀音（睡覺 → ㄐㄧㄠˋ），畫出來時空格照舊、答案不出現
  const BLANK = '（　）';
  const filled = (p, fill) => (fill && p.includes(BLANK) ? p.replace(BLANK, fill) : p);
  const htmlFill = (p, fill) => {
    const k = p.indexOf(BLANK);
    if (!fill || k < 0) return html(p);
    const a = [...p.slice(0, k)].length, f = [...fill].length, r = read(filled(p, fill));
    return r.slice(0, a).map(one).join('') + E(BLANK) + r.slice(a + f).map(one).join('');
  };
  // 「」中間的字不加注音（只有考注音的單元、或「」裡就是答案時用）
  const htmlQ = (text, bareIf, fill) => String(text || '').split(/(「[^」]*」)/).map((p) => (/^「[^」]*」$/.test(p) && bareIf(p.slice(1, -1)) ? E(p) : htmlFill(p, fill))).join('');

  const unitOf = (q) => {
    const QB = DK.QB || {};
    for (const k in QB) { const t = QB[k].topics && QB[k].topics[q.topic]; if (t && t.unit) return { subject: QB[k].subject, unit: t.unit }; }
    return { subject: q.element || '', unit: '' };
  };
  const enabled = () => { const c = DK.Store && DK.Store.child ? DK.Store.child() : null; return !(c && c.settings && c.settings.zhuyin === false); };
  const isG1 = (q) => !!(q && q.topic && G1.test(q.topic));

  // 這一題怎麼加：null = 整題不加
  const rules = (q) => {
    if (!isG1(q) || !enabled()) return null;
    const { subject, unit } = unitOf(q), p = q.prompt || '';
    const zyUnit = subject === 'chinese' && /注音/.test(unit);
    const optsBare = (subject === 'chinese' && unit === '語詞' && /（　）/.test(p) && /哪一個字/.test(p)) ||
      (subject === 'chinese' && unit === '部首') || (subject === 'math' && /的國字怎麼寫/.test(p));
    const ans = String(q.answer == null ? '' : q.answer);
    const fill = subject === 'chinese' && /（　）/.test(p) && /^[\u3400-\u9fff]{1,2}$/.test(ans) ? ans : null;
    return { zyUnit, optsBare, visualBare: zyUnit, fill };
  };
  const ansBare = (R, q) => (s) => R.zyUnit || (R.optsBare && s === String(q.answer));

  // 圖示區：只改一般文字（SVG 裡的字和英語按鈕不動）
  const markEl = (root) => {
    if (!root) return;
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    const list = []; let n;
    while ((n = walk.nextNode())) if (HZ.test(n.nodeValue) && !(n.parentNode.closest && n.parentNode.closest('svg, .en-say, .zy-c'))) list.push(n);
    list.forEach((t) => { const span = document.createElement('span'); span.className = 'zy-run'; span.innerHTML = html(t.nodeValue); t.parentNode.replaceChild(span, t); });
  };

  // 檢查和產生讀音表用：這一題會加注音的每一段文字
  const segs = (q) => {
    const R = rules(q); if (!R) return [];
    const out = [], bare = ansBare(R, q);
    const addQ = (s) => String(s || '').split(/(「[^」]*」)/).forEach((p) => { if (!(/^「[^」]*」$/.test(p) && bare(p.slice(1, -1)))) out.push(filled(p, R.fill)); });
    addQ(q.prompt); addQ(q.hint);
    if (!R.optsBare) { (q.options || []).forEach((o) => out.push(o)); out.push(String(q.answer)); }
    (q.tiles || []).forEach((t) => out.push(t));
    if (q.unit) out.push(q.unit); if (q.slot) out.push(q.slot);
    if (q.visual && !R.visualBare) { const d = document.createElement('div'); d.innerHTML = q.visual; d.querySelectorAll('svg, .en-say').forEach((x) => x.remove()); out.push(d.textContent); }
    return out.filter((s) => HZ.test(s));
  };

  DK.ZY = { read, html, htmlQ, filled, rules, ansBare, markEl, segs, isG1, enabled, G1 };

  // 家長專區：每個小孩一個開關
  const start = () => {
    const R = DK.UI && DK.UI.render;
    if (!R || !R.parent || R.parent.zy) return;
    const parent = R.parent;
    R.parent = function () {
      const out = parent.apply(this, arguments);
      const c = DK.Store.child(), music = document.getElementById('pMusic');
      if (c && music && !document.getElementById('pZhuyin')) {
        const lab = document.createElement('label'); lab.className = 'check';
        lab.innerHTML = `<input type="checkbox" id="pZhuyin" ${c.settings.zhuyin !== false ? 'checked' : ''}> 一年級題目顯示注音`;
        (music.closest('label') || music).after(lab);
        lab.querySelector('input').onchange = (e) => { c.settings.zhuyin = e.target.checked; DK.Store.touch(c); };
      }
      return out;
    };
    R.parent.zy = true;
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})(window.DK);
