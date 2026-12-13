// 卡牌資料：數字之書的幻想生物。每張卡同時是守塔關站在魔法陣上的一座塔，也是 Boss 卡牌戰的一張牌。
// 卡牌代號（strawberry 等）沿用樣品第一版，已存的進度才不會壞掉；名字和圖（art）換成魔法書屋。
// element：五科＝五種屬性（math 數學、chinese 國語、english 英語、social 社會、science 自然）。樣品只有數學。
(function (DK) {
  DK.ELEMENTS = {
    math: { name: '數學', book: '數字之書', color: '#8b6cff', active: true },
    chinese: { name: '國語', book: '文字之書', color: '#ffb703', active: false },
    english: { name: '英語', book: '星語之書', color: '#4ab2f0', active: false },
    social: { name: '社會', book: '世界之書', color: '#f4a261', active: false },
    science: { name: '自然', book: '森林之書', color: '#06d6a0', active: false },
  };
  // td：守塔數值；range 射程、rate 每發間隔秒、dmg 傷害、splash 爆炸半徑、slow 減速、charge 答對後持續秒數
  //     vs 對某種墨水怪的傷害倍數、seeGhost 看得見隱形墨怪、guardBreak 一下打掉幾格書皮盾（第二階段新增）
  // battle：Boss 戰效果（attack 攻擊、shield 護盾、heal 補血）
  DK.CARDS = {
    strawberry: { name: '算數小龍', art: 'c_dragon', element: 'math', rarity: 1, starter: true, desc: '吐出數字火球，穩穩打中一隻墨水怪。', td: { range: 160, rate: 0.55, dmg: 5, charge: 7 }, battle: { kind: 'attack', power: 9, text: '攻擊 9' } },
    macaron: { name: '數字蜂鳥', art: 'c_hummingbird', element: 'math', rarity: 1, starter: true, desc: '飛得超快，連續啄好多下。追紙飛機怪特別厲害。', td: { range: 140, rate: 0.22, dmg: 2, charge: 7, vs: { plane: 1.6 } }, battle: { kind: 'attack', power: 4, hits: 3, text: '連打 4×3' } },
    pudding: { name: '雪花小企鵝', art: 'c_penguin', element: 'math', rarity: 1, starter: true, desc: '吹出雪花，讓墨水怪走慢一點。', td: { range: 150, rate: 0.7, dmg: 2, slow: 0.5, charge: 7 }, battle: { kind: 'shield', power: 12, text: '護盾 12' } },
    donut: { name: '泡泡水母', art: 'c_jellyfish', element: 'math', rarity: 1, starter: true, desc: '泡泡落地會炸開，打到一群。墨水泡泡怪最怕它。', td: { range: 150, rate: 1.0, dmg: 5, splash: 60, charge: 7, vs: { bubble: 1.5, bubblet: 1.5 } }, battle: { kind: 'attack', power: 7, pierce: true, text: '攻擊 7，穿透護盾' } },
    honey: { name: '治癒小精靈', art: 'c_fairy', element: 'math', rarity: 1, starter: true, desc: '答對時補回 1 張書頁，也會撒花粉。', td: { range: 130, rate: 0.9, dmg: 2, slow: 0.7, heal: 1, charge: 6 }, battle: { kind: 'heal', power: 12, text: '補血 12' } },
    lollipop: { name: '望遠貓頭鷹', art: 'c_owl', element: 'math', rarity: 2, desc: '看得很遠，一發很痛。看得見隱形墨怪，打紙飛機怪也很痛。', td: { range: 240, rate: 1.2, dmg: 14, charge: 7, seeGhost: true, vs: { plane: 1.5 } }, battle: { kind: 'attack', power: 13, text: '攻擊 13' } },
    icecream: { name: '旋風小飛馬', art: 'c_pegasus', element: 'math', rarity: 3, desc: '拍翅膀颳起旋風，打中旁邊所有的墨水怪。旋風會把紙飛機怪吹歪。', td: { range: 130, rate: 0.9, dmg: 3, all: true, slow: 0.6, charge: 7, vs: { plane: 1.5 } }, battle: { kind: 'attack', power: 7, shield: 6, text: '攻擊 7＋護盾 6' } },
    whipcream: { name: '書殼烏龜', art: 'c_turtle', element: 'math', rarity: 2, desc: '背著厚厚的書殼，擋住墨水怪。一下打掉 2 格書皮盾。', td: { range: 120, rate: 0.6, dmg: 2, slow: 0.4, charge: 9, guardBreak: 2 }, battle: { kind: 'shield', power: 16, text: '護盾 16' } },
    choco: { name: '九九神龍', art: 'c_kingdragon', element: 'math', rarity: 4, bossOnly: true, desc: '打倒算盤蟲王才拿得到的傳說神龍。', td: { range: 190, rate: 1.4, dmg: 18, splash: 80, charge: 7 }, battle: { kind: 'attack', power: 18, text: '攻擊 18' } },
  };
  DK.RARITY = { 1: '普通', 2: '稀有', 3: '閃耀', 4: '傳說' };
  DK.STARTER_CARDS = Object.keys(DK.CARDS).filter((k) => DK.CARDS[k].starter);
  DK.PACK_POOL = Object.keys(DK.CARDS).filter((k) => !DK.CARDS[k].bossOnly);
  DK.FRAGMENTS_PER_PACK = 5;
  DK.MAX_LEVEL = 5;
  // 卡牌強度：等級（重複抽到升級）＋屬性加成（那科答對越多越強）
  DK.cardPower = (child, cardId) => {
    const c = child.cards[cardId] || { level: 1 };
    const el = DK.CARDS[cardId].element;
    const correct = (child.stats.byElement && child.stats.byElement[el]) || 0;
    const elBonus = Math.min(0.3, Math.floor(correct / 10) * 0.01);
    return { mult: 1 + (c.level - 1) * 0.15 + elBonus, level: c.level, elBonus };
  };
})(window.DK);
