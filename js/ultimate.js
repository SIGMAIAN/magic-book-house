// 隱藏的最強卡「文曲」（mbh-v50，2026-12-24 你選的 1C 2B、3A＋3B、4 個型態、文曲、100 題加勇者墨水王、隱藏）
// 1. 取得：一上到六下全部學期、全部關卡，輕鬆、普通、勇者都 3 星（每關每種難度的星星記在 progress.stages[id].ms）。
//    舊存檔（2B）：已經 3 星的關先算輕鬆 3 星；其他的從零開始。拿到是 Lv.5、第一型態，只給一次。
// 2. 隱藏：拿到以前遊戲裡完全看不到（圖鑑沒有影子、不算收集數、不算書房「整本收集完」、卡池／合成／大合成都沒有，
//    圖也要拿到以後才下載）。
// 3. 最強：守塔每一項、卡牌戰每一項都比其他所有的卡高，總分高兩成以上；載入時會自動比對，以後有新卡追上，數字會自動調高。
// 4. 型態：再答對 10 題、20 題進化；第 4 型態（究極）要再答對 100 題，加上帶著牠在勇者難度打倒一隻墨水王（先後都可以）。
(function (DK) {
  if (!DK || !DK.CARDS || !DK.Growth) return;
  const ID = 'ul_wenqu';
  const CARD = {
    name: '小文曲', names: ['小文曲', '文曲星獸', '文曲耀星獸', '究極文曲星帝'], art: 'c_wenqu', element: 'chinese', grade: 'secret',
    rarity: 5, secret: true, maxStage: 4, allSubjects: true, allWeak: true,
    evo: { 2: { level: 3, need: 10 }, 3: { level: 5, need: 20 }, 4: { level: 5, need: 100, boss: true } },
    desc: '文曲星是古時候管讀書和考試的星神。全部的書、全部的關卡、三種難度都拿到 3 星的小魔法師，才見得到牠。什麼魔法都會。',
    td: { range: 290, rate: 1.18, dmg: 26, charge: 10, splash: 100, chain: 4, knock: 50, guardBreak: 5, stun: 1.1, slow: 0.35, slowAll: 0.6, heal: 3,
      aura: 1.55, auraR: 330, lengthen: 1.45, correctAll: 7, ramp: 0.3, seeGhost: true, all: true, vs: { plane: 1.8, bubble: 1.8, bubblet: 1.8, inkbat: 1.8 } },
    battle: { kind: 'all', power: 13, hits: 2, pierce: true, shield: 29, heal: 25, boost: 0.8, text: '全能：攻擊 13×2＋護盾 29＋補血 25＋下一張 +80%' },
  };
  DK.CARDS[ID] = CARD;
  // 卡池：cards.js 載完時已經算好，這張卡之後才加進 DK.CARDS，所以不會進卡池（PACK_POOL 由 g3–g6 包成依年級變化，這裡不去改它）

  // ---------- 最強：比對所有的卡，追上就自動調高 ----------
  const HIGH = ['range', 'dmg', 'charge', 'splash', 'heal', 'guardBreak', 'stun', 'knock', 'chain', 'aura', 'auraR', 'correctAll', 'ramp', 'lengthen'];
  const LOW = ['slow', 'slowAll']; // 數字越小越強（走得越慢）
  const bt = (c) => c.battle || {};
  const atkOf = (c) => { const b = bt(c); return b.kind === 'attack' || b.kind === 'all' ? (b.power || 0) * (b.hits || 1) : 0; };
  const shieldOf = (c) => { const b = bt(c); return b.kind === 'shield' ? b.power || 0 : b.shield || 0; };
  const healOf = (c) => { const b = bt(c); return b.kind === 'heal' ? b.power || 0 : b.kind === 'all' ? b.heal || 0 : 0; };
  const boostOf = (c) => { const b = bt(c); return b.kind === 'support' || b.kind === 'all' ? b.boost || 0 : 0; };
  const dpsOf = (c) => (c.td && c.td.rate ? (c.td.dmg || 0) / c.td.rate : 0);
  // 總分：同一套算法算每一張卡（只用來比大小，畫面上不顯示）
  const score = (c) => {
    const t = c.td || {};
    return dpsOf(c) + (t.range || 0) * 0.05 + (t.splash || 0) * 0.1 + (t.chain || 0) * 3 + (t.knock || 0) * 0.1 + (t.guardBreak || 0) * 2 + (t.stun || 0) * 5
      + (t.heal || 0) * 4 + (t.aura ? (t.aura - 1) * 20 : 0) + (t.lengthen ? (t.lengthen - 1) * 20 : 0) + (t.correctAll || 0) * 2 + (t.ramp || 0) * 10
      + (t.slow ? (1 - t.slow) * 10 : 0) + (t.slowAll ? (1 - t.slowAll) * 10 : 0) + (t.seeGhost ? 3 : 0) + (t.all ? 8 : 0) + (t.charge || 0) * 0.5
      + (atkOf(c) + shieldOf(c) + healOf(c) + boostOf(c) * 30) * 0.5;
  };
  const others = () => Object.keys(DK.CARDS).filter((k) => k !== ID && DK.CARDS[k]).map((k) => DK.CARDS[k]);
  const up = (x) => Math.round(x * 1.1 * 100) / 100;
  const raise = () => {
    const os = others(), t = CARD.td, b = CARD.battle, out = [];
    HIGH.forEach((f) => { const m = Math.max(0, ...os.map((c) => (c.td && typeof c.td[f] === 'number' ? c.td[f] : 0))); if (!(t[f] > m)) { t[f] = up(m); out.push(f); } });
    LOW.forEach((f) => { const vals = os.map((c) => c.td && c.td[f]).filter((x) => typeof x === 'number'); if (!vals.length) return; const m = Math.min(...vals); if (!(t[f] < m)) { t[f] = Math.max(0.1, Math.round(m * 0.9 * 100) / 100); out.push(f); } });
    os.forEach((c) => { if (c.td && c.td.vs) Object.entries(c.td.vs).forEach(([k, v]) => { if (!(t.vs[k] > v)) { t.vs[k] = up(v); out.push('vs.' + k); } }); });
    const mDps = Math.max(0, ...os.map(dpsOf)); if (!(dpsOf(CARD) > mDps)) { t.rate = Math.round((t.dmg / (mDps * 1.1)) * 1000) / 1000; out.push('dps'); }
    const mAtk = Math.max(0, ...os.map(atkOf)); if (!(atkOf(CARD) > mAtk)) { b.power = Math.ceil((mAtk * 1.1) / b.hits); out.push('battle.attack'); }
    const mSh = Math.max(0, ...os.map(shieldOf)); if (!(b.shield > mSh)) { b.shield = Math.ceil(mSh * 1.1); out.push('battle.shield'); }
    const mHe = Math.max(0, ...os.map(healOf)); if (!(b.heal > mHe)) { b.heal = Math.ceil(mHe * 1.1); out.push('battle.heal'); }
    const mBo = Math.max(0, ...os.map(boostOf)); if (!(b.boost > mBo)) { b.boost = up(mBo); out.push('battle.boost'); }
    const mSc = Math.max(0, ...os.map(score));
    for (let i = 0; i < 200 && score(CARD) < mSc * 1.2; i++) { t.dmg += 1; out.push('score'); }
    if (out.length) b.text = `全能：攻擊 ${b.power}×${b.hits}＋護盾 ${b.shield}＋補血 ${b.heal}＋下一張 +${Math.round(b.boost * 100)}%`;
    return out;
  };
  const raised = raise();

  // ---------- 全部關卡（一上到六下，限時活動沒有關卡） ----------
  const MODES = ['easy', 'normal', 'hero'];
  const allStages = () => (DK.SEMS || []).reduce((a, s) => a.concat(...(s.maps || []).map((id) => ((DK.MAPS[id] && DK.MAPS[id].stages) || []).map((st) => st.id))), []);
  const full = (c) => {
    const ids = allStages(); if (!ids.length) return false;
    return ids.every((id) => { const ms = ((c.progress.stages[id] || {}).ms) || {}; return MODES.every((m) => (ms[m] || 0) >= 3); });
  };
  const left = (c) => allStages().reduce((n, id) => { const ms = ((c.progress.stages[id] || {}).ms) || {}; return n + MODES.filter((m) => (ms[m] || 0) < 3).length; }, 0);
  const give = (c) => { if (c.cards[ID]) return null; c.cards[ID] = { level: DK.MAX_LEVEL, count: 1, stage: 1, evo: 0 }; c.ultAt = Date.now(); loadArt(c); return ID; };
  const check = (c) => (c && c.progress && !c.cards[ID] && full(c) ? give(c) : null);

  // ---------- 舊存檔（2B）：已經 3 星的關先算輕鬆 3 星 ----------
  const fixOld = (c) => {
    if (!c || !c.progress || !c.progress.stages || c.ms2b) return;
    Object.values(c.progress.stages).forEach((ss) => { if (ss && typeof ss === 'object' && !ss.ms) ss.ms = (ss.stars || 0) >= 3 ? { easy: 3 } : {}; });
    c.ms2b = true;
  };
  const mig0 = DK.Growth.migrate;
  DK.Growth.migrate = function (c) {
    const r = mig0.apply(this, arguments);
    try { fixOld(c); if (check(c)) c.ultNote = true; } catch (e) { /* 出錯不影響遊戲 */ }
    return r;
  };

  // ---------- 過關時（js/ui/screens.js 呼叫） ----------
  const onStage = (c, info) => {
    if (!c) return null;
    const o = c.cards[ID];
    if (o && info && info.win && info.kind === 'boss' && info.mode === 'hero' && (info.deck || []).includes(ID) && DK.cardStage(c, ID) === 3 && !o.heroBoss) {
      o.heroBoss = true;
      const e = DK.evoState(c, ID);
      if (e && e.ready && DK.Growth.session && !DK.Growth.session.ready.includes(ID)) DK.Growth.session.ready.push(ID);
    }
    return check(c);
  };

  // ---------- 書房：隱藏卡不算進「整本收集完」 ----------
  if (DK.Room && DK.Room.bookFull) {
    const bf0 = DK.Room.bookFull;
    DK.Room.bookFull = (c, el) => {
      const had = c.cards[ID];
      if (!had || DK.CARDS[ID].element !== el) return bf0(c, el);
      // 暫時拿掉這張卡的定義來算，算完放回去
      delete DK.CARDS[ID];
      try { return bf0(c, el); } finally { DK.CARDS[ID] = CARD; }
    };
  }

  // ---------- 圖：拿到以後才下載（art/c_wenqu.png、_2、_3、_4）；還沒有圖（或還沒下載好）時，用金色虛線圓圈加「文」字代替 ----------
  const Art = DK.Art, real = {}, realImg = {}, standImg = {}, tried = {};
  const KEYS = [CARD.art, CARD.art + '_2', CARD.art + '_3', CARD.art + '_4'];
  const STAND = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="52" r="40" fill="#fff6c8" stroke="#d4a017" stroke-width="5" stroke-dasharray="9 6"/><text x="50" y="67" font-size="40" font-weight="700" text-anchor="middle" font-family="sans-serif" fill="#b8860b">文</text></svg>');
  if (Art && !Art.ultWrapped) {
    const url0 = Art.url, has0 = Art.has, img0 = Art.img.bind(Art);
    Art.url = (k) => (KEYS.includes(k) ? real[k] || STAND : url0(k));
    Art.has = (k) => (KEYS.includes(k) ? true : has0(k));
    Art.img = (k) => {
      if (!KEYS.includes(k)) return img0(k);
      if (realImg[k]) return realImg[k];
      if (!standImg[k] && typeof Image !== 'undefined') { standImg[k] = new Image(); standImg[k].src = STAND; }
      return standImg[k];
    };
    Art.ultWrapped = true;
  }
  function loadArt(c) {
    if (!Art || DK.SINGLE_FILE || typeof Image === 'undefined' || !c || !c.cards || !c.cards[ID]) return;
    KEYS.forEach((k) => {
      if (tried[k] || real[k]) return;
      tried[k] = 1;
      const im = new Image();
      im.onload = () => {
        real[k] = im.src; realImg[k] = im; if (Art.custom) Art.custom[k] = true; if (Art.clearSprites) Art.clearSprites();
        const UI = DK.UI; if (UI && UI.render && ['cards', 'room', 'prep'].includes(UI.cur) && UI.render[UI.cur]) { try { UI.render[UI.cur](); } catch (e) { /* 等下次 */ } }
      };
      im.onerror = () => { /* 還沒有這張圖：這次打開遊戲就不再試，繼續用代替的圖 */ };
      im.src = 'art/' + k + '.png';
    });
  }
  const checkArt = () => { try { loadArt(DK.Store && DK.Store.child ? DK.Store.child() : null); } catch (e) { /* 圖片出錯不影響遊戲 */ } };
  // ---------- 管理員帳號直接拿到（v50）：只看登入時從 Firestore admins 名單讀到的管理者身分，程式裡不放任何帳號 ----------
  const adminGive = () => {
    try {
      const S = DK.Store;
      if (!S || S.isAdmin !== true || S.access !== 'ok' || !S.cloud || !S.cloud.user || !S.child) return null;
      const c = S.child();
      if (!c || !c.cards || c.cards[ID] || !give(c)) return null;
      c.ultNote = true; S.touch(c); return ID;
    } catch (e) { return null; /* 不影響遊戲 */ }
  };
  if (DK.Store && DK.Store.on) DK.Store.on(adminGive);

  const UI = DK.UI;
  if (UI && UI.show && !UI.show.ult) {
    const show0 = UI.show;
    UI.show = function (name) {
      const r = show0.apply(this, arguments);
      adminGive();
      checkArt();
      // 打開遊戲時就已經達成（例如在舊版打完最後一關）：第一次回到大廳或地圖時說一聲
      try {
        const c = DK.Store && DK.Store.child ? DK.Store.child() : null;
        if (c && c.ultNote && (name === 'lobby' || name === 'map') && UI.flash) { delete c.ultNote; DK.Store.touch(c); UI.flash(`你得到了一張神秘的卡：${DK.cardName(c, ID)}！`); }
      } catch (e) { /* 不影響遊戲 */ }
      return r;
    };
    UI.show.ult = true;
  }

  DK.Ultimate = { ID, CARD, score, raise, raised, allStages, full, left, check, onStage, fixOld, adminGive, KEYS };
})(window.DK);
