// 二下的卡、墨水王、墨水怪（2026-12-19 確認，選 1A 2A 3A 4A；mbh-v36 從測試版搬上正式版）
// 1. 16 張二下學科卡：進神秘書頁的卡池（每個學期都抽得到）
// 2. 4 張墨水王傳說卡：第一次打倒二下的墨水王就拿到（二上以外的學期，其他關卡第一次過關不送卡）
// 3. 4 隻二下墨水王：換掉二下 4 張地圖第 8 關的名字、圖和招式（血量跟二上一樣）
// 4. 4 種新墨水怪：加在二下第 3 關起原本的波次後面（行為寫在 js/modes/td.js）
// 5. 兩個新能力：小白澤每關一次刪掉一個錯的選項（這裡）；小斯芬克斯答對時全場被打一下（td.js 的 correctAll）
// 能力照「魔法書屋 卡牌大清單」，數字比照現有同一類的卡。
// 6. 圖在 art/（768，選 1A），68 張共約 44MB，要用到才下載：玩二下時全部下載；其他學期只下載已經有的二下卡。
//    還沒下載好的時候，卡先用圓圈字的暫代圖，墨水怪和墨水王先用原本的墨水怪圖。
(function (DK) {
  if (!DK || !DK.CARDS || !DK.MAPS || !DK.Ask) return;

  const aura = { range: 140, rate: 0.9, dmg: 2, aura: 1.25, auraR: 270, charge: 8 };
  const sniper = { range: 240, rate: 1.2, dmg: 14, charge: 7 };
  const healer = { range: 140, rate: 0.9, dmg: 2, slow: 0.7, heal: 1, charge: 6 };
  const support = { kind: 'support', boost: 0.5, text: '下一張卡 +50%' };
  const card = (o) => Object.assign({ grade: 'g2b' }, o);

  const SUBJECT = {
    // 數學
    m2_giraffe: card({ name: '量尺長頸鹿', names: ['量尺長頸鹿', '星尺長頸鹿', '天尺長頸鹿'], art: 'c_giraffe', element: 'math', family: 'land', rarity: 2, desc: '脖子像一把長長的尺，看得很遠，一發很痛。', td: { ...sniper }, battle: { kind: 'attack', power: 13, text: '攻擊 13' } }),
    m2_chameleon: card({ name: '形狀變色龍', names: ['形狀變色龍', '七彩變色龍', '萬象變色龍'], art: 'c_chameleon', element: 'math', family: 'land', rarity: 2, desc: '身上的形狀會發光，牠充能的時候，旁邊的塔都打得更快。', td: { ...aura }, battle: { ...support } }),
    // 國語
    zh2_firefly: card({ name: '注音螢火蟲', names: ['注音螢火蟲', '燈籠螢火蟲', '星河螢火蟲'], art: 'c_firefly', element: 'chinese', family: 'sky', rarity: 1, desc: '尾巴的小燈照亮四周，看得見隱形墨怪。', td: { range: 160, rate: 0.55, dmg: 5, seeGhost: true, charge: 7 }, battle: { kind: 'attack', power: 9, text: '攻擊 9' } }),
    zh2_swallow: card({ name: '紙鳶小燕子', names: ['紙鳶小燕子', '彩鳶燕子', '穿雲燕王'], art: 'c_swallow', element: 'chinese', family: 'sky', rarity: 1, desc: '帶著風箏飛得好快，打紙飛機怪特別痛。', td: { range: 160, rate: 0.55, dmg: 5, charge: 7, vs: { plane: 1.6 } }, battle: { kind: 'attack', power: 9, text: '攻擊 9' } }),
    zh2_oriole: card({ name: '詩詞小黃鸝', names: ['詩詞小黃鸝', '唐詩黃鸝', '詩仙黃鸝'], art: 'c_oriole', element: 'chinese', family: 'sky', rarity: 1, desc: '唱出好聽的詩，答對時補回 1 張書頁，歌聲讓墨水怪走慢一點。', td: { ...healer }, battle: { kind: 'heal', power: 12, text: '補血 12' } }),
    zh2_brushcrane: card({ name: '書法小白鶴', names: ['書法小白鶴', '松間白鶴', '雲中仙鶴'], art: 'c_brushcrane', element: 'chinese', family: 'sky', rarity: 2, desc: '用毛筆甩出長長的墨線，看得很遠，一發很痛。', td: { ...sniper }, battle: { kind: 'attack', power: 13, text: '攻擊 13' } }),
    zh2_pangolin: card({ name: '字典小穿山甲', names: ['字典小穿山甲', '百科穿山甲', '萬卷穿山甲'], art: 'c_pangolin', element: 'chinese', family: 'land', rarity: 2, desc: '書頁做的鱗片擋住墨水怪，一下打掉 2 格書皮盾。', td: { range: 120, rate: 0.6, dmg: 2, slow: 0.4, charge: 9, guardBreak: 2 }, battle: { kind: 'shield', power: 16, text: '護盾 16' } }),
    zh2_squid: card({ name: '墨汁小烏賊', names: ['墨汁小烏賊', '潑墨烏賊', '水墨大烏賊'], art: 'c_squid', element: 'chinese', family: 'water', rarity: 3, desc: '噴出會炸開的墨汁，打到一群，也讓墨水怪走慢一點。', td: { range: 150, rate: 1.0, dmg: 6, splash: 60, slow: 0.6, charge: 7 }, battle: { kind: 'attack', power: 11, text: '攻擊 11' } }),
    // 英語
    en2_pigeon: card({ name: '郵差小鴿子', names: ['郵差小鴿子', '信使鴿子', '星信天鴿'], art: 'c_pigeon', element: 'english', family: 'sky', rarity: 1, desc: '把信送得好遠，射程很長。', td: { range: 200, rate: 0.6, dmg: 5, charge: 7 }, battle: { kind: 'attack', power: 9, text: '攻擊 9' } }),
    en2_elephant: card({ name: '噴泉小象', names: ['噴泉小象', '茶會小象', '彩虹泉象'], art: 'c_elephant', element: 'english', family: 'land', rarity: 1, desc: '鼻子噴出清涼的水，答對時補回 1 張書頁。', td: { ...healer }, battle: { kind: 'heal', power: 12, text: '補血 12' } }),
    en2_meerkat: card({ name: '瞭望小狐獴', names: ['瞭望小狐獴', '星光狐獴', '燈塔狐獴'], art: 'c_meerkat', element: 'english', family: 'land', rarity: 2, desc: '站得高高地瞭望，看得見隱形墨怪；牠充能的時候，旁邊的塔都打得更快。', td: { ...aura, seeGhost: true }, battle: { ...support } }),
    en2_frog: card({ name: '皇冠小青蛙', names: ['皇冠小青蛙', '王子青蛙', '星光蛙王'], art: 'c_frog', element: 'english', family: 'water', rarity: 3, desc: '跳起來重重落地，炸開打到一群，再把墨水怪推回去。', td: { range: 150, rate: 1.0, dmg: 6, splash: 60, knock: 24, charge: 7 }, battle: { kind: 'attack', power: 11, text: '攻擊 11' } }),
    // 生活
    lf2_firepup: card({ name: '消防小狗', names: ['消防小狗', '水龍小狗', '救援犬隊長'], art: 'c_firepup', element: 'life', family: 'land', rarity: 2, desc: '水柱噴下去會炸開，打到一群墨水怪。', td: { range: 150, rate: 1.0, dmg: 6, splash: 60, charge: 7 }, battle: { kind: 'attack', power: 10, text: '攻擊 10' } }),
    lf2_bat: card({ name: '回聲小蝙蝠', names: ['回聲小蝙蝠', '月影蝙蝠', '星夜蝙蝠'], art: 'c_bat', element: 'life', family: 'sky', rarity: 2, desc: '用回聲找到遠遠的墨水怪，一發很痛。', td: { ...sniper }, battle: { kind: 'attack', power: 13, text: '攻擊 13' } }),
    lf2_cricket: card({ name: '小提琴蟋蟀', names: ['小提琴蟋蟀', '合唱蟋蟀', '森林樂團長'], art: 'c_cricket', element: 'life', family: 'land', rarity: 2, desc: '拉小提琴幫大家打節拍，牠充能的時候，旁邊的塔都打得更快。', td: { ...aura }, battle: { ...support } }),
    lf2_capybara: card({ name: '招呼小水豚', names: ['招呼小水豚', '溫泉水豚', '和平水豚長老'], art: 'c_capybara', element: 'life', family: 'water', rarity: 3, desc: '暖暖的溫泉讓大家放鬆，答對時補回 2 張書頁，也讓墨水怪走慢一點。', td: { range: 140, rate: 0.9, dmg: 3, slow: 0.7, heal: 2, charge: 6 }, battle: { kind: 'heal', power: 18, text: '補血 18' } }),
  };

  const LEGEND = {
    b2_azuredragon: card({ name: '小青龍', names: ['小青龍', '青龍', '東方青龍'], art: 'c_azuredragon', element: 'math', family: 'sky', rarity: 4, bossOnly: true, bossFrom: '時鐘墨水王', desc: '四靈之一，守護東方。打倒時鐘墨水王才拿得到，閃電會再跳到旁邊兩隻墨水怪。', td: { range: 190, rate: 1.3, dmg: 16, chain: 2, charge: 7 }, battle: { kind: 'attack', power: 18, text: '攻擊 18' } }),
    b2_baize: card({ name: '小白澤', names: ['小白澤', '白澤', '萬知白澤'], art: 'c_baize', element: 'chinese', family: 'myth', rarity: 4, bossOnly: true, bossFrom: '塗鴉墨水王', baize: true, desc: '知道天下所有事情的神獸。打倒塗鴉墨水王才拿得到。帶著牠，每關一次幫你刪掉一個錯的選項；牠充能的時候，旁邊的塔都打得更快。', td: { range: 140, rate: 0.9, dmg: 3, aura: 1.3, auraR: 280, charge: 8 }, battle: { ...support } }),
    b2_sphinx: card({ name: '小斯芬克斯', names: ['小斯芬克斯', '謎語斯芬克斯', '金沙斯芬克斯'], art: 'c_sphinx', element: 'english', family: 'myth', rarity: 4, bossOnly: true, bossFrom: '打結字母王', desc: '愛出謎語的獅身獸。打倒打結字母王才拿得到。牠在場上時，答對一題全場墨水怪都被打一下。', td: { range: 150, rate: 1.0, dmg: 4, correctAll: 6, charge: 7 }, battle: { ...support } }),
    b2_whitetiger: card({ name: '小白虎', names: ['小白虎', '白虎', '西方白虎'], art: 'c_whitetiger', element: 'life', family: 'land', rarity: 4, bossOnly: true, bossFrom: '迷路墨水王', desc: '四靈之一，守護西方。打倒迷路墨水王才拿得到，撲上去連續打好多下。', td: { range: 170, rate: 0.25, dmg: 5, charge: 7 }, battle: { kind: 'attack', power: 7, hits: 3, text: '連打 7×3' } }),
  };

  // cards.js 載完時已經算好卡池，這裡把 16 張學科卡加進去；傳說卡不進卡池
  Object.assign(DK.CARDS, SUBJECT, LEGEND);
  if (Array.isArray(DK.PACK_POOL)) Object.keys(SUBJECT).forEach((k) => { if (!DK.PACK_POOL.includes(k)) DK.PACK_POOL.push(k); });

  // 新墨水怪的圖（圖檔名和種類代號一樣）
  ['eraser', 'glue', 'shaving', 'whiteout'].forEach((k) => { DK.Art.monster[k] = k; });

  // ---------- 二下墨水王和新墨水怪的波次 ----------
  const BOSS = {
    'g2b-math': { reward: 'b2_azuredragon', boss: { name: '時鐘墨水王', art: 'boss_clock', hp: 90, weak: 'math', pattern: [{ atk: 7, say: '滴答啃書頁' }, { atk: 8, say: '甩時針' }, { atk: 4, shield: 10, say: '躲進鐘殼' }, { atk: 12, say: '鬧鐘大噴射', big: true }] } },
    'g2b-zh': { reward: 'b2_baize', boss: { name: '塗鴉墨水王', art: 'boss_doodle', hp: 70, weak: 'chinese', pattern: [{ atk: 7, say: '亂塗書頁' }, { atk: 8, say: '畫歪的字' }, { atk: 4, shield: 10, say: '躲進塗鴉團' }, { atk: 12, say: '彩色大噴射', big: true }] } },
    'g2b-en': { reward: 'b2_sphinx', boss: { name: '打結字母王', art: 'boss_knot', hp: 70, weak: 'english', pattern: [{ atk: 7, say: '把字母打結' }, { atk: 8, say: '毛線纏纏' }, { atk: 4, shield: 10, say: '躲進毛線球' }, { atk: 12, say: 'ABC 大噴射', big: true }] } },
    'g2b-life': { reward: 'b2_whitetiger', boss: { name: '迷路墨水王', art: 'boss_lost', hp: 70, weak: 'life', pattern: [{ atk: 7, say: '帶錯路' }, { atk: 8, say: '指南針亂轉' }, { atk: 4, shield: 10, say: '躲進地圖斗篷' }, { atk: 12, say: '迷路大噴射', big: true }] } },
  };
  // 加在原本波次後面（第 3 關起），原本的怪不拿掉；鉛筆屑小隊 n:6 在普通難度大約來 8 隻
  const MORE = {
    2: [{ wait: 4 }, { type: 'shaving', n: 6, gap: 0.45 }],
    3: [{ wait: 4 }, { type: 'glue', n: 3, gap: 3 }, { wait: 2 }, { type: 'shaving', n: 6, gap: 0.45 }],
    4: [{ wait: 3 }, { type: 'glue', n: 2, gap: 3 }, { type: 'shaving', n: 6, gap: 0.45 }],
    5: [{ wait: 4 }, { type: 'eraser', n: 3, gap: 3.2 }, { type: 'glue', n: 2, gap: 3 }],
    6: [{ wait: 4 }, { type: 'whiteout', n: 2, gap: 4 }, { type: 'bug', n: 4, gap: 1.2 }, { wait: 2 }, { type: 'eraser', n: 2, gap: 3 }, { type: 'shaving', n: 6, gap: 0.45 }],
  };
  Object.keys(BOSS).forEach((id) => {
    const m = DK.MAPS[id]; if (!m) return;
    m.stages.forEach((st, i) => {
      if (MORE[i] && st.waves) st.waves = st.waves.concat(JSON.parse(JSON.stringify(MORE[i])));
      if (st.kind === 'boss') {
        st.boss = JSON.parse(JSON.stringify(BOSS[id].boss));
        st.name = BOSS[id].boss.name;
        st.firstReward = BOSS[id].reward; // 只有二下墨水王第一次打倒會送卡
      }
    });
  });

  // ---------- 小白澤：每關一次刪掉一個錯的選項 ----------
  let baizeLeft = false;
  const arm = (opts) => { baizeLeft = !!(opts && opts.deck && opts.deck.some((k) => DK.CARDS[k] && DK.CARDS[k].baize)); };
  ['TD', 'Boss'].forEach((mode) => {
    const M = DK[mode]; if (!M || !M.start) return;
    const start0 = M.start.bind(M);
    M.start = (opts) => { arm(opts); return start0(opts); };
  });
  const open0 = DK.Ask.open.bind(DK.Ask);
  DK.Ask.open = (q, opts) => {
    const isChoice = q && Array.isArray(q.options) && q.options.length >= 3 && !['num', 'order', 'build'].includes(q.type);
    if (baizeLeft && isChoice) {
      const ok = (o) => (q.answers ? q.answers.includes(String(o)) : String(o) === String(q.answer));
      const wrong = q.options.filter((o) => !ok(o));
      if (wrong.length >= 2) {
        baizeLeft = false;
        const drop = wrong[Math.floor(Math.random() * wrong.length)];
        const q2 = Object.assign({}, q, { options: q.options.filter((o) => o !== drop) });
        return open0(q2, Object.assign({}, opts, { title: `${(opts && opts.title) || ''}（小白澤刪掉一個錯的選項）` }));
      }
    }
    return open0(q, opts);
  };

  // ---------- 二下的圖：要用到才下載（6） ----------
  const Art = DK.Art;
  const TINT = { math: ['#8b6cff', '#f1ebff'], chinese: ['#e09b00', '#fff4d6'], english: ['#3a8fd0', '#e6f4ff'], life: ['#5aa03a', '#eefae4'] };
  const MONS = ['eraser', 'glue', 'shaving', 'whiteout'];
  const BOSS_ART = Object.values(BOSS).map((b) => b.boss.art);
  const CARD_IDS = Object.keys(SUBJECT).concat(Object.keys(LEGEND));
  const formsOf = (id) => { const a = DK.CARDS[id].art; return [a, a + '_2', a + '_3']; };
  const ALL = MONS.concat(BOSS_ART, ...CARD_IDS.map(formsOf));
  // 暫代圖：卡用圓圈裡寫名字第一個字；墨水怪用一般墨水怪，墨水王用胖墨水團
  const standUrl = {};
  CARD_IDS.forEach((id) => {
    const card = DK.CARDS[id], t = TINT[card.element] || TINT.math;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="52" r="40" fill="${t[1]}" stroke="${t[0]}" stroke-width="5" stroke-dasharray="9 6"/><text x="50" y="67" font-size="40" font-weight="700" text-anchor="middle" font-family="sans-serif" fill="${t[0]}">${card.name[0]}</text></svg>`;
    formsOf(id).forEach((k) => { standUrl[k] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
  });
  const standKey = {}; MONS.forEach((k) => { standKey[k] = 'ink'; }); BOSS_ART.forEach((k) => { standKey[k] = 'inkblob'; });
  const real = {}, realImg = {}, standImg = {}, tried = {};
  if (Art && !Art.g2bWrapped) {
    const url0 = Art.url, has0 = Art.has, img0 = Art.img.bind(Art);
    Art.url = (k) => real[k] || url0(k) || standUrl[k] || (standKey[k] && url0(standKey[k]));
    Art.has = (k) => !!real[k] || has0(k) || !!standUrl[k] || !!standKey[k];
    Art.img = (k) => {
      if (realImg[k]) return realImg[k];
      const im = img0(k); if (im) return im;
      if (standKey[k]) return img0(standKey[k]);
      if (standUrl[k] && !standImg[k]) { standImg[k] = new Image(); standImg[k].src = standUrl[k]; }
      return standImg[k];
    };
    Art.g2bWrapped = true;
  }
  // 要下載哪幾張：玩二下時全部；其他學期只下載這個角色已經有的二下卡（三個型態）
  const wantArt = (c, sem) => (sem === '2b' ? ALL.slice() : CARD_IDS.filter((id) => c && c.cards && c.cards[id]).reduce((a, id) => a.concat(formsOf(id)), []));
  let busy = 0;
  const done = () => {
    if (--busy > 0) return;
    const UI = DK.UI; // 圖都回來了：重畫一次目前的畫面
    if (UI && UI.render && ['map', 'cards', 'room', 'lobby', 'pack'].includes(UI.cur) && UI.render[UI.cur]) { try { UI.render[UI.cur](); } catch (e) { /* 重畫失敗就等下次 */ } }
  };
  const loadArt = (keys) => {
    if (!Art || DK.SINGLE_FILE) return;
    keys.forEach((k) => {
      if (tried[k] || real[k]) return;
      tried[k] = 1; busy++;
      const im = new Image();
      im.onload = () => { real[k] = im.src; realImg[k] = im; Art.custom[k] = true; if (Art.clearSprites) Art.clearSprites(); done(); };
      im.onerror = () => { delete tried[k]; done(); }; // 沒網路：下次換畫面再試
      im.src = 'art/' + k + '.png';
    });
  };
  const checkArt = () => { try { const c = DK.Store && DK.Store.child ? DK.Store.child() : null; loadArt(wantArt(c, DK.SEM && DK.SEM.id)); } catch (e) { /* 圖片出錯不影響遊戲 */ } };
  if (DK.UI && DK.UI.show && !DK.UI.show.g2bArt) {
    const show = DK.UI.show;
    DK.UI.show = function () { const out = show.apply(this, arguments); checkArt(); return out; };
    DK.UI.show.g2bArt = true;
  }
  if (typeof setTimeout === 'function') setTimeout(checkArt, 0);
  DK.G2B = { SUBJECT: Object.keys(SUBJECT), LEGEND: Object.keys(LEGEND), BOSS, MORE, baizeLeft: () => baizeLeft, ART: ALL, wantArt, checkArt, artReal: real };
})(window.DK);
