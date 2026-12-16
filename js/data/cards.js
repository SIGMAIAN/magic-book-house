// 卡牌資料：數字之書的幻想生物。每張卡同時是守塔關站在魔法陣上的一座塔，也是 Boss 卡牌戰的一張牌。
// 卡牌代號（strawberry 等）沿用樣品第一版，已存的進度才不會壞掉；名字和圖（art）換成魔法書屋。
// element：每一科一種屬性（math 數學、chinese 國語、english 英語、life 生活、social 社會、science 自然）。目前開放數學、國語、英語和生活。
// 一、二年級的生活課是一本生活之書；三年級以後才分成社會和自然。
(function (DK) {
  DK.ELEMENTS = {
    math: { name: '數學', book: '數字之書', color: '#8b6cff', active: true },
    chinese: { name: '國語', book: '文字之書', color: '#ffb703', active: true },
    english: { name: '英語', book: '星語之書', color: '#4ab2f0', active: true },
    life: { name: '生活', book: '生活之書', color: '#7ac74f', active: true },
    social: { name: '社會', book: '世界之書', color: '#f4a261', active: false },
    science: { name: '自然', book: '森林之書', color: '#06d6a0', active: false },
  };
  // td：守塔數值；range 射程、rate 每發間隔秒、dmg 傷害、splash 爆炸半徑、slow 減速、charge 答對後持續秒數
  //     vs 對某種墨水怪的傷害倍數、seeGhost 看得見隱形墨怪、guardBreak 一下打掉幾格書皮盾（第二階段新增）
  // battle：Boss 戰效果（attack 攻擊、shield 護盾、heal 補血）
  DK.CARDS = {
    strawberry: { name: '算數小龍', names: ['算數小龍', '算數飛龍', '算數龍王'], art: 'c_dragon', element: 'math', rarity: 1, starter: true, desc: '吐出數字火球，穩穩打中一隻墨水怪。', td: { range: 160, rate: 0.55, dmg: 5, charge: 7 }, battle: { kind: 'attack', power: 9, text: '攻擊 9' } },
    macaron: { name: '數字蜂鳥', names: ['數字蜂鳥', '彩虹蜂鳥', '光速蜂鳥'], art: 'c_hummingbird', element: 'math', rarity: 1, starter: true, desc: '飛得超快，連續啄好多下。追紙飛機怪特別厲害。', td: { range: 140, rate: 0.22, dmg: 2, charge: 7, vs: { plane: 1.6 } }, battle: { kind: 'attack', power: 4, hits: 3, text: '連打 4×3' } },
    pudding: { name: '雪花小企鵝', names: ['雪花小企鵝', '冰晶企鵝', '極光企鵝皇帝'], art: 'c_penguin', element: 'math', rarity: 1, starter: true, desc: '吹出雪花，讓墨水怪走慢一點。', td: { range: 150, rate: 0.7, dmg: 2, slow: 0.5, charge: 7 }, battle: { kind: 'shield', power: 12, text: '護盾 12' } },
    donut: { name: '泡泡水母', names: ['泡泡水母', '珍珠水母', '星海水母'], art: 'c_jellyfish', element: 'math', rarity: 1, starter: true, desc: '泡泡落地會炸開，打到一群。墨水泡泡怪最怕它。', td: { range: 150, rate: 1.0, dmg: 5, splash: 60, charge: 7, vs: { bubble: 1.5, bubblet: 1.5 } }, battle: { kind: 'attack', power: 7, pierce: true, text: '攻擊 7，穿透護盾' } },
    honey: { name: '治癒小精靈', names: ['治癒小精靈', '花冠精靈', '大地守護精靈'], art: 'c_fairy', element: 'math', rarity: 1, starter: true, desc: '答對時補回 1 張書頁，也會撒花粉。', td: { range: 130, rate: 0.9, dmg: 2, slow: 0.7, heal: 1, charge: 6 }, battle: { kind: 'heal', power: 12, text: '補血 12' } },
    lollipop: { name: '望遠貓頭鷹', names: ['望遠貓頭鷹', '星象貓頭鷹', '智慧貓頭鷹長老'], art: 'c_owl', element: 'math', rarity: 2, desc: '看得很遠，一發很痛。看得見隱形墨怪，打紙飛機怪也很痛。', td: { range: 240, rate: 1.2, dmg: 14, charge: 7, seeGhost: true, vs: { plane: 1.5 } }, battle: { kind: 'attack', power: 13, text: '攻擊 13' } },
    icecream: { name: '旋風小飛馬', names: ['旋風小飛馬', '雲翼飛馬', '天空神馬'], art: 'c_pegasus', element: 'math', rarity: 3, desc: '拍翅膀颳起旋風，打中旁邊所有的墨水怪。旋風會把紙飛機怪吹歪。', td: { range: 130, rate: 0.9, dmg: 3, all: true, slow: 0.6, charge: 7, vs: { plane: 1.5 } }, battle: { kind: 'attack', power: 7, shield: 6, text: '攻擊 7＋護盾 6' } },
    whipcream: { name: '書殼烏龜', names: ['書殼烏龜', '書塔烏龜', '圖書館巨龜'], art: 'c_turtle', element: 'math', rarity: 2, desc: '背著厚厚的書殼，擋住墨水怪。一下打掉 2 格書皮盾。', td: { range: 120, rate: 0.6, dmg: 2, slow: 0.4, charge: 9, guardBreak: 2 }, battle: { kind: 'shield', power: 16, text: '護盾 16' } },
    choco: { name: '九九小神龍', names: ['九九小神龍', '九九神龍', '九九天龍'], art: 'c_kingdragon', element: 'math', rarity: 4, bossOnly: true, bossFrom: '算盤蟲王', desc: '打倒算盤蟲王才拿得到的傳說神龍。', td: { range: 190, rate: 1.4, dmg: 18, splash: 80, charge: 7 }, battle: { kind: 'attack', power: 18, text: '攻擊 18' } },
    // ---- 文字之書（國語屬性）：國語答對越多越強 ----
    zh_crane: { name: '千紙鶴', names: ['千紙鶴', '彩羽紙鶴', '鳳翼紙鶴'], art: 'c_crane', element: 'chinese', rarity: 2, desc: '書頁折成的紙鶴，飛得快、連續啄好幾下。追紙飛機怪特別厲害。', td: { range: 170, rate: 0.3, dmg: 3, charge: 7, vs: { plane: 1.6 } }, battle: { kind: 'attack', power: 6, hits: 2, text: '連打 6×2' } },
    zh_koi: { name: '錦鯉', names: ['錦鯉', '金鱗錦鯉', '龍門錦鯉'], art: 'c_koi', element: 'chinese', rarity: 1, desc: '甩尾巴灑出清水，答對時補回 1 張書頁，也讓墨水怪走慢一點。', td: { range: 140, rate: 0.9, dmg: 2, slow: 0.7, heal: 1, charge: 6 }, battle: { kind: 'heal', power: 12, text: '補血 12' } },
    zh_panda: { name: '竹簡熊貓', names: ['竹簡熊貓', '書卷熊貓', '守書熊貓大俠'], art: 'c_panda', element: 'chinese', rarity: 2, desc: '舉起竹簡擋住墨水怪，一下打掉 2 格書皮盾。', td: { range: 120, rate: 0.6, dmg: 2, slow: 0.4, charge: 9, guardBreak: 2 }, battle: { kind: 'shield', power: 16, text: '護盾 16' } },
    zh_qilin: { name: '文字麒麟', names: ['文字麒麟', '聖光麒麟', '天書麒麟'], art: 'c_qilin', element: 'chinese', rarity: 4, bossOnly: true, bossFrom: '錯字墨水王', desc: '打倒錯字墨水王才拿得到的傳說麒麟。', td: { range: 190, rate: 1.4, dmg: 18, splash: 80, charge: 7 }, battle: { kind: 'attack', power: 18, text: '攻擊 18' } },
    // 英語・星語之書（數值和國語的四隻一樣）
    en_bee: { name: '星星小蜜蜂', names: ['星星小蜜蜂', '彩虹星蜂', '流星蜂王'], art: 'c_bee', element: 'english', rarity: 2, desc: '翅膀會灑星星粉的小蜜蜂，飛得快、連續叮好幾下。追紙飛機怪特別厲害。', td: { range: 170, rate: 0.3, dmg: 3, charge: 7, vs: { plane: 1.6 } }, battle: { kind: 'attack', power: 6, hits: 2, text: '連打 6×2' } },
    en_dolphin: { name: '唱歌小海豚', names: ['唱歌小海豚', '音符海豚', '星海歌王海豚'], art: 'c_dolphin', element: 'english', rarity: 1, desc: '唱英文歌噴出音符泡泡，答對時補回 1 張書頁，也讓墨水怪走慢一點。', td: { range: 140, rate: 0.9, dmg: 2, slow: 0.7, heal: 1, charge: 6 }, battle: { kind: 'heal', power: 12, text: '補血 12' } },
    en_blockbear: { name: '積木小熊', names: ['積木小熊', '城堡積木熊', '星光守衛熊'], art: 'c_blockbear', element: 'english', rarity: 2, desc: '用字母積木蓋城牆擋住墨水怪，一下打掉 2 格書皮盾。', td: { range: 120, rate: 0.6, dmg: 2, slow: 0.4, charge: 9, guardBreak: 2 }, battle: { kind: 'shield', power: 16, text: '護盾 16' } },
    en_unicorn: { name: '星空小獨角獸', names: ['星空小獨角獸', '星河獨角獸', '天星獨角獸'], art: 'c_unicorn', element: 'english', rarity: 4, bossOnly: true, bossFrom: '亂碼墨水王', desc: '打倒亂碼墨水王才拿得到的傳說獨角獸。', td: { range: 190, rate: 1.4, dmg: 18, splash: 80, charge: 7 }, battle: { kind: 'attack', power: 18, text: '攻擊 18' } },
    // 生活之書（2026-12-16）：數值照英語的四張卡（小瓢蟲＝小蜜蜂、小蝸牛＝小海豚、小刺蝟＝積木小熊、四季小鹿＝星空小獨角獸）
    lf_ladybug: { name: '彩虹小瓢蟲', names: ['彩虹小瓢蟲', '七彩瓢蟲', '虹光瓢蟲王'], art: 'c_ladybug', element: 'life', rarity: 2, desc: '背上有七彩圓點的小瓢蟲，飛得快、連續撞好幾下。追紙飛機怪特別厲害。', td: { range: 170, rate: 0.3, dmg: 3, charge: 7, vs: { plane: 1.6 } }, battle: { kind: 'attack', power: 6, hits: 2, text: '連打 6×2' } },
    lf_snail: { name: '雨滴小蝸牛', names: ['雨滴小蝸牛', '露珠蝸牛', '彩虹雨蝸牛'], art: 'c_snail', element: 'life', rarity: 1, desc: '殼上掛著雨滴，灑出清涼的露水，答對時補回 1 張書頁，也讓墨水怪走慢一點。', td: { range: 140, rate: 0.9, dmg: 2, slow: 0.7, heal: 1, charge: 6 }, battle: { kind: 'heal', power: 12, text: '補血 12' } },
    lf_hedgehog: { name: '栗子小刺蝟', names: ['栗子小刺蝟', '松果刺蝟', '森林守衛刺蝟'], art: 'c_hedgehog', element: 'life', rarity: 2, desc: '縮成一顆刺刺的栗子球擋住墨水怪，一下打掉 2 格書皮盾。', td: { range: 120, rate: 0.6, dmg: 2, slow: 0.4, charge: 9, guardBreak: 2 }, battle: { kind: 'shield', power: 16, text: '護盾 16' } },
    lf_deer: { name: '四季小鹿', names: ['四季小鹿', '花冠小鹿', '四季神鹿'], art: 'c_deer', element: 'life', rarity: 4, bossOnly: true, bossFrom: '邋遢墨水王', desc: '打倒邋遢墨水王才拿得到的傳說小鹿，角上會隨四季開花、長葉。', td: { range: 190, rate: 1.4, dmg: 18, splash: 80, charge: 7 }, battle: { kind: 'attack', power: 18, text: '攻擊 18' } },
  };
  DK.RARITY = { 1: '普通', 2: '稀有', 3: '閃耀', 4: '傳說' };
  DK.STARTER_CARDS = Object.keys(DK.CARDS).filter((k) => DK.CARDS[k].starter);
  DK.PACK_POOL = Object.keys(DK.CARDS).filter((k) => !DK.CARDS[k].bossOnly);
  DK.FRAGMENTS_PER_PACK = 5;
  DK.MAX_LEVEL = 5;

  // ---- 第三階段：蛋和三段進化 ----
  // 每張卡的存檔：{ level, count, stage, evo, egg? }
  //   egg：還是蛋時才有，記已經累積的答對題數；答對 EGG_HATCH 題就孵化（拿掉 egg）
  //   stage：型態 1～3；evo：達到下一型態的等級後，再答對的題數（進化後歸零）
  DK.EGG_HATCH = 10;
  DK.EVO = { 2: { level: 3, need: 10 }, 3: { level: 5, need: 20 } };
  DK.STAGE_BOOST = { 1: 0, 2: 0.1, 3: 0.2 }; // 進化後的能力加成
  DK.STAGE_NAME = { 1: '第一型態', 2: '第二型態', 3: '第三型態' };
  DK.ROLE = { attack: '攻擊', shield: '防守', heal: '治療' }; // 卡上的小標籤，只是顯示
  DK.cardStage = (child, k) => Math.min(3, Math.max(1, ((child.cards[k] || {}).stage) || 1));
  DK.cardName = (child, k) => { const c = DK.CARDS[k]; return (c.names && c.names[DK.cardStage(child, k) - 1]) || c.name; };
  // 第二、三型態的圖是 art/<圖>_2.png、_3.png；還沒放圖時先用第一型態的圖
  DK.cardArt = (child, k) => {
    const base = DK.CARDS[k].art, st = DK.cardStage(child, k);
    const key = st > 1 ? `${base}_${st}` : base;
    return st > 1 && DK.Art && DK.Art.has(key) ? key : base;
  };
  DK.isEgg = (child, k) => { const o = child.cards[k]; return !!o && typeof o.egg === 'number'; };
  DK.eggArt = (k) => 'egg_' + DK.CARDS[k].rarity;
  // 下一次進化的狀態：{ next, level, need, have, ready, waitLevel }；已經是第三型態回傳 null
  DK.evoState = (child, k) => {
    const o = child.cards[k]; if (!o || DK.isEgg(child, k)) return null;
    const next = DK.cardStage(child, k) + 1; if (next > 3) return null;
    const e = DK.EVO[next], have = Math.min(e.need, o.evo || 0);
    return { next, level: e.level, need: e.need, have, waitLevel: o.level < e.level, ready: o.level >= e.level && have >= e.need };
  };
  DK.Growth = {
    // 拿到一張卡：沒有的話先變成蛋；已經有（不管是不是蛋）就升 1 級
    addCard(child, k) {
      const cur = child.cards[k];
      if (cur) { cur.count = (cur.count || 1) + 1; cur.level = Math.min(DK.MAX_LEVEL, cur.level + 1); return 'up'; }
      child.cards[k] = { level: 1, count: 1, stage: 1, evo: 0, egg: 0 }; return 'egg';
    },
    // 答對一題：所有蛋 +1（滿 10 題孵化），所有等級夠的卡往下一型態 +1。回傳這一題孵化／可以進化的卡
    onCorrect(child) {
      const out = { hatched: [], ready: [] };
      Object.keys(child.cards).forEach((k) => {
        if (!DK.CARDS[k]) return;
        const o = child.cards[k];
        if (DK.isEgg(child, k)) {
          o.egg++;
          if (o.egg >= DK.EGG_HATCH) { delete o.egg; o.evo = 0; out.hatched.push(k); }
          return;
        }
        const s = DK.evoState(child, k);
        if (!s || s.waitLevel || s.ready) return;
        o.evo = (o.evo || 0) + 1;
        if (o.evo >= s.need) out.ready.push(k);
      });
      return out;
    },
    evolve(child, k) {
      const s = DK.evoState(child, k); if (!s || !s.ready) return false;
      const o = child.cards[k]; o.stage = s.next; o.evo = 0; return true;
    },
    // 舊存檔：沒有型態的卡一律算已孵化、第一型態，進化題數從現在開始算
    migrate(child) {
      Object.keys(child.cards || {}).forEach((k) => {
        const o = child.cards[k]; if (!o || typeof o !== 'object') return;
        if (o.stage === undefined) o.stage = 1;
        if (o.evo === undefined) o.evo = 0;
        if (o.egg !== undefined && typeof o.egg !== 'number') delete o.egg;
      });
    },
    // 一場關卡裡孵化／可以進化的卡（結算畫面用）
    session: { hatched: [], ready: [] },
    resetSession() { this.session = { hatched: [], ready: [] }; },
  };
  // 卡牌強度：等級（重複抽到升級）＋屬性加成（那科答對越多越強）＋進化加成
  DK.cardPower = (child, cardId) => {
    const c = child.cards[cardId] || { level: 1 };
    const el = DK.CARDS[cardId].element;
    const correct = (child.stats.byElement && child.stats.byElement[el]) || 0;
    const elBonus = Math.min(0.3, Math.floor(correct / 10) * 0.01);
    const stage = DK.cardStage(child, cardId), boost = DK.STAGE_BOOST[stage] || 0;
    return { mult: (1 + (c.level - 1) * 0.15 + elBonus) * (1 + boost), level: c.level, elBonus, stage, boost };
  };
})(window.DK);
