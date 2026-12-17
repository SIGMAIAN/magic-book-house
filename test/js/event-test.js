// 測試版專用：聖誕限時活動（2026-12-17 確認：1A 12/18–1/1 照裝置日期、2A 答對 50 題、3A 生活屬性）。正式版不載入這個檔案。
// 1. 限定卡「鈴鐺小馴鹿」：不在神秘書頁的卡池裡，也不能拿去合成
// 2. 活動期間地圖下方出現「聖誕活動 答對 X/50 題」；答對 50 題送牠的蛋（已經有就 +1 級），每年活動只送一次
// 3. 答題數是包住 DK.Quiz.prototype.report 來算（和每日任務一樣，不改 learning.js）
// 4. 存在小孩存檔的 events: { xmas2026: { have, done } }；舊存檔沒有這個欄位時自動補上
// 5. 角落的「假裝今天是 12/20」開關，只給測試用
(function (DK) {
  if (!DK || !DK.CARDS || !DK.Growth || !DK.Quiz) return;
  const CARD = 'ev_reindeer', NEED = 50, FAKE_KEY = 'xmasFakeDay';

  // ---------- 限定卡 ----------
  // cards.js 載完時已經算好 PACK_POOL，這裡才加進 DK.CARDS，所以不會進卡池
  DK.CARDS[CARD] = {
    name: '鈴鐺小馴鹿', names: ['鈴鐺小馴鹿', '雪橇馴鹿', '星光馴鹿王'], art: 'c_reindeer',
    element: 'life', family: 'land', grade: 'event', rarity: 3, event: 'xmas',
    desc: '聖誕節限定！脖子上的小鈴鐺叮叮響，踩著雪花連續踢兩下。',
    td: { range: 160, rate: 0.3, dmg: 4, charge: 7 },
    battle: { kind: 'attack', power: 7, hits: 2, text: '連打 7×2' },
  };
  if (Array.isArray(DK.PACK_POOL)) DK.PACK_POOL = DK.PACK_POOL.filter((k) => k !== CARD);
  if (DK.Synth && DK.Synth.whyNot) {
    const whyNot0 = DK.Synth.whyNot.bind(DK.Synth);
    DK.Synth.whyNot = (child, k) => (k === CARD ? '活動限定卡不能拿去合成' : whyNot0(child, k));
  }

  // ---------- 日期 ----------
  const p2 = (n) => String(n).padStart(2, '0');
  const realToday = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
  const fakeOn = () => { try { return localStorage.getItem(FAKE_KEY) === '1'; } catch (e) { return false; } };
  // 假裝 12/20：一月到六月時算去年的 12/20，其他時候算今年的
  const fakeDay = () => { const d = new Date(), y = d.getMonth() < 6 ? d.getFullYear() - 1 : d.getFullYear(); return `${y}-12-20`; };
  const Xmas = {
    CARD, NEED,
    today: () => (fakeOn() ? fakeDay() : realToday()),
    // 活動期間（12/18 到隔年 1/1，兩天都算）回傳這次活動的名字，例如 xmas2026；其他日子回傳 ''
    keyFor(day) {
      const y = Number(day.slice(0, 4)), md = day.slice(5);
      if (md >= '12-18') return 'xmas' + y;
      if (md === '01-01') return 'xmas' + (y - 1);
      return '';
    },
    key: () => Xmas.keyFor(Xmas.today()),
    ensure(c) {
      if (!c) return null;
      if (!c.events || typeof c.events !== 'object' || Array.isArray(c.events)) c.events = {};
      const k = Xmas.key(); if (!k) return null;
      const e = c.events[k];
      if (!e || typeof e !== 'object') c.events[k] = { have: 0, done: false };
      else { if (typeof e.have !== 'number') e.have = 0; e.done = !!e.done; }
      return c.events[k];
    },
    // 答一題（不在這裡存檔，跟著關卡結束一起存；送禮物那一次才馬上存）
    onAnswer(c, ok) {
      if (!ok) return null;
      const e = Xmas.ensure(c); if (!e || e.done) return null;
      e.have = Math.min(NEED, e.have + 1);
      if (e.have < NEED) return null;
      e.done = true;
      const how = DK.Growth.addCard(c, CARD);
      const name = DK.CARDS[CARD].name;
      const msg = how === 'egg' ? `聖誕禮物！得到「${name}」的蛋，再答對 ${DK.EGG_HATCH} 題就會孵化！` : `聖誕禮物！「${name}」升到 Lv.${c.cards[CARD].level}！`;
      if (DK.Store && DK.Store.touch) DK.Store.touch(c);
      if (DK.UI && DK.UI.flash) DK.UI.flash(msg);
      return { how, msg };
    },
  };
  DK.Xmas = Xmas;

  // ---------- 舊存檔補欄位 ----------
  const newChild0 = DK.newChild;
  DK.newChild = (name, avatar) => { const c = newChild0(name, avatar); if (!c.events) c.events = {}; return c; };

  // ---------- 算答對題數 ----------
  const P = DK.Quiz.prototype;
  if (!P.xmasWrapped) {
    const report0 = P.report;
    P.report = function (q, correct, ms) {
      const r = report0.call(this, q, correct, ms);
      try { Xmas.onAnswer(this.child, !!correct); } catch (e) { /* 活動出錯不影響答題 */ }
      return r;
    };
    P.xmasWrapped = true;
  }

  // ---------- 畫面 ----------
  const css = document.createElement('style');
  css.textContent = '.map-foot .xmas-btn{flex:none;white-space:nowrap;background:#c0392b;color:#fff;border-color:#2e7d32}'
    + '#xmasFake{position:fixed;left:6px;bottom:6px;z-index:9999;font-size:11px;padding:2px 8px;border-radius:10px;border:2px solid #c0392b;background:#fff8f0;color:#c0392b;font-weight:700}'
    + '#xmasFake.on{background:#c0392b;color:#fff}';
  document.head.appendChild(css);
  const UI = DK.UI;
  const child = () => (DK.Store && DK.Store.child ? DK.Store.child() : null);

  const mapButton = () => {
    const foot = document.querySelector('.map-foot'); if (!foot) return;
    let b = document.getElementById('btnXmas');
    const c = child(), e = Xmas.ensure(c);
    if (!e) { if (b) b.remove(); return; }
    if (!b) {
      b = document.createElement('button'); b.id = 'btnXmas'; b.type = 'button'; b.className = 'btn small xmas-btn';
      const d = document.getElementById('btnDaily');
      if (d && d.parentNode === foot) d.after(b); else foot.appendChild(b);
    }
    b.textContent = e.done ? '聖誕活動 禮物已送出' : `聖誕活動 答對 ${e.have}/${NEED} 題`;
    b.onclick = () => {
      if (DK.Sound) DK.Sound.tap();
      const now = Xmas.ensure(child());
      if (UI && UI.flash) UI.flash(now && now.done ? `聖誕禮物已經送出了！「${DK.CARDS[CARD].name}」在卡牌圖鑑裡。` : `聖誕活動（12/18～1/1）：答對 ${NEED} 題，就送限定卡「${DK.CARDS[CARD].name}」的蛋！`);
    };
  };
  if (UI && UI.render && UI.render.map) {
    const map0 = UI.render.map;
    UI.render.map = () => { map0(); mapButton(); };
  }
  // 卡牌圖鑑：還沒拿到的馴鹿，說明改成活動限定（原本會寫成「打開神秘書頁可能得到」）
  if (UI && UI.render && UI.render.cards) {
    const cards0 = UI.render.cards;
    UI.render.cards = () => {
      cards0();
      const c = child(); if (!c || c.cards[CARD]) return;
      document.querySelectorAll('#screen-cards .collection .card.unknown').forEach((el) => {
        const img = el.querySelector('img');
        if (img && /c_reindeer\.png/.test(img.getAttribute('src') || '')) {
          const p = el.querySelector('p'); if (p) p.textContent = '聖誕活動限定：活動期間答對 50 題就送牠的蛋';
        }
      });
    };
  }
  // 測試用開關
  const fakeBtn = () => {
    let b = document.getElementById('xmasFake');
    if (!b) {
      b = document.createElement('button'); b.id = 'xmasFake'; b.type = 'button';
      b.onclick = () => {
        try { if (fakeOn()) localStorage.removeItem(FAKE_KEY); else localStorage.setItem(FAKE_KEY, '1'); } catch (e) { /* 不能存就算了 */ }
        fakeBtn();
        if (UI && UI.cur === 'map' && UI.render.map) UI.render.map();
      };
      document.body.appendChild(b);
    }
    b.classList.toggle('on', fakeOn());
    b.textContent = fakeOn() ? '測試：已假裝今天是 12/20（按一下取消）' : '測試：假裝今天是 12/20';
  };
  if (document.body) fakeBtn(); else document.addEventListener('DOMContentLoaded', fakeBtn);
})(window.DK);
