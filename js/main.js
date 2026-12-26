// 啟動：畫面縮放（橫向 960×540 為基準）、直拿提示、離線快取、存檔、雲端登入。
(function (DK) {
  const BASE_W = 960, BASE_H = 540;
  const View = {
    scale: 1, canvasScale: 1,
    fit() {
      const vw = window.innerWidth, vh = window.innerHeight;
      const s = Math.min(vw / BASE_W, vh / BASE_H);
      this.scale = s;
      const st = DK.$('#stage');
      st.style.transform = `translate(${(vw - BASE_W * s) / 2}px, ${(vh - BASE_H * s) / 2}px) scale(${s})`;
      const cv = DK.$('#tdCanvas'); if (cv) this.fitCanvas(cv);
      const portrait = vh > vw * 1.05 && Math.min(vw, vh) < 820;
      DK.$('#rotate').classList.toggle('hidden', !portrait || this.rotateOk);
    },
    fitCanvas(cv) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvasScale = this.scale * dpr;
      cv.width = Math.round(BASE_W * this.canvasScale); cv.height = Math.round(BASE_H * this.canvasScale);
      cv.style.width = BASE_W + 'px'; cv.style.height = BASE_H + 'px';
    },
  };
  DK.View = View;

  const boot = () => {
    DK.SINGLE_FILE = !!window.DK_SINGLE_FILE;
    DK.Store.boot();
    DK.UI.bind();
    View.fit();
    window.addEventListener('resize', () => View.fit());
    window.addEventListener('orientationchange', () => setTimeout(() => View.fit(), 200));
    DK.$('#btnRotateOk').onclick = () => { View.rotateOk = true; View.fit(); };
    DK.UI.show('title');
    // 換上 art/ 資料夾裡的圖（有的話）
    DK.Art.loadOverrides().then(() => { if (Object.keys(DK.Art.custom).length) DK.UI.show(DK.UI.cur); });
    // 雲端存檔（firebase-config.js 填好才會啟動）
    DK.Store.on(() => { if (['title', 'map', 'parent', 'profiles'].includes(DK.UI.cur)) DK.UI.show(DK.UI.cur); });
    DK.Store.bootCloud();
    // 離線快取（PWA）
    if (!DK.SINGLE_FILE && 'serviceWorker' in navigator && location.protocol === 'https:') {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
    // 離開前存檔
    document.addEventListener('visibilitychange', () => { if (document.hidden) DK.Store.flush(); });
    window.addEventListener('pagehide', () => DK.Store.flush()); // mbh-v62：關掉分頁或跳走時也存
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(window.DK);
