// 測試版 mbh-v54 副本（正式版是 js/data/room.js）：多了「書房最多放 10 隻生物」和小朋友自己選哪幾隻（child.room.pets）。
// 我的書房：家具、戰利品、開放規則、每天的小加成。
// 存檔：child.room = { open, items: { 家具代號: { x, y, hue, placed } }, trophies: { 戰利品代號: 拿到的時間 }, day, news: [] }
//   x、y：家具底部中間在書房裡的位置（書房 960×482）；hue：換顏色（0 是原色）；placed：有沒有擺出來（收起來是 false）
//   day：最後一次拿每天小加成的日期（這台裝置的日期）；news：還沒看過的新家具／戰利品（地圖上的書房按鈕會亮）
//   pets（mbh-v54 測試版）：小朋友選放在書房的生物代號，最多 10 隻；空的 [] 是「一隻都不放」；沒有這個欄位是「還沒選過」，自動放等級最高的 10 隻。
//   沒放在書房的生物都還在卡牌圖鑑裡，不會不見。
// 開放：打倒第一個房間 Boss（任何一本書的第 8 關）後，小狐狸送一間書房。家具全部靠玩和答題拿到，不能買。
(function (DK) {
  DK.ROOM_W = 960; DK.ROOM_H = 482;
  DK.ROOM_FLOOR_TOP = 215; // 地板從這裡開始（上面是牆）
  // w：寬度（圖是正方形，高度一樣）；wall：掛在牆上的（窗簾）；pos：第一次拿到時擺的位置
  DK.FURNITURE = {
    rug: { name: '地毯', art: 'f_rug', w: 240, flat: true, pos: [470, 450] },
    desk: { name: '書桌', art: 'f_desk', w: 160, pos: [215, 330] },
    lamp: { name: '檯燈', art: 'f_lamp', w: 110, pos: [95, 315] },
    cushion: { name: '生物軟墊', art: 'f_cushion', w: 130, pos: [700, 455] },
    shelf: { name: '書架', art: 'f_shelf', w: 170, pos: [840, 318] },
    curtain: { name: '窗簾', art: 'f_curtain', w: 210, wall: true, pos: [480, 205] },
    stove: { name: '魔法暖爐', art: 'f_stove', w: 110, pos: [600, 330], bonus: '每天第一次進書房，每顆蛋 +1 題（最後一題還是要靠答題孵化）' },
    inkwell: { name: '墨水井', art: 'f_inkwell', w: 90, pos: [340, 455], bonus: '每天第一次進書房，送 1 片書頁碎片' },
  };
  DK.ROOM_COLORS = [0, 70, 160, 250]; // 換顏色：色相轉幾度（程式畫的圖和毛毛的圖都用同一招）
  DK.TROPHIES = {
    abacus: { name: '金算盤', art: 't_abacus' },
    crown: { name: '墨水王冠', art: 't_crown' },
  };
  // 拿到的方法
  DK.ROOM_START_ITEMS = ['rug', 'desk', 'lamp', 'cushion']; // 書房開放時送的
  DK.ROOM_BOSS_GIFTS = { s8: { item: 'shelf', trophy: 'abacus' }, 'zh-s8': { item: 'curtain', trophy: 'crown' } }; // 打倒房間 Boss
  DK.ROOM_BOOK_GIFTS = { math: 'stove', chinese: 'inkwell' }; // 那本書的生物全部孵出來
  DK.ROOM_PET_MAX = 10; // 書房最多放幾隻生物（mbh-v54 測試版）

  const today = (d) => { d = d || new Date(); const p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
  const bossStages = () => {
    const out = [];
    Object.values(DK.MAPS || {}).forEach((m) => m.stages.forEach((st) => { if (st.kind === 'boss') out.push({ map: m, st }); }));
    return out;
  };
  const Room = {
    today,
    empty: () => ({ open: false, items: {}, trophies: {}, day: '', news: [] }),
    // 打倒過的房間 Boss（關卡代號）
    bossesBeaten(c) { return bossStages().filter(({ st }) => ((c.progress.stages[st.id] || {}).clears || 0) > 0).map(({ st }) => st.id); },
    bossName(stageId) { const b = bossStages().find(({ st }) => st.id === stageId); return b ? b.st.boss.name : ''; },
    // 那本書的生物是不是全部孵出來了（蛋不算）
    bookFull(c, el) {
      const ks = Object.keys(DK.CARDS).filter((k) => DK.CARDS[k].element === el);
      return ks.length > 0 && ks.every((k) => c.cards[k] && !DK.isEgg(c, k));
    },
    // 存檔補上書房欄位（舊存檔、少欄位的都補）
    fix(c) {
      const base = Room.empty();
      if (!c.room || typeof c.room !== 'object') c.room = base;
      for (const k of Object.keys(base)) if (c.room[k] === undefined || c.room[k] === null) c.room[k] = base[k];
      if (!Array.isArray(c.room.news)) c.room.news = [];
      if (c.room.pets !== undefined && !Array.isArray(c.room.pets)) delete c.room.pets; // 壞掉的欄位當作還沒選過
      if (Array.isArray(c.room.pets)) c.room.pets = c.room.pets.filter((k, i, a) => typeof k === 'string' && a.indexOf(k) === i).slice(0, DK.ROOM_PET_MAX); // 卡的資料可能還沒載入完，這裡不檢查卡在不在
      return c.room;
    },
    // 可以放進書房的生物：自己有、已經孵出來的（照卡牌圖鑑的順序）
    hatched(c) { return Object.keys(DK.CARDS).filter((k) => c.cards[k] && !DK.isEgg(c, k)); },
    // 還沒選過時自動放的：等級最高的 10 隻（一樣高就看進化型態，再一樣就照圖鑑順序）
    autoPets(c) {
      const all = Room.hatched(c), idx = {}; all.forEach((k, i) => (idx[k] = i));
      return all.slice().sort((a, b) => (c.cards[b].level || 0) - (c.cards[a].level || 0) || DK.cardStage(c, b) - DK.cardStage(c, a) || idx[a] - idx[b]).slice(0, DK.ROOM_PET_MAX);
    },
    // 現在書房裡的生物
    shownPets(c) {
      const r = Room.fix(c);
      if (!Array.isArray(r.pets)) return Room.autoPets(c);
      const all = new Set(Room.hatched(c));
      return r.pets.filter((k) => all.has(k)).slice(0, DK.ROOM_PET_MAX);
    },
    chosePets(c) { return Array.isArray(Room.fix(c).pets); },
    // 小朋友選好了（可以一隻都不選）；回傳存下來的清單
    setPets(c, keys) {
      const all = new Set(Room.hatched(c));
      const list = (keys || []).filter((k, i, a) => all.has(k) && a.indexOf(k) === i).slice(0, DK.ROOM_PET_MAX);
      Room.fix(c).pets = list;
      return list;
    },
    give(c, key, out) {
      const r = c.room, f = DK.FURNITURE[key];
      if (!f || r.items[key]) return;
      r.items[key] = { x: f.pos[0], y: f.pos[1], hue: 0, placed: true };
      if (!r.news.includes(key)) r.news.push(key);
      out.items.push(key);
    },
    // 檢查有沒有新的書房、家具、戰利品可以拿。回傳這次新拿到的 { opened, items, trophies }。
    // 結算畫面、進書房、讀存檔時都會呼叫；拿過的不會重複給。
    refresh(c, at) {
      const r = Room.fix(c), out = { opened: false, items: [], trophies: [] };
      const beaten = Room.bossesBeaten(c);
      if (!r.open) {
        if (!beaten.length) return out;
        r.open = true; out.opened = true;
        DK.ROOM_START_ITEMS.forEach((k) => Room.give(c, k, out));
      }
      beaten.forEach((id) => {
        const g = DK.ROOM_BOSS_GIFTS[id]; if (!g) return;
        Room.give(c, g.item, out);
        if (g.trophy && !r.trophies[g.trophy]) { r.trophies[g.trophy] = at === undefined ? DK.now() : at; out.trophies.push(g.trophy); if (!r.news.includes('t:' + g.trophy)) r.news.push('t:' + g.trophy); }
      });
      Object.entries(DK.ROOM_BOOK_GIFTS).forEach(([el, key]) => { if (Room.bookFull(c, el)) Room.give(c, key, out); });
      return out;
    },
    // 每天第一次進書房：擺出來的墨水井送 1 片碎片、魔法暖爐讓每顆蛋 +1 題（最多到只差 1 題）。
    // 回傳 { first, frag, packs, eggs }；first 是今天第一次（要存檔）
    daily(c, day) {
      const r = Room.fix(c), out = { first: false, frag: 0, packs: 0, eggs: 0 };
      day = day || today();
      if (!r.open || r.day === day) return out;
      r.day = day; out.first = true;
      const on = (k) => r.items[k] && r.items[k].placed;
      if (on('inkwell')) {
        c.fragments += 1; out.frag = 1;
        while (c.fragments >= DK.FRAGMENTS_PER_PACK) { c.fragments -= DK.FRAGMENTS_PER_PACK; c.packs++; out.packs++; }
      }
      if (on('stove')) {
        Object.keys(c.cards).forEach((k) => {
          if (!DK.CARDS[k] || !DK.isEgg(c, k)) return;
          const o = c.cards[k];
          if (o.egg < DK.EGG_HATCH - 1) { o.egg++; out.eggs++; }
        });
      }
      return out;
    },
    // 家具不能擺到書房外面：地上的家具底部要在地板上，窗簾要在牆上
    clamp(key, x, y) {
      const f = DK.FURNITURE[key], half = f.w / 2;
      x = Math.max(half, Math.min(DK.ROOM_W - half, x));
      if (f.wall) y = Math.max(f.w * 0.75, Math.min(DK.ROOM_FLOOR_TOP + 20, y));
      else y = Math.max(DK.ROOM_FLOOR_TOP + 40, Math.min(DK.ROOM_H - 4, y));
      return [Math.round(x), Math.round(y)];
    },
  };
  DK.Room = Room;
})(window.DK);
