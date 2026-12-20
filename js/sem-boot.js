// 換學期時的開場調整（mbh-v36 從測試版 test/js/test-boot.js 搬上正式版，拿掉測試版的角落標示）
// 1. 新角色、舊角色現在選的書不在這個學期時，改成這個學期的第一本書
// 2. 一年級的題目自動唸一次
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

  // 2. 一年級（1a、1b）：題目打開時自動唸一次。守塔題（td.js 寫明 autoSpeak:false）照舊不唸；家長確認題（tier 0）不唸
  //    這個檔案比 js/ui/ask.js 早載入，所以等網頁載完再包
  const autoRead = () => {
    if (!DK.Ask || !DK.Ask.open || DK.Ask.open.g1) return;
    const open = DK.Ask.open;
    DK.Ask.open = function (q, opts) {
      const sem = DK.SEM && DK.SEM.id;
      if ((sem === '1a' || sem === '1b') && q && q.tier !== 0 && opts && opts.autoSpeak === undefined) opts = Object.assign({}, opts, { autoSpeak: true });
      return open.call(this, q, opts);
    };
    DK.Ask.open.g1 = true;
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoRead); else autoRead();

  // 3. 沒載入的學期的錯題：錯題菁英怪答錯時換不了新題，就再出一次原本那題（和找不到主題時一樣）
  const wrapReview = () => {
    const R = DK.Review;
    if (!R || !R.fresh || R.fresh.sem) return;
    const fresh = R.fresh;
    R.fresh = function (rq, avoid) {
      const t = rq && DK.Q && DK.Q.topics[rq.topic];
      if (t && t.stub) return rq;
      return fresh.apply(this, arguments);
    };
    R.fresh.sem = true;
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wrapReview); else wrapReview();
})(window.DK);
