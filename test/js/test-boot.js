// 測試版專用：開場調整和角落的「測試版・題目未校對」標示。正式版不載入這個檔案。
// 1. 新角色、舊角色現在選的書不在這個學期時，改成這個學期的第一本書
// 2. 角落放標示和「換年級」連結
// 3. 一年級的題目自動唸一次
(function (DK) {
  const first = () => DK.MAP_ORDER[0];
  const fixBook = (c) => { if (c && c.settings && !DK.MAP_ORDER.includes(c.settings.book)) c.settings.book = first(); };

  const newChild = DK.newChild;
  DK.newChild = (name, avatar) => { const c = newChild(name, avatar); fixBook(c); return c; };

  const boot = DK.Store.boot;
  DK.Store.boot = function () {
    const data = boot.apply(this, arguments);
    Object.values((data && data.children) || {}).forEach(fixBook);
    return data;
  };

  const badge = () => {
    const sem = DK.TEST_SEM;
    const a = document.createElement('a');
    a.id = 'testBadge';
    a.href = 'test/index.html';
    a.textContent = `測試版・${sem.name}・題目未校對｜換年級`;
    document.body.appendChild(a);
    document.title = `魔法書屋 測試版（${sem.name}）`;
    // 家長專區原本寫「雲端存檔尚未設定…」，測試版改成說明進度存在哪裡
    const R = DK.UI && DK.UI.render;
    // 開頭畫面原本寫「家長設定可以改成 Google 登入雲端存檔」，測試版不能登入，改掉
    const fixTitle = () => DK.$$('#screen-title p').forEach((p) => {
      if (/家長設定可以改成 Google 登入/.test(p.textContent)) p.textContent = '測試版：進度只存在這台裝置，和正式版分開。';
    });
    if (R && R.title) { const title = R.title; R.title = function () { const out = title.apply(this, arguments); fixTitle(); return out; }; }
    setTimeout(fixTitle, 0);
    if (R && R.parent) {
      const parent = R.parent;
      R.parent = function () {
        const out = parent.apply(this, arguments);
        DK.$$('#screen-parent .parent p').forEach((p) => {
          if (p.querySelector('code') && /firebase-config/.test(p.textContent)) p.textContent = '這是測試版：進度只存在這台裝置的這個瀏覽器，和正式版的存檔分開，不會上雲端。題目還沒有校對完，看到不對的題目請告訴我們。';
        });
        return out;
      };
    }
  };

  // 3. 一年級（1a、1b）：題目打開時自動唸一次。守塔題（td.js 寫明 autoSpeak:false）照舊不唸；家長確認題（tier 0）不唸
  //    這個檔案比 js/ui/ask.js 早載入，所以等網頁載完再包
  const autoRead = () => {
    if (!DK.Ask || !DK.Ask.open || DK.Ask.open.g1) return;
    const open = DK.Ask.open;
    DK.Ask.open = function (q, opts) {
      const sem = DK.TEST_SEM && DK.TEST_SEM.id;
      if ((sem === '1a' || sem === '1b') && q && q.tier !== 0 && opts && opts.autoSpeak === undefined) opts = Object.assign({}, opts, { autoSpeak: true });
      return open.call(this, q, opts);
    };
    DK.Ask.open.g1 = true;
  };
  const start = () => { autoRead(); badge(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

})(window.DK);
