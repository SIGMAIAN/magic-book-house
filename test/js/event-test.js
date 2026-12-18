// 限時活動（活動表版）。聖誕：2026-12-17 確認 1A 12/18–1/1 照裝置日期、2A 答對 50 題、3A 生活屬性
// 冬至、元旦：2026-12-18 確認（聖誕加碼，選 1A 2A 3B）
// 1. 活動卡都不在神秘書頁的卡池裡，也不能拿去合成或大合成，也不算進書房的「整本收集完」
// 2. 一個活動一列：日期、卡、要答對幾題；after 寫的是「要先完成哪個活動，才開始算」
// 3. 冬至、元旦是聖誕加碼：同一季的聖誕 50 題答完以後，活動期間再答對 30 題才送卡；
//    還在算聖誕的那一題（包括第 50 題）只算聖誕；1/1 前沒答完聖誕的人拿不到元旦的卡（3B）
// 4. 送卡：沒有就送蛋（再答對 10 題孵化），已經有就 +1 級；每個活動每年只送一次
// 5. 存在小孩存檔的 events：{ xmas2026: {have, done}, dongzhi2026: {...}, yuandan2026: {...} }；舊存檔沒有時自動補上
// 6. 答題數是包住 DK.Quiz.prototype.report 來算（和每日任務一樣，不改 learning.js）
// 7. 測試版專用：角落可以選「假裝今天是哪一天」，正式版沒有這個
(function (DK) {
  if (!DK || !DK.CARDS || !DK.Growth || !DK.Quiz) return;

  // ---------- 活動表 ----------
  // from/to 是「月-日」，兩天都算；from 比 to 大表示跨年（例如 12-18 到 01-01）
  const EVENTS = [
    { id: 'xmas', card: 'ev_reindeer', from: '12-18', to: '01-01', need: 50, title: '聖誕活動', range: '12/18～1/1', gift: '聖誕禮物', cls: 'xmas-btn', icon: 'bell' },
    { id: 'dongzhi', card: 'ev_tangyuanbear', from: '12-21', to: '12-27', need: 30, after: 'xmas', title: '冬至湯圓', range: '12/21～12/27', gift: '冬至禮物', cls: 'dongzhi-btn', icon: 'bowl' },
    { id: 'yuandan', card: 'ev_sunrooster', from: '12-30', to: '01-03', need: 30, after: 'xmas', title: '元旦日出', range: '12/30～1/3', gift: '元旦禮物', cls: 'yuandan-btn', icon: 'sun' },
  ];

  // ---------- 活動卡 ----------
  // cards.js 載完時已經算好 PACK_POOL，這裡才加進 DK.CARDS，所以不會進卡池
  const NEW_CARDS = {
    ev_reindeer: {
      name: '鈴鐺小馴鹿', names: ['鈴鐺小馴鹿', '雪橇馴鹿', '星光馴鹿王'], art: 'c_reindeer',
      element: 'life', family: 'land', grade: 'event', rarity: 3, event: 'xmas',
      desc: '聖誕節限定！脖子上的小鈴鐺叮叮響，踩著雪花連續踢兩下。',
      td: { range: 160, rate: 0.3, dmg: 4, charge: 7 },
      battle: { kind: 'attack', power: 7, hits: 2, text: '連打 7×2' },
    },
    ev_tangyuanbear: {
      name: '湯圓小白熊', names: ['湯圓小白熊', '紅白湯圓熊', '暖暖湯圓熊王'], art: 'c_tangyuanbear',
      element: 'math', family: 'land', grade: 'event', rarity: 3, event: 'dongzhi',
      desc: '冬至限定！抱著一碗紅白湯圓，答對時補回 1 張書頁，也讓墨水怪走慢一點。',
      td: { range: 140, rate: 0.9, dmg: 3, slow: 0.7, heal: 1, charge: 6 },
      battle: { kind: 'heal', power: 16, text: '補血 16' },
    },
    ev_sunrooster: {
      name: '日出小公雞', names: ['日出小公雞', '晨光公雞', '金陽公雞王'], art: 'c_sunrooster',
      element: 'english', family: 'sky', grade: 'event', rarity: 3, event: 'yuandan',
      desc: '元旦限定！迎著第一道陽光喔喔叫，牠充能的時候，旁邊的塔都打得更快。',
      td: { range: 140, rate: 0.9, dmg: 2, aura: 1.25, auraR: 260, charge: 8 },
      battle: { kind: 'support', boost: 0.5, text: '下一張卡 +50%' },
    },
  };
  Object.assign(DK.CARDS, NEW_CARDS);
  const isEventCard = (k) => !!(DK.CARDS[k] && DK.CARDS[k].event);
  if (Array.isArray(DK.PACK_POOL)) DK.PACK_POOL = DK.PACK_POOL.filter((k) => !isEventCard(k));
  if (DK.Synth && DK.Synth.whyNot && !DK.Synth.eventWrapped) {
    const whyNot0 = DK.Synth.whyNot.bind(DK.Synth);
    DK.Synth.whyNot = (child, k) => (isEventCard(k) ? '活動限定卡不能拿去合成' : whyNot0(child, k));
    DK.Synth.eventWrapped = true;
  }

  // ---------- 書房：活動卡不算進「整本收集完」 ----------
  if (DK.Room && DK.Room.bookFull) {
    DK.Room.bookFull = (c, el) => {
      const ks = Object.keys(DK.CARDS).filter((k) => DK.CARDS[k].element === el && !DK.CARDS[k].event);
      return ks.length > 0 && ks.every((k) => c.cards[k] && !DK.isEgg(c, k));
    };
  }

  // ---------- 日期 ----------
  const p2 = (n) => String(n).padStart(2, '0');
  const realToday = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
  const FAKE_KEY = 'eventFakeDay', FAKE_DAYS = ['12-20', '12-22', '12-31', '01-02'];
  const fakeMD = () => {
    try {
      const v = localStorage.getItem(FAKE_KEY);
      if (FAKE_DAYS.includes(v)) return v;
      if (localStorage.getItem('xmasFakeDay') === '1') return '12-20'; // 舊的「假裝 12/20」開關
    } catch (e) { /* 不能讀就不假裝 */ }
    return '';
  };
  // 一月到六月時，12 月算去年的；選 1/2 時算那一季的隔年
  const fakeDay = (md) => { const d = new Date(), y0 = d.getMonth() < 6 ? d.getFullYear() - 1 : d.getFullYear(); return `${md.startsWith('01') ? y0 + 1 : y0}-${md}`; };
  // 那一天在不在活動期間；在的話回傳這次活動的名字，例如 dongzhi2026（跨年的活動用開始那一年）
  const keyFor = (ev, day) => {
    const y = Number(day.slice(0, 4)), md = day.slice(5);
    if (ev.from <= ev.to) return md >= ev.from && md <= ev.to ? ev.id + y : '';
    if (md >= ev.from) return ev.id + y;
    if (md <= ev.to) return ev.id + (y - 1);
    return '';
  };
  const byId = Object.fromEntries(EVENTS.map((e) => [e.id, e]));

  const Events = {
    LIST: EVENTS,
   today: () => { const md = fakeMD(); return md ? fakeDay(md) : realToday(); },
    keyFor,
    // 今天開著的活動：[{ ev, key }]
    active(day) { day = day || Events.today(); return EVENTS.map((ev) => ({ ev, key: keyFor(ev, day) })).filter((x) => x.key); },
    // 這個活動要先完成的那一個（同一季），完成了沒
    afterKey: (ev, key) => (ev.after ? ev.after + key.slice(ev.id.length) : ''),
    unlocked(c, ev, key) {
      if (!ev.after) return true;
      const e = c && c.events && c.events[Events.afterKey(ev, key)];
      return !!(e && e.done);
    },
    get(c, key) {
      if (!c) return null;
      if (!c.events || typeof c.events !== 'object' || Array.isArray(c.events)) c.events = {};
      const e = c.events[key];
      if (!e || typeof e !== 'object') c.events[key] = { have: 0, done: false };
      else { if (typeof e.have !== 'number') e.have = 0; e.done = !!e.done; }
      return c.events[key];
    },
    // 答一題（不在這裡存檔，跟著關卡結束一起存；送禮物那一次才馬上存）
    // 規則：還有沒完成的「不用先完成別的」活動（聖誕）時，這一題只算它；不然算所有已解鎖的加碼活動
    onAnswer(c, ok, day) {
      if (!ok || !c) return [];
      const act = Events.active(day);
      const base = act.filter(({ ev, key }) => !ev.after && !Events.get(c, key).done);
      const use = base.length ? base : act.filter(({ ev, key }) => ev.after && Events.unlocked(c, ev, key) && !Events.get(c, key).done);
      const out = [];
      for (const { ev, key } of use) {
        const e = Events.get(c, key);
        e.have = Math.min(ev.need, e.have + 1);
        if (e.have < ev.need) continue;
        e.done = true;
        const how = DK.Growth.addCard(c, ev.card);
        const name = DK.CARDS[ev.card].name;
        const msg = how === 'egg' ? `${ev.gift}！得到「${name}」的蛋，再答對 ${DK.EGG_HATCH} 題就會孵化！` : `${ev.gift}！「${name}」升到 Lv.${c.cards[ev.card].level}！`;
        if (DK.Store && DK.Store.touch) DK.Store.touch(c);
        if (DK.UI && DK.UI.flash) DK.UI.flash(msg);
        out.push({ id: ev.id, how, msg });
      }
      return out;
    },
  };
  DK.Events = Events;

  // 舊的 DK.Xmas（v31 的測試和程式用到）照樣能用
  const X = byId.xmas;
  DK.Xmas = {
    CARD: X.card, NEED: X.need,
    today: () => Events.today(),
    keyFor: (day) => keyFor(X, day),
    key: () => keyFor(X, Events.today()),
    ensure: (c) => { const k = keyFor(X, Events.today()); return c && k ? Events.get(c, k) : null; },
    onAnswer: (c, ok) => {
      const r = Events.onAnswer(c, ok).find((x) => x.id === 'xmas');
      return r ? { how: r.how, msg: r.msg } : null;
    },
  };

  // ---------- 舊存檔補欄位 ----------
  if (!DK.newChild.eventWrapped) {
    const newChild0 = DK.newChild;
    DK.newChild = (name, avatar) => { const c = newChild0(name, avatar); if (!c.events) c.events = {}; return c; };
    DK.newChild.eventWrapped = true;
  }

  // ---------- 算答對題數 ----------
  const P = DK.Quiz.prototype;
  if (!P.xmasWrapped) {
    const report0 = P.report;
    P.report = function (q, correct, ms) {
      const r = report0.call(this, q, correct, ms);
      try { Events.onAnswer(this.child, !!correct); } catch (e) { /* 活動出錯不影響答題 */ }
      return r;
    };
    P.xmasWrapped = true;
  }

  // ---------- 畫面 ----------
  const css = document.createElement('style');
  css.textContent = '.map-foot .ev-btn{flex:none;white-space:nowrap;display:inline-flex;align-items:center;gap:4px}'
    + '.map-foot .ev-btn svg{width:22px;height:22px;flex:none}'
    + '.map-foot .xmas-btn{background:#c0392b;color:#fff;border-color:#2e7d32}'
    + '.map-foot .dongzhi-btn{background:#fff3f6;color:#ad1457;border-color:#ad1457}'
    + '.map-foot .yuandan-btn{background:#fff3e0;color:#e65100;border-color:#ef6c00}'
   + '#xmasFake{position:fixed;left:6px;bottom:6px;z-index:9999;font-size:11px;padding:2px 6px;border-radius:10px;border:2px solid #c0392b;background:#fff8f0;color:#c0392b;font-weight:700}'
    + '';
  document.head.appendChild(css);
  const UI = DK.UI;
  const child = () => (DK.Store && DK.Store.child ? DK.Store.child() : null);

  // 小圖示：湯圓碗慢慢裝滿、太陽慢慢升起（f 是 0～1）
  const icon = (kind, f) => {
    if (kind === 'bowl') {
      const h = Math.round(9 * f), balls = Math.round(4 * f);
      const b = [[7, 9], [11, 8], [15, 9], [11, 5]].slice(0, balls).map(([x, y], i) => `<circle cx="${x}" cy="${y + 2}" r="2.6" fill="${i % 2 ? '#fff' : '#f48fb1'}" stroke="#ad1457" stroke-width=".6"/>`).join('');
      return `<svg viewBox="0 0 22 22"><clipPath id="evBowl"><path d="M2 11h18a9 9 0 0 1-18 0z"/></clipPath><rect x="2" y="${20 - h}" width="18" height="${h}" fill="#ffe0b2" clip-path="url(#evBowl)"/>${b}<path d="M2 11h18a9 9 0 0 1-18 0z" fill="none" stroke="#ad1457" stroke-width="1.4"/></svg>`;
    }
    if (kind === 'sun') {
      const cy = 20 - Math.round(12 * f);
      return `<svg viewBox="0 0 22 22"><clipPath id="evSky"><rect x="0" y="0" width="22" height="17"/></clipPath><circle cx="11" cy="${cy}" r="5.5" fill="#ffb300" clip-path="url(#evSky)"/><path d="M1 17h20" stroke="#e65100" stroke-width="1.6"/></svg>`;
    }
    return '';
  };

  // 聖誕按鈕沿用 v31 的 id
  const btnId = (ev) => (ev.id === 'xmas' ? 'btnXmas' : 'btnEv_' + ev.id);
  const mapButtons = () => {
    const foot = document.querySelector('.map-foot'); if (!foot) return;
    const c = child();
    const act = c ? Events.active() : [];
    const show = act.filter(({ ev, key }) => Events.unlocked(c, ev, key));
    const want = new Set(show.map(({ ev }) => btnId(ev)));
    foot.querySelectorAll('.ev-btn').forEach((b) => { if (!want.has(b.id)) b.remove(); });
    let prev = document.getElementById('btnDaily');
    for (const { ev, key } of show) {
      const id = btnId(ev);
      let b = document.getElementById(id);
      if (!b) { b = document.createElement('button'); b.id = id; b.type = 'button'; b.className = `btn small ev-btn ${ev.cls}`; }
      if (prev && prev.parentNode === foot) prev.after(b); else foot.appendChild(b);
      prev = b;
      const e = Events.get(c, key);
      const txt = e.done ? `${ev.title} 禮物已送出` : `${ev.title} 答對 ${e.have}/${ev.need} 題`;
      b.innerHTML = icon(ev.icon, e.done ? 1 : e.have / ev.need) + `<span>${txt}</span>`;
      b.onclick = () => {
        if (DK.Sound) DK.Sound.tap();
        const now = Events.get(child(), key), name = DK.CARDS[ev.card].name;
        let msg;
        if (now && now.done) msg = `${ev.gift}已經送出了！「${name}」在卡牌圖鑑裡。`;
        else if (ev.after) msg = `${ev.title}（${ev.range}）：再答對 ${ev.need} 題，就送限定卡「${name}」的蛋！`;
        else {
          msg = `${ev.title}（${ev.range}）：答對 ${ev.need} 題，就送限定卡「${name}」的蛋！`;
          const more = act.filter((x) => x.ev.after === ev.id).map((x) => `答完以後，${x.ev.range} 再答對 ${x.ev.need} 題還送「${DK.CARDS[x.ev.card].name}」`);
          if (more.length) msg += more.join('；') + '！';
        }
        if (UI && UI.flash) UI.flash(msg);
      };
    }
  };
  if (UI && UI.render && UI.render.map) {
    const map0 = UI.render.map;
    UI.render.map = () => { map0(); mapButtons(); };
  }
  // 卡牌圖鑑：還沒拿到的活動卡，說明改成活動限定（原本會寫成「打開神秘書頁可能得到」）
  const HOW = {
    xmas: '聖誕活動限定：活動期間答對 50 題就送牠的蛋',
    dongzhi: '冬至活動限定：聖誕 50 題答完後，冬至期間再答對 30 題就送牠的蛋',
    yuandan: '元旦活動限定：聖誕 50 題答完後，元旦期間再答對 30 題就送牠的蛋',
  };
  if (UI && UI.render && UI.render.cards) {
    const cards0 = UI.render.cards;
    UI.render.cards = () => {
      cards0();
      const c = child(); if (!c) return;
      document.querySelectorAll('#screen-cards .collection .card.unknown').forEach((el) => {
        const img = el.querySelector('img'), src = img ? img.getAttribute('src') || '' : '';
        for (const ev of EVENTS) {
          const art = DK.CARDS[ev.card].art;
          if (!c.cards[ev.card] && new RegExp(art + '\\.png').test(src)) { const p = el.querySelector('p'); if (p) p.textContent = HOW[ev.id]; }
        }
      });
    };
  }
  // 測試用：選假裝今天是哪一天
  const fakeSel = () => {
    let s = document.getElementById('xmasFake');
    if (!s) {
      s = document.createElement('select'); s.id = 'xmasFake';
      s.innerHTML = '<option value="">測試：用今天的日期</option>' + FAKE_DAYS.map((d) => `<option value="${d}">測試：假裝今天是 ${Number(d.slice(0, 2))}/${Number(d.slice(3))}</option>`).join('');
      s.onchange = () => {
        try { localStorage.removeItem('xmasFakeDay'); if (s.value) localStorage.setItem(FAKE_KEY, s.value); else localStorage.removeItem(FAKE_KEY); } catch (e) { /* 不能存就算了 */ }
        if (UI && UI.cur === 'map' && UI.render.map) UI.render.map();
      };
      document.body.appendChild(s);
    }
    s.value = fakeMD();
  };
  if (document.body) fakeSel(); else document.addEventListener('DOMContentLoaded', fakeSel);
})(window.DK);
