// 培育屋（mbh-v56，2026-12-25 從測試版搬上正式版；規則 2026-12-25 確認：1B 2A 3B＋碎片 4B 5A 6B 7A，正式版選 1A 2A 3A 4B 5B）
// 1. 大廳多一棟「培育屋」（毛毛畫的 art/lobby_breed.png，程式在 js/lobby-art.js），打倒第一個 Boss 才打開，點了打開培育屋視窗。
// 2. 選兩張已經孵化、第二型態以上的卡。表上的 12 組配對成功率 50%，成功得到那隻寶寶的蛋（已經有就升 1 級）。
//    不在表上、但同一個家族的兩張卡成功率 30%，成功得到同家族裡還沒有的普通卡的蛋（全部都有就其中一張升 1 級）。
// 3. 每次用 3 顆任務星，只有成功才用掉（2A）。同家族沒成功送 1 個魔法碎片（7A）；12 組配對沒成功什麼都不會發生。
// 4. 每張卡一天只能培育一次。成功的話兩張父母卡「在培育屋陪蛋」到下一個半夜（照這台裝置的日期，和每日任務一樣，6B）：
//    關卡準備、合成、大合成、培育屋都不能用，書房裡看不到；卡牌圖鑑照樣看得到，寫「在培育屋陪蛋，明天回來」。蛋照樣答對 10 題孵化。
// 5. 寶寶只有培育屋拿得到：不在神秘書頁、合成、大合成裡，也不能拿去合成；不算二上收集，也不算書房「整本收集完」。
// 6. 舊的 22 張卡沒有家族，這裡照卡牌清單補上，只給培育屋用（不寫進卡牌本身：三年級的墨水蝙蝠被天空家族打會多 1.5 倍）。文曲不能培育。
// 7. 機率只在背後運作，畫面上不顯示百分比。
(function (DK) {
  if (!DK || !DK.CARDS || !DK.Growth) return;
  const STARS = 3, PAIR_RATE = 0.5, FAMILY_RATE = 0.3;
  const FAMILY = { sky: '天空', water: '水邊', land: '大地', myth: '奇幻' };

  // ---------- 12 隻培育寶寶（數字照同角色、同稀有度的卡，全部比文曲弱） ----------
  const baby = (o) => Object.assign({ grade: 'breed', breed: true }, o);
  const BABIES = {
    br_paperchick: baby({ name: '紙羽小雛鳥', names: ['紙羽小雛鳥', '彩羽雛鳥', '霞光鳥'], art: 'c_paperchick', element: 'chinese', family: 'sky', rarity: 2,
      desc: '千紙鶴和數字蜂鳥的寶寶，摺紙羽毛拍得好快，一次啄好幾下。', td: { range: 170, rate: 0.3, dmg: 3, charge: 7, vs: { plane: 1.6 } }, battle: { kind: 'attack', power: 6, hits: 2, text: '連打 6×2' } }),
    br_dandelion: baby({ name: '蒲公英寶寶', names: ['蒲公英寶寶', '絨球蒲公英', '風之蒲公英精'], art: 'c_dandelion', element: 'english', family: 'sky', rarity: 2,
      desc: '星星小蜜蜂和彩虹小瓢蟲的寶寶，飄出的絨毛讓旁邊的卡更有力氣。', td: { range: 140, rate: 0.9, dmg: 2, aura: 1.25, auraR: 270, charge: 8 }, battle: { kind: 'support', boost: 0.5, text: '下一張卡 +50%' } }),
    br_whaleshark: baby({ name: '浪花小鯨鯊', names: ['浪花小鯨鯊', '斑點鯨鯊', '深海鯨鯊王'], art: 'c_whaleshark', element: 'english', family: 'water', rarity: 2,
      desc: '唱歌小海豚和錦鯉的寶寶，甩出的浪花讓墨水怪走得好慢。', td: { range: 140, rate: 0.7, dmg: 3, slow: 0.45, charge: 8 }, battle: { kind: 'shield', power: 16, text: '護盾 16' } }),
    br_walrus: baby({ name: '冰屋小海象', names: ['冰屋小海象', '雪原海象', '冰山海象王'], art: 'c_walrus', element: 'math', family: 'water', rarity: 2,
      desc: '雪花小企鵝和書香小金魚的寶寶，肚子一頂就把墨水怪推回去。', td: { range: 125, rate: 0.7, dmg: 3, knock: 32, charge: 9 }, battle: { kind: 'shield', power: 16, text: '護盾 16' } }),
    br_bambooshoot: baby({ name: '竹筍寶寶', names: ['竹筍寶寶', '竹林筍精', '翠竹筍王'], art: 'c_bambooshoot', element: 'chinese', family: 'land', rarity: 2,
      desc: '竹簡熊貓和積木小熊的寶寶，長出嫩葉幫魔法書補頁。', td: { range: 140, rate: 0.85, dmg: 3, slow: 0.7, heal: 1, charge: 7 }, battle: { kind: 'heal', power: 15, text: '補血 15' } }),
    br_mosstortoise: baby({ name: '苔蘚小陸龜', names: ['苔蘚小陸龜', '青苔龜', '森林老陸龜'], art: 'c_mosstortoise', element: 'math', family: 'land', rarity: 2,
      desc: '書殼烏龜和雨滴小蝸牛的寶寶，背上的青苔黏住墨水怪的腳。', td: { range: 125, rate: 0.6, dmg: 2, slow: 0.4, charge: 9 }, battle: { kind: 'shield', power: 16, text: '護盾 16' } }),
    br_tapir: baby({ name: '小貘寶寶', names: ['小貘寶寶', '條紋貘', '森林貘王'], art: 'c_tapir', element: 'math', family: 'land', rarity: 2,
      desc: '存錢小豬和斑馬線小斑馬的寶寶，吃掉壞夢，幫魔法書補頁。', td: { range: 140, rate: 0.85, dmg: 3, slow: 0.7, heal: 1, charge: 7 }, battle: { kind: 'heal', power: 15, text: '補血 15' } }),
    br_owlet: baby({ name: '月光小雛鴞', names: ['月光小雛鴞', '星眼鴞', '夜空鴞王'], art: 'c_owlet', element: 'math', family: 'sky', rarity: 2,
      desc: '望遠貓頭鷹和栗子小刺蝟的寶寶，大眼睛看得好遠，也看得到隱形的墨水怪。', td: { range: 240, rate: 1.2, dmg: 14, charge: 7, seeGhost: true }, battle: { kind: 'attack', power: 13, text: '攻擊 13' } }),
    br_flowerfawn: baby({ name: '花鹿寶寶', names: ['花鹿寶寶', '繁花小鹿', '百花神鹿'], art: 'c_flowerfawn', element: 'math', family: 'myth', rarity: 3,
      desc: '治癒小精靈和四季小鹿的寶寶，走過的地方開滿花，一次補兩頁。', td: { range: 140, rate: 0.9, dmg: 3, slow: 0.7, heal: 2, charge: 6 }, battle: { kind: 'heal', power: 18, text: '補血 18' } }),
    br_dragonqilin: baby({ name: '龍麟寶寶', names: ['龍麟寶寶', '金鱗龍麟', '祥雲龍麟'], art: 'c_dragonqilin', element: 'math', family: 'myth', rarity: 3,
      desc: '算數小龍和文字麒麟的寶寶，吐出的金色火球會爆開。', td: { range: 160, rate: 1, dmg: 6, splash: 70, charge: 7 }, battle: { kind: 'attack', power: 13, text: '攻擊 13' } }),
    br_rainbowpony: baby({ name: '彩虹小馬寶寶', names: ['彩虹小馬寶寶', '星翼小馬', '天虹獨角天馬'], art: 'c_rainbowpony', element: 'math', family: 'sky', rarity: 3,
      desc: '旋風小飛馬和星空小獨角獸的寶寶，捲起彩虹旋風，路上的墨水怪都被打到。', td: { range: 130, rate: 0.9, dmg: 3, all: true, slow: 0.6, charge: 7, vs: { plane: 1.5 } }, battle: { kind: 'attack', power: 7, shield: 6, text: '攻擊 7＋護盾 6' } }),
    br_babydragon: baby({ name: '小龍寶寶', names: ['小龍寶寶', '雙角小龍', '九彩龍'], art: 'c_babydragon', element: 'math', family: 'sky', rarity: 3,
      desc: '算數小龍和九九小神龍的寶寶，一顆一顆小火球，打中會小小爆開。', td: { range: 170, rate: 0.7, dmg: 8, splash: 45, charge: 7 }, battle: { kind: 'attack', power: 13, text: '攻擊 13' } }),
  };
  Object.assign(DK.CARDS, BABIES); // 卡池（PACK_POOL）早就算好了，這裡才加進來，所以神秘書頁抽不到

  // ---------- 12 組配對（爸爸媽媽不分前後） ----------
  DK.BREED_PAIRS = [
    { a: 'zh_crane', b: 'macaron', out: 'br_paperchick' },
    { a: 'en_bee', b: 'lf_ladybug', out: 'br_dandelion' },
    { a: 'en_dolphin', b: 'zh_koi', out: 'br_whaleshark' },
    { a: 'pudding', b: 'zh_goldfish', out: 'br_walrus' },
    { a: 'zh_panda', b: 'en_blockbear', out: 'br_bambooshoot' },
    { a: 'whipcream', b: 'lf_snail', out: 'br_mosstortoise' },
    { a: 'm_piggy', b: 'lf_zebra', out: 'br_tapir' },
    { a: 'lollipop', b: 'lf_hedgehog', out: 'br_owlet' },
    { a: 'honey', b: 'lf_deer', out: 'br_flowerfawn' },
    { a: 'strawberry', b: 'zh_qilin', out: 'br_dragonqilin' },
    { a: 'icecream', b: 'en_unicorn', out: 'br_rainbowpony' },
    { a: 'strawberry', b: 'choco', out: 'br_babydragon' },
  ];
  // 舊的 22 張卡的家族（卡牌清單），只給培育屋用
  const OLD_FAMILY = {
    strawberry: 'sky', macaron: 'sky', pudding: 'water', donut: 'water', honey: 'myth', lollipop: 'sky', icecream: 'sky', whipcream: 'water', choco: 'myth',
    zh_koi: 'water', zh_crane: 'sky', zh_panda: 'land', zh_qilin: 'myth', en_dolphin: 'water', en_bee: 'sky', en_blockbear: 'land', en_unicorn: 'myth',
    lf_ladybug: 'sky', lf_snail: 'water', lf_hedgehog: 'land', lf_deer: 'myth',
  };
  const NO_BREED = { ul_wenqu: true };
  const famOf = (k) => (NO_BREED[k] ? '' : (DK.CARDS[k] && DK.CARDS[k].family) || OLD_FAMILY[k] || '');

  // ---------- 日期（照這台裝置的日期，和每日任務一樣） ----------
  const today = () => (DK.Room && DK.Room.today ? DK.Room.today(new Date(DK.now ? DK.now() : Date.now())) : new Date().toISOString().slice(0, 10));
  const state = (c) => {
    if (!c.breed || typeof c.breed !== 'object') c.breed = {};
    const b = c.breed, d = today();
    if (!b.used || b.used.day !== d) b.used = { day: d, keys: {} };
    if (!b.away || typeof b.away !== 'object') b.away = {};
    Object.keys(b.away).forEach((k) => { if (b.away[k] !== d) delete b.away[k]; }); // 過了半夜就回來
    return b;
  };
  const isAway = (c, k) => !!(c && c.breed && c.breed.away && c.breed.away[k] === today());
  const hatched = (c, k) => !!(c.cards[k] && DK.CARDS[k] && !DK.isEgg(c, k));
  const playable = (c) => Object.keys(c.cards || {}).filter((k) => hatched(c, k) && !isAway(c, k));

  const Breed = {
    STARS, PAIR_RATE, FAMILY_RATE, BABIES: Object.keys(BABIES), FAMILY, famOf, today, isAway,
    isBaby: (k) => !!(DK.CARDS[k] && DK.CARDS[k].breed),
    pair(a, b) { return DK.BREED_PAIRS.find((p) => (p.a === a && p.b === b) || (p.a === b && p.b === a)) || null; },
    awayList: (c) => Object.keys((c && c.breed && c.breed.away) || {}).filter((k) => isAway(c, k)),
    playable,
    // 這張卡現在能不能放進培育屋：可以回傳 ''，不行回傳原因
    whyNot(c, k) {
      if (!c.cards[k] || !DK.CARDS[k]) return '還沒有這張卡';
      if (DK.CARDS[k].breed) return '培育寶寶不能當爸媽'; // 正式版選 4B：寶寶不能當爸媽
      if (DK.isEgg(c, k)) return '還是蛋';
      if (NO_BREED[k]) return '這張卡不能培育';
      if (!famOf(k)) return '這張卡不能培育';
      if (isAway(c, k)) return '在培育屋陪蛋，明天回來';
      if (state(c).used.keys[k]) return '今天培育過了，明天再來';
      if (DK.cardStage(c, k) < 2) return '要進化到第二型態';
      return '';
    },
    // 培育前檢查：{ ok, why, kind: 'pair' 或 'family', out, fam }
    preview(c, a, b) {
      const out = { ok: false, why: '', kind: '', out: null, fam: '' };
      if (!a || !b) { out.why = '先選兩張卡'; return out; }
      if (a === b) { out.why = '要選兩張不一樣的卡'; return out; }
      const w = this.whyNot(c, a) || this.whyNot(c, b);
      if (w) { out.why = w; return out; }
      const p = this.pair(a, b);
      if (p) { out.kind = 'pair'; out.out = p.out; }
      else if (famOf(a) === famOf(b)) { out.kind = 'family'; out.fam = famOf(a); }
      else { out.why = '不同家族的卡不能一起培育，找同一個家族的卡試試看'; return out; }
      if (p && c.cards[p.out] && c.cards[p.out].level >= DK.MAX_LEVEL && !DK.isEgg(c, p.out)) { out.why = `${DK.cardName(c, p.out)}已經 Lv.${DK.MAX_LEVEL} 了，換別的卡培育吧`; return out; }
      if ((c.taskStars || 0) < STARS) { out.why = `要 ${STARS} 顆任務星，做每日任務就能拿到`; return out; }
      if (playable(c).length - 2 < 3) { out.why = '培育成功的話，能帶去打怪的卡會少於 3 張，再多收集幾張卡吧'; return out; }
      out.ok = true; return out;
    },
    // 同家族沒在表上：可以孵出的普通卡（現在卡池裡、普通、同家族；不含培育寶寶、活動卡、隱藏卡）
    familyPool(fam) {
      const ok = (k) => { const x = DK.CARDS[k]; return x && x.rarity === 1 && famOf(k) === fam && !x.breed && !x.event && !x.secret && !x.bossOnly && !x.synth; };
      const pool = (DK.PACK_POOL || []).filter(ok);
      return pool.length ? pool : Object.keys(DK.CARDS).filter(ok);
    },
    // 培育一次。rnd：0～1 的亂數（測試可以傳固定值）；pick：挑卡用的亂數
    run(c, a, b, rnd, pick) {
      const p = this.preview(c, a, b);
      if (!p.ok) return { ok: false, why: p.why };
      const r = typeof rnd === 'number' ? rnd : Math.random();
      const pr = typeof pick === 'number' ? pick : Math.random();
      const s = state(c);
      s.used.keys[a] = true; s.used.keys[b] = true;
      const res = { ok: true, kind: p.kind, success: false, newCard: null, how: '', shard: 0 };
      const rate = p.kind === 'pair' ? PAIR_RATE : FAMILY_RATE;
      if (r < rate) {
        res.success = true;
        c.taskStars = (c.taskStars || 0) - STARS;
        let k = p.out;
        if (p.kind === 'family') {
          const pool = this.familyPool(p.fam), notOwned = pool.filter((x) => !c.cards[x]);
          const from = notOwned.length ? notOwned : pool;
          k = from[Math.min(from.length - 1, Math.floor(pr * from.length))];
        }
        res.newCard = k; res.how = DK.Growth.addCard(c, k);
        const d = today(); s.away[a] = d; s.away[b] = d;
        if (Array.isArray(c.deck)) c.deck = c.deck.filter((x) => x !== a && x !== b);
      } else if (p.kind === 'family') {
        c.magicShards = (c.magicShards || 0) + 1; res.shard = 1;
      }
      return res;
    },
    collect(c) { const ks = Object.keys(BABIES); return { have: ks.filter((k) => c.cards[k]).length, total: ks.length }; },
  };
  DK.Breed = Breed;

  // ---------- 培育寶寶的圖：這個孩子有那隻寶寶才下載牠的 3 張圖（和六年級一樣，正式版選 1A） ----------
  const Art = DK.Art;
  const TINT = { math: ['#8b6cff', '#f1ebff'], chinese: ['#e09b00', '#fff4d6'], english: ['#3a8fd0', '#e6f4ff'], life: ['#5aa03a', '#eefae4'] };
  const formsOf = (id) => { const a = BABIES[id].art; return [a, a + '_2', a + '_3']; };
  const standUrl = {};
  Object.keys(BABIES).forEach((id) => {
    const card = BABIES[id], t = TINT[card.element] || TINT.math;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="52" r="40" fill="${t[1]}" stroke="${t[0]}" stroke-width="5" stroke-dasharray="9 6"/><text x="50" y="67" font-size="40" font-weight="700" text-anchor="middle" font-family="sans-serif" fill="${t[0]}">${card.name[0]}</text></svg>`;
    formsOf(id).forEach((k) => { standUrl[k] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
  });
  const real = {}, realImg = {}, standImg = {}, tried = {};
  if (Art && !Art.breedWrapped) {
    const url0 = Art.url, has0 = Art.has, img0 = Art.img.bind(Art);
    Art.url = (k) => real[k] || standUrl[k] || url0(k);
    Art.has = (k) => !!real[k] || !!standUrl[k] || has0(k);
    Art.img = (k) => {
      if (realImg[k]) return realImg[k];
      if (standUrl[k]) { if (!standImg[k]) { standImg[k] = new Image(); standImg[k].src = standUrl[k]; } return standImg[k]; }
      return img0(k);
    };
    Art.breedWrapped = true;
  }
  const wantArt = (c) => Object.keys(BABIES).filter((id) => c && c.cards && c.cards[id]).reduce((a, id) => a.concat(formsOf(id)), []);
  let busy = 0;
  const artDone = () => {
    if (--busy > 0) return;
    const UI = DK.UI;
    if (UI && UI.render && ['map', 'cards', 'room', 'lobby', 'pack', 'prep'].includes(UI.cur) && UI.render[UI.cur]) { try { UI.render[UI.cur](); } catch (e) { /* 重畫失敗就等下次 */ } }
    if (DK.BreedUI && DK.BreedUI.isOpen()) { try { DK.BreedUI.render(); } catch (e) { /* 重畫失敗就等下次 */ } }
  };
  const loadArt = (keys) => {
    if (!Art || DK.SINGLE_FILE || typeof Image === 'undefined') return;
    keys.forEach((k) => {
      if (tried[k] || real[k]) return;
      tried[k] = 1; busy++;
      const im = new Image();
      im.onload = () => { real[k] = im.src; realImg[k] = im; if (Art.custom) Art.custom[k] = true; if (Art.clearSprites) Art.clearSprites(); artDone(); };
      im.onerror = () => { delete tried[k]; artDone(); };
      im.src = 'art/' + k + '.png';
    });
  };
  const checkArt = () => { try { loadArt(wantArt(DK.Store && DK.Store.child ? DK.Store.child() : null)); } catch (e) { /* 圖片出錯不影響遊戲 */ } };
  if (DK.UI && DK.UI.show && !DK.UI.show.breedArt) {
    const show = DK.UI.show;
    DK.UI.show = function () { const out = show.apply(this, arguments); checkArt(); return out; };
    Object.keys(show).forEach((k) => { DK.UI.show[k] = show[k]; });
    DK.UI.show.breedArt = true;
  }
  if (typeof setTimeout === 'function') setTimeout(checkArt, 0);
  Breed.ART = Object.keys(BABIES).reduce((a, id) => a.concat(formsOf(id)), []);
  Breed.wantArt = wantArt; Breed.checkArt = checkArt; Breed.artReal = real;

  // ---------- 不在培育屋的地方：合成、大合成不能用；書房看不到；寶寶不能合成 ----------
  if (DK.Synth && DK.Synth.whyNot) {
    const why0 = DK.Synth.whyNot;
    DK.Synth.whyNot = function (child, k) {
      if (DK.CARDS[k] && DK.CARDS[k].breed && child.cards[k] && !DK.isEgg(child, k)) return '培育寶寶不能合成';
      if (isAway(child, k)) return '在培育屋陪蛋，明天回來';
      return why0.apply(this, arguments);
    };
  }
  if (DK.Room) {
    if (DK.Room.shownPets) { const sp0 = DK.Room.shownPets; DK.Room.shownPets = function (c) { return sp0.apply(this, arguments).filter((k) => !isAway(c, k)); }; }
    // 「整本收集完」不算培育寶寶（和活動卡一樣）
    if (DK.Room.bookFull) {
      const bf0 = DK.Room.bookFull;
      DK.Room.bookFull = function (c, el) {
        const fake = Object.assign({}, c, { cards: Object.assign({}, c.cards) });
        Object.keys(BABIES).forEach((k) => { if (DK.CARDS[k].element === el) fake.cards[k] = { level: 1, count: 1, stage: 1, evo: 0 }; });
        return bf0.call(this, fake, el);
      };
    }
  }

  // ---------- 培育屋視窗 ----------
  if (typeof document === 'undefined' || !DK.UI) return;
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => DK.esc(String(s));
  const child = () => DK.Store.child();
  const css = document.createElement('style');
  css.textContent = [
    '.br-overlay { z-index: 45; }',
    '.br-panel { width: min(900px, 94%); max-height: 92%; overflow: auto; background: var(--paper, #fff8ec); border: 4px solid var(--choco, #5a3a1a); border-radius: 20px; padding: 14px 18px; box-shadow: 0 8px 0 rgba(61,44,94,.35); }',
    '.br-panel h2 { margin: 0 0 6px; text-align: center; }',
    '.br-top { display: flex; align-items: center; justify-content: center; gap: 14px; flex-wrap: wrap; margin-bottom: 8px; }',
    '.br-slot { width: 130px; min-height: 120px; border: 3px dashed #c9a46a; border-radius: 16px; display: grid; place-items: center; text-align: center; padding: 6px; background: rgba(255,255,255,.6); }',
    '.br-slot img { width: 80px; height: 80px; object-fit: contain; }',
    '.br-slot b { display: block; font-size: 14px; }',
    '.br-plus { font-size: 30px; font-weight: 700; color: #c9725a; }',
    '.br-egg { width: 70px; height: 70px; object-fit: contain; }',
    '.br-info { text-align: center; margin: 6px 0; min-height: 1.4em; }',
    '.br-info .why { color: #b5473a; }',
    '.br-stars { text-align: center; font-size: 14px; opacity: .9; margin: 4px 0 8px; }',
    '.br-pick { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 8px; margin: 8px 0; }',
    '.br-pick .mini-card.off { filter: grayscale(.8); opacity: .6; }',
    '.br-result { text-align: center; font-weight: 700; margin: 8px 0; }',
    '.br-result img { width: 90px; height: 90px; object-fit: contain; display: block; margin: 0 auto 4px; }',
  ].join('\n');
  document.head.appendChild(css);

  let st = { sel: [], result: null };
  let box = null;
  const ensure = () => {
    if (box) return box;
    box = document.createElement('div');
    box.id = 'breedBox'; box.className = 'overlay hidden br-overlay';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '培育屋');
    box.innerHTML = '<div class="br-panel"><h2>培育屋</h2><div class="br-body"></div><div class="row center"><button class="btn" type="button" data-close>關起來</button></div></div>';
    const anchor = document.getElementById('confirmBox');
    if (anchor) anchor.before(box); else (document.getElementById('stage') || document.body).appendChild(box);
    box.addEventListener('click', (e) => { if (e.target === box) close(); });
    box.querySelector('[data-close]').addEventListener('click', () => { if (DK.Sound) DK.Sound.tap(); close(); });
    return box;
  };
  const close = () => { if (box) box.classList.add('hidden'); st = { sel: [], result: null }; if (DK.UI.cur === 'lobby' && DK.UI.render.lobby) DK.UI.render.lobby(); };
  const img = (c, k) => DK.Art.url(DK.cardArt(c, k));
  const render = () => {
    const c = child(); if (!c || !box) return;
    const body = box.querySelector('.br-body');
    const [a, b] = st.sel;
    const slot = (k, i) => k ? `<button class="br-slot" type="button" data-unpick="${k}"><span><img src="${img(c, k)}" alt=""><b>${esc(DK.cardName(c, k))}</b></span></button>`
      : `<div class="br-slot"><span>選第 ${i + 1} 張卡</span></div>`;
    const p = Breed.preview(c, a, b);
    let info = '';
    if (a && b && p.ok) info = p.kind === 'pair' ? '這兩張是培育配對！成功會得到一顆新的蛋。' : `兩張都是${FAMILY[p.fam] || ''}家族，成功會得到同家族的一顆蛋。`;
    else if (a && b) info = `<span class="why">${esc(p.why)}</span>`;
    else info = '選兩張第二型態以上的卡放進培育屋。';
    const res = st.result;
    let resHtml = '';
    if (res && res.success) {
      const k = res.newCard, egg = DK.isEgg(c, k);
      resHtml = `<div class="br-result"><img src="${egg ? DK.Art.url(DK.eggArt(k)) : img(c, k)}" alt="">${res.how === 'egg' ? '培育成功！得到一顆新的蛋，答對 10 題就會孵化。' : `培育成功！${esc(DK.cardName(c, k))} 升了 1 級。`}<br><small>兩張卡在培育屋陪蛋，明天回來。</small></div>`;
    } else if (res) {
      resHtml = `<div class="br-result">這次沒有生出蛋。${res.shard ? '得到 1 個魔法碎片。' : ''}任務星沒有用掉，明天再試試看。</div>`;
    }
    const list = Object.keys(DK.CARDS).filter((k) => hatched(c, k) && !NO_BREED[k]);
    body.innerHTML = `<div class="br-top">${slot(a, 0)}<span class="br-plus">＋</span>${slot(b, 1)}<span class="br-plus">→</span><img class="br-egg" src="${DK.Art.url('egg_2')}" alt=""></div>
      <p class="br-info">${info}</p>
      <p class="br-stars">任務星：你有 <b>${c.taskStars || 0}</b> 顆，培育成功才會用掉 ${STARS} 顆。成功的話兩張卡會在培育屋陪蛋到明天，今天不能帶去打怪。</p>
      ${resHtml}
      <div class="row center"><button class="btn primary" type="button" data-go ${p.ok ? '' : 'disabled'}>開始培育</button></div>
      <div class="br-pick">${list.map((k) => {
        const card = DK.CARDS[k], why = Breed.whyNot(c, k), on = st.sel.indexOf(k);
        return `<button class="mini-card r${card.rarity} ${on >= 0 ? 'on' : ''} ${why ? 'off' : ''}" data-k="${k}" type="button" ${why ? 'aria-disabled="true"' : ''}><img src="${img(c, k)}" alt=""><b>${esc(DK.cardName(c, k))}</b><span>${why ? esc(why) : `${FAMILY[famOf(k)] || ''}家族`}</span>${on >= 0 ? `<i>${on + 1}</i>` : ''}</button>`;
      }).join('') || '<p class="note">還沒有可以培育的卡。</p>'}</div>`;
    body.querySelectorAll('.br-pick [data-k]').forEach((x) => x.addEventListener('click', () => pick(x.dataset.k)));
    body.querySelectorAll('[data-unpick]').forEach((x) => x.addEventListener('click', () => { st.sel = st.sel.filter((y) => y !== x.dataset.unpick); st.result = null; if (DK.Sound) DK.Sound.tap(); render(); }));
    const go = body.querySelector('[data-go]'); if (go) go.addEventListener('click', run);
  };
  const flash = (m) => { if (DK.UI.flash) DK.UI.flash(m); };
  const pick = (k) => {
    const c = child(); const why = Breed.whyNot(c, k);
    st.result = null;
    if (why) { flash(why); return; }
    const at = st.sel.indexOf(k);
    if (at >= 0) st.sel.splice(at, 1);
    else if (st.sel.length < 2) st.sel.push(k);
    else st.sel = [st.sel[0], k];
    if (DK.Sound) DK.Sound.tap();
    render();
  };
  const run = () => {
    const c = child(), [a, b] = st.sel;
    const res = Breed.run(c, a, b);
    if (!res.ok) { flash(res.why); return; }
    DK.Store.touch(c); DK.Store.flush();
    if (DK.Sound) (res.success ? DK.Sound.win() : DK.Sound.tap());
    if (res.success) checkArt(); // 新寶寶的圖現在才下載
    st = { sel: [], result: res };
    render();
  };
  const open = () => { const c = child(); if (!c) return; ensure(); state(c); st = { sel: [], result: null }; box.classList.remove('hidden'); render(); };
  DK.BreedUI = { open, close, render, isOpen: () => !!box && !box.classList.contains('hidden') };

})(window.DK);
